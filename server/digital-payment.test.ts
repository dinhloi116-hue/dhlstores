import { describe, expect, it, vi, afterEach } from "vitest";
import { digitalBase, invoiceUrl, methodFor, paypalPrice } from "../shared/digital-payment";
import { appRouter } from "./routers";
import * as db from "./db";
import { isPayPalConfigured } from "./paypal";

vi.mock("./_core/env",async importOriginal=>{
  const original=await importOriginal<typeof import("./_core/env")>();
  return { ENV:{...original.ENV,isProduction:false,paypalClientId:"test-only",paypalClientSecret:"test-only"} };
});
vi.mock("./paypal",async importOriginal=>({
  ...await importOriginal<typeof import("./paypal")>(),isPayPalConfigured:vi.fn(()=>false)
}));
vi.mock("./order-confirmation-email",()=>({sendOrderConfirmationEmail:vi.fn(async()=>true)}));

const owner=appRouter.createCaller({user:{id:1,role:"owner"}} as any).store;
const guest=(hex:string)=>appRouter.createCaller({user:null,guestToken:hex.repeat(48),req:{get:()=>"https://dhlstores.com"}} as any).store;
const userId=async(hex:string)=>(await db.getOrCreateGuestUser(hex.repeat(48))).id;
const single={channel:"invoice",acceptedTerms:true,reviewedCents:400,source:{kind:"single",productId:1,quantity:1}} as const;
const proof={transactionId:"TEST-0000001",cents:400,verified:true} as const;
const invoice="https://www.paypal.com/invoice/p/INV2-ABCD-EFGH-IJKL-MNOP";
const cartSource=async(uid:number)=>({
  kind:"cart" as const,lines:(await db.getCartItems(uid)).map(({id,productId,quantity})=>({id,productId,quantity}))
});
afterEach(()=>{vi.unstubAllGlobals();vi.mocked(isPayPalConfigured).mockReturnValue(false);});

describe("PayPal digital checkout",()=>{
  it("preserves existing amounts, currency and digital volume discounts",()=>{
    const product={price:99000,categoryId:1,type:"digital"};
    expect(digitalBase([{product,quantity:1}])).toBe(100000);
    expect(digitalBase([{product,quantity:2}])).toBe(180000);
    expect(digitalBase([{product,quantity:5}])).toBe(400000);
    expect(digitalBase([{product:{...product,categoryId:2,priceUsd:2.75},quantity:1}])).toBe(68750);
    expect(digitalBase([{product:{...product,isActive:false},quantity:1}])).toBe(0);
    expect(digitalBase([{product:{...product,categorySlug:"si"},quantity:1}])).toBe(0);
    expect(digitalBase([{product,quantity:1},{product:{...product,type:"physical"},quantity:1}])).toBe(0);
    expect(paypalPrice("paypal_live",8)).toBe("$4.00 USD");
    expect(paypalPrice(methodFor("invoice",true),"180000.00")).toBe("$7.20 USD");
  });
  it("allows only direct PayPal invoice links",()=>{
    expect(invoiceUrl(invoice+"?source=copy")).toBe(invoice);
    expect(invoiceUrl("https://www.paypal.com/invoice/payerView/details/INV2-TEST-1111")).toBeTruthy();
    for(const value of [invoice.replace("https","http"),invoice.replace(".com",".com.example.org"),"https://www.paypal.com/","javascript:void(0)"])
      expect(invoiceUrl(value)).toBeNull();
  });
  it("rejects a stale price, wrong channel or missing consent before creating an order",async()=>{
    const buyer=guest("1");
    for (const changes of [{reviewedCents:399},{channel:"live" as const},{acceptedTerms:false as any}])
      await expect(buyer.paypalCreateOrder({...single,...changes})).rejects.toThrow();
    expect(await db.getOrders(await userId("1"),false)).toHaveLength(0);
  });
  it("rejects physical and mixed orders even if a cart snapshot omits the physical line",async()=>{
    const buyer=guest("2"), uid=await userId("2");
    const shirt=await db.createProduct({name:"Áo",categoryId:11,price:"100000",stock:10,slug:"test-physical-paypal",isActive:true,featured:false,image:""});
    await expect(buyer.paypalCreateOrder({...single,source:{...single.source,productId:shirt.id}})).rejects.toThrow();
    await db.addToCart(uid,1,1);
    const source=await cartSource(uid);
    await db.addToCart(uid,shirt.id,1);
    await expect(buyer.paypalCreateOrder({...single,source})).rejects.toThrow();
    await expect(buyer.paypalCreateOrder({...single,source:await cartSource(uid)})).rejects.toThrow();
    expect(await db.getCartItems(uid)).toHaveLength(2);
    expect(await db.getOrders(uid,false)).toHaveLength(0);
  });
  it("owner attaches one invoice and verifies payment before the buyer can download",async()=>{
    const buyer=guest("3");
    const {orderId,next}=await buyer.paypalCreateOrder(single);
    expect(next).toBe("/international?order="+orderId);
    const order=await buyer.paymentStatus({orderId});
    expect(order.paymentStatus).toBe("pending");
    expect(await buyer.instantDownloads({orderId})).toHaveLength(0);
    await expect(guest("4").paymentStatus({orderId})).rejects.toThrow();
    await expect(buyer.paypalInvoiceLink({orderId,link:invoice})).rejects.toThrow();
    await expect(owner.paypalInvoicePaid({orderId,...proof})).rejects.toThrow();
    await expect(owner.paypalInvoiceLink({orderId,link:"https://example.org/"})).rejects.toThrow();
    await owner.paypalInvoiceLink({orderId,link:invoice});
    await expect(owner.paypalInvoiceLink({orderId,link:invoice+"2"})).rejects.toThrow();
    expect((await buyer.cancelPendingOrder({orderId})).cancelled).toBe(false);
    await expect(buyer.paypalInvoicePaid({orderId,...proof})).rejects.toThrow();
    await expect(owner.paypalInvoicePaid({orderId,...proof,cents:401})).rejects.toThrow();
    const bank=await db.confirmSePayPayment({providerTransactionId:"BANK-001",transferAmount:Number(order.totalAmount),transferContent:order.orderCode,gateway:"test",paymentReference:"test"});
    expect(bank.success).toBe(false);
    expect(await buyer.instantDownloads({orderId})).toHaveLength(0);
    await owner.paypalInvoicePaid({orderId,...proof});
    await owner.paypalInvoicePaid({orderId,...proof});
    expect(await buyer.instantDownloads({orderId})).toMatchObject([{orderId,productId:1}]);
    expect(await guest("4").instantDownloads({orderId})).toHaveLength(0);
    const second=await buyer.paypalCreateOrder(single);
    await owner.paypalInvoiceLink({orderId:second.orderId,link:invoice+"2"});
    await expect(owner.paypalInvoicePaid({orderId:second.orderId,...proof})).rejects.toThrow();
    expect(await buyer.instantDownloads({orderId:second.orderId})).toHaveLength(0);
  });
  it("prices a multi-file cart server-side, applies the coupon once and retains newer items",async()=>{
    const buyer=guest("5"), uid=await userId("5");
    await db.createDiscountCode({code:"PAYFILES",type:"percent",value:10,createdByUserId:1});
    await db.addToCart(uid,1,1);
    await db.addToCart(uid,2,1);
    const source=await cartSource(uid);
    const input={...single,source,discountCode:"PAYFILES"};
    await expect(buyer.paypalCreateOrder(input)).rejects.toThrow();
    // $4 plus $14.40, less 10% for quantity, then the 10% coupon, rounded to cents.
    const {orderId}=await buyer.paypalCreateOrder({...input,reviewedCents:1490});
    expect(await db.getCartItems(uid)).toHaveLength(2);
    await db.addToCart(uid,3,1);
    await owner.paypalInvoiceLink({orderId,link:invoice+"3"});
    const receipt={orderId,...proof,transactionId:"TEST-0000002",cents:1490};
    await owner.paypalInvoicePaid(receipt);
    await owner.paypalInvoicePaid(receipt);
    expect((await db.getDiscountCodes()).find(d=>d.code==="PAYFILES")?.usedCount).toBe(1);
    expect(await db.getCartItems(uid)).toMatchObject([{productId:3}]);
    expect(await buyer.instantDownloads({orderId})).toHaveLength(2);
  });
  it("binds checkout to its PayPal order and validates approval, currency, amount and completion",async()=>{
    vi.mocked(isPayPalConfigured).mockReturnValue(true);
    const buyer=guest("6");
    const id="TESTORDER000001";
    const data=(body:any)=>Promise.resolve(new Response(JSON.stringify(body),{status:200}));
    const api=vi.fn();
    vi.stubGlobal("fetch",api);
    const reply=(body:any)=>api.mockImplementationOnce(()=>data({access_token:"mock"})).mockImplementationOnce(()=>data(body));
    reply({id,links:[{rel:"payer-action",href:"https://www.sandbox.paypal.com/checkoutnow?token="+id}]});
    const {orderId,next}=await buyer.paypalCreateOrder({...single,channel:"sandbox"});
    expect(next).toContain("sandbox.paypal.com");
    const order=await buyer.paymentStatus({orderId});
    const request=JSON.parse(api.mock.calls[1][1].body);
    expect(request.payment_source.paypal.experience_context.return_url).toBe("https://dhlstores.com/international?order="+orderId);
    const args={orderId,paypalOrderId:id};
    await expect(buyer.paypalCaptureOrder({...args,paypalOrderId:"WRONG0001"})).rejects.toThrow();
    expect(api).toHaveBeenCalledTimes(2);
    const unit={reference_id:order.orderCode,amount:{value:"4.00",currency_code:"USD"}};
    for(const item of [{...unit,reference_id:"OTHER"},{...unit,amount:{value:"4.00",currency_code:"EUR"}},{...unit,amount:{value:"3.00",currency_code:"USD"}}]){
      reply({id,status:"APPROVED",purchase_units:[item]});
      await expect(buyer.paypalCaptureOrder(args)).rejects.toThrow();
    }
    reply({id,status:"CREATED",purchase_units:[unit]});
    await expect(buyer.paypalCaptureOrder(args)).rejects.toThrow();
    reply({id,status:"APPROVED",purchase_units:[unit]});
    reply({id,status:"COMPLETED",purchase_units:[{payments:{captures:[{id:"CAPTURE01",amount:unit.amount,status:"PENDING"}]}}]});
    await expect(buyer.paypalCaptureOrder(args)).rejects.toThrow();
    expect(await buyer.instantDownloads({orderId})).toHaveLength(0);
    reply({id,status:"COMPLETED",purchase_units:[{...unit,payments:{captures:[{id:"CAPTURE01",status:"COMPLETED",amount:unit.amount}]}}]});
    expect(await buyer.paypalCaptureOrder(args)).toMatchObject({paymentStatus:"paid"});
    const count=api.mock.calls.length;
    await buyer.paypalCaptureOrder(args);
    expect(api).toHaveBeenCalledTimes(count);
    expect(await buyer.instantDownloads({orderId})).toHaveLength(1);
  });
});
