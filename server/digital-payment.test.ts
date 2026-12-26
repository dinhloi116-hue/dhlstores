import { processPayPalNotification } from "./paypal-notifications";
import { reconcilePayPal, settlePayPal } from "./paypal-reconciliation";
import { describe, expect, it, vi, afterEach } from "vitest";
import { payPalMeUrl, fileDownloadUrl, digitalBase, invoiceUrl, methodFor, paypalPrice } from "../shared/digital-payment";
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
const single={channel:"me",acceptedTerms:true,reviewedCents:400,source:{kind:"single",productId:1,quantity:1}} as const;
const proof={transactionId:"TEST-0000001",cents:400,verified:true} as const;
const invoice="https://www.paypal.com/invoice/p/INV2-ABCD-EFGH-IJKL-MNOP";
const cartSource=async(uid:number)=>({
  kind:"cart" as const,lines:(await db.getCartItems(uid)).map(({id,productId,quantity})=>({id,productId,quantity}))
});
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();vi.mocked(isPayPalConfigured).mockReturnValue(false);});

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
  it("supports invoices already created before PayPal.Me without offering new ones",async()=>{
    const legacy=async()=>db.createOrder(await userId("3"),{totalAmount:0,items:[{productId:1,price:0,quantity:1}],
      paypal:{mode:"invoice",reviewedCents:400,fromCart:false}});
    const buyer=guest("3");
    const {orderId}=await legacy();
    await expect(buyer.paypalCreateOrder({...single,channel:"invoice" as any})).rejects.toThrow();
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
    const second=await legacy();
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
    const {orderId,next}=await buyer.paypalCreateOrder({...input,reviewedCents:1490});
    expect(next).toBe("https://paypal.me/QuynhNguyen260399/14.90USD");
    expect(await db.getCartItems(uid)).toHaveLength(2);
    await db.addToCart(uid,3,1);
    await expect(owner.paypalInvoiceLink({orderId,link:invoice+"3"})).rejects.toThrow();
    const receipt={orderId,channel:"me" as const,...proof,transactionId:"TEST-0000002",cents:1490};
    await expect(buyer.paypalInvoicePaid(receipt)).rejects.toThrow();
    await expect(owner.paypalInvoicePaid({...receipt,cents:1491})).rejects.toThrow();
    await expect(owner.paypalInvoicePaid({...receipt,channel:"invoice"})).rejects.toThrow();
    await owner.paypalInvoicePaid(receipt);
    await owner.paypalInvoicePaid(receipt);
    expect((await db.getDiscountCodes()).find(d=>d.code==="PAYFILES")?.usedCount).toBe(1);
    expect(await db.getCartItems(uid)).toMatchObject([{productId:3}]);
    expect(await buyer.instantDownloads({orderId})).toHaveLength(2);
  });
  it("opens the merchant link for the exact server-priced order and verifies a uniquely matched IPN",async()=>{
    const buyer=guest("d");
    expect(payPalMeUrl(499)).toBe("https://paypal.me/QuynhNguyen260399/4.99USD");
    expect(()=>payPalMeUrl(4.5)).toThrow();
    const result=await buyer.paypalCreateOrder(single);
    const {orderId,next}=result;
    const order=await buyer.paymentStatus({orderId});
    expect(next).toBe("https://paypal.me/QuynhNguyen260399/4USD");
    expect(order.paymentMethod).toBe("paypal_usd_me");
    expect(result).toMatchObject({orderCode:order.orderCode});
    const second=await buyer.paypalCreateOrder(single);
    const other=await buyer.paymentStatus({orderId:second.orderId});
    expect(order.orderCode).not.toBe(other.orderCode);
    const api=vi.fn(async (_url:string,_init:RequestInit)=>new Response("VERIFIED"));
    vi.stubGlobal("fetch",api);
    const message=(extra:Record<string,string>={})=>Buffer.from(new URLSearchParams({
      txn_type:"send_money",payment_status:"Completed",receiver_email:"merchant@example.com",
      txn_id:"EXAMPLE1234567890",mc_currency:"USD",mc_gross:"4.00",memo:order.orderCode,...extra,
    }).toString());
    vi.stubEnv("PAYPAL_RECEIVER_EMAIL","");
    expect(await processPayPalNotification(message())).toBe(false);
    vi.stubEnv("PAYPAL_RECEIVER_EMAIL","merchant@example.com");
    const invalid:Record<string,string>[]=[{test_ipn:"1"},{mc_currency:"EUR"},{payment_status:"Pending"},{txn_type:"refund"},
        {mc_gross:"3.52"},{mc_gross:"4.01"},{memo:""},{memo:"DHL000000000000"},{receiver_email:"someone@example.org"},
        {transaction_subject:other.orderCode},{parent_txn_id:"PARENTNUMBER"}];
    for(const bad of invalid) {
      expect(await processPayPalNotification(message(bad))).toBe(false);
    }
    expect(await processPayPalNotification(Buffer.from(message().toString()+"&mc_gross=4.00"))).toBe(false);
    api.mockResolvedValueOnce(new Response("INVALID"));
    expect(await processPayPalNotification(message())).toBe(false);
    api.mockResolvedValueOnce(new Response("",{status:503}));
    await expect(processPayPalNotification(message())).rejects.toThrow();
    expect(await buyer.instantDownloads({orderId})).toHaveLength(0);
    expect(await processPayPalNotification(message())).toBe(true);
    expect(api.mock.calls.at(-1)?.[0]).toBe("https://ipnpb.paypal.com/cgi-bin/webscr");
    expect(String(api.mock.calls.at(-1)?.[1].body)).toBe("cmd=_notify-validate&"+message().toString());
    expect(await processPayPalNotification(message())).toBe(false);
    expect(await processPayPalNotification(message({memo:other.orderCode}))).toBe(false);
    expect(await buyer.instantDownloads({orderId})).toHaveLength(1);
    expect(await guest("1").instantDownloads({orderId})).toHaveLength(0);
    expect(await buyer.instantDownloads({orderId:second.orderId})).toHaveLength(0);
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
    expect(request.payment_source.paypal.experience_context.landing_page).toBe("NO_PREFERENCE");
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

describe("automatic file release",()=>{
  it("supports dashboard uploads, legacy storage and secure external links",()=>{
    expect(fileDownloadUrl("/storage/files/item.zip")).toBe("https://dhlstores.com/storage/files/item.zip");
    expect(fileDownloadUrl("/manus-storage/old.zip")).toBe("https://dhlstores.com/manus-storage/old.zip");
    const drive="https://drive.google.com/file/d/TEST/view?usp=sharing";
    expect(fileDownloadUrl(drive)).toBe(drive);
    for (const url of [undefined,"","  ","//example.org","/storage/../admin","javascript:alert(1)","http://files.invalid"])
      expect(fileDownloadUrl(url)).toBeNull();
  });
  it("prevents automated checkout if a product has no download URL",async()=>{
    vi.mocked(isPayPalConfigured).mockReturnValue(true);
    const api=vi.fn();
    vi.stubGlobal("fetch",api);
    const missing=await db.createProduct({name:"Missing file",slug:"missing-digital-test",categoryId:1,price:"99000",stock:100,image:"",featured:false,isActive:true});
    const buyer=guest("7");
    await expect(buyer.paypalCreateOrder({...single,channel:"sandbox",source:{...single.source,productId:missing.id}})).rejects.toThrow("PAYPAL_DOWNLOAD_MISSING");
    expect(api).not.toHaveBeenCalled();
    expect(await db.getOrders(await userId("7"),false)).toHaveLength(0);
  });
  it("recovers an approved payment with no browser return and unlocks only that order",async()=>{
    vi.mocked(isPayPalConfigured).mockReturnValue(true);
    const buyer=guest("8");
    const id="RECONCILEORDER01", providerTx="RECOVER001";
    const stub=vi.fn();
    vi.stubGlobal("fetch",stub);
    function respond(body:unknown) {
      stub.mockImplementationOnce(async()=>new Response(JSON.stringify({access_token:"mock"})));
      stub.mockImplementationOnce(async()=>new Response(JSON.stringify(body)));
    }
    respond({id,links:[{rel:"payer-action",href:"https://www.sandbox.paypal.com/checkoutnow?token="+id}]});
    const {orderId}=await buyer.paypalCreateOrder({...single,channel:"sandbox"});
    const order=await buyer.paymentStatus({orderId});
    const now=Date.now();
    const amount={value:"4.00",currency_code:"USD"};
    const unit={reference_id:order.orderCode,amount};
    const receipt={id:providerTx,status:"COMPLETED",amount};
    respond({id,status:"CREATED",purchase_units:[unit]});
    expect(await reconcilePayPal(now)).toBe(0);
    expect(await buyer.instantDownloads({orderId})).toHaveLength(0);
    expect(stub).toHaveBeenCalledTimes(4);
    respond({id,status:"APPROVED",purchase_units:[{...unit,payments:{captures:[{...receipt,status:"PENDING"}]}}]});
    expect(await reconcilePayPal(now+35000)).toBe(0);
    expect(stub).toHaveBeenCalledTimes(6);
    expect(await buyer.instantDownloads({orderId})).toHaveLength(0);
    respond({id,status:"APPROVED",purchase_units:[unit]});
    respond({id,status:"COMPLETED",purchase_units:[{payments:{captures:[receipt]}}]});
    expect(await reconcilePayPal(now+70000)).toBe(1);
    expect(stub.mock.calls[9][0]).toContain("/"+id+"/capture");
    expect(stub.mock.calls[9][1].headers["PayPal-Request-Id"]).toBe("dhl-capture-"+id);
    expect(await buyer.instantDownloads({orderId})).toMatchObject([{orderId,productId:1}]);
    expect((await buyer.paymentStatus({orderId})).paymentReference).toBe(providerTx);
    expect(await guest("9").instantDownloads({orderId})).toHaveLength(0);
    expect(await reconcilePayPal(now+130000)).toBe(0);
    expect(stub).toHaveBeenCalledTimes(10);
  });
  it("rechecks an already captured payment after a lost response without submitting a second capture",async()=>{
    vi.mocked(isPayPalConfigured).mockReturnValue(true);
    const uid=await userId("a");
    const order=await db.createOrder(uid,{items:[{productId:1,quantity:1,price:0}],totalAmount:0,paypal:{mode:"sandbox",fromCart:false,reviewedCents:400}});
    const id="RECOVERCAPTURED1";
    await db.bindPayPalOrder(order.orderId,"sandbox",id);
    const amount={value:"4.00",currency_code:"USD"};
    const unit={reference_id:order.orderCode,amount,payments:{captures:[{id:"RECOVER002",status:"COMPLETED",amount}]}};
    const api=vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({access_token:"mock"})))
      .mockResolvedValueOnce(new Response(JSON.stringify({id,status:"COMPLETED",purchase_units:[unit]})));
    vi.stubGlobal("fetch",api);
    const pending=await db.getOrderPaymentForUser(uid,order.orderId);
    const result=await Promise.all([settlePayPal(pending!,id),settlePayPal(pending!,id)]);
    expect(result.every(row=>row.paymentStatus==="paid")).toBe(true);
    expect(api).toHaveBeenCalledTimes(2);
    expect(api.mock.calls[1][0]).toMatch(/orders\/RECOVERCAPTURED1$/);
    expect(await db.getInstantDownloadsForOrder(uid,order.orderId)).toHaveLength(1);
  });
  it("does not claim hosted card checkout when the merchant has no Live credentials",async()=>{
    const buyer=guest("c");
    expect(await buyer.paypalAvailability()).toEqual({enabled:true,mode:"me"});
    await expect(buyer.paypalCreateOrder({...single,preferCard:true})).rejects.toThrow();
    expect(await db.getOrders(await userId("c"),false)).toHaveLength(0);
  });
  it("routes cards to PayPal guest checkout and obtains a full receipt after minimal capture",async()=>{
    vi.mocked(isPayPalConfigured).mockReturnValue(true);
    const buyer=guest("d");
    const api=vi.fn();
    vi.stubGlobal("fetch",api);
    const id="CARDCHECKOUT0001";
    const respond=(body:unknown)=>api
      .mockImplementationOnce(async()=>new Response(JSON.stringify({access_token:"mock"})))
      .mockImplementationOnce(async()=>new Response(JSON.stringify(body)));
    respond({id,links:[{rel:"payer-action",href:"https://www.sandbox.paypal.com/checkoutnow?token="+id}]});
    const {orderId}=await buyer.paypalCreateOrder({...single,channel:"sandbox",preferCard:true});
    const request=JSON.parse(api.mock.calls[1][1].body);
    expect(request.payment_source.paypal.experience_context).toMatchObject({
      landing_page:"GUEST_CHECKOUT",shipping_preference:"NO_SHIPPING",user_action:"PAY_NOW",
      return_url:"https://dhlstores.com/international?order="+orderId,
    });
    expect(request.payment_source.card).toBeUndefined();
    expect(await buyer.instantDownloads({orderId})).toHaveLength(0);
    const order=await buyer.paymentStatus({orderId});
    const amount={currency_code:"USD",value:"4.00"};
    const unit={reference_id:order.orderCode,amount};
    respond({id,status:"APPROVED",purchase_units:[unit]});
    respond({id,status:"COMPLETED"});
    respond({id,status:"COMPLETED",purchase_units:[{...unit,payments:{captures:[{id:"CARDPAID0001",amount,status:"COMPLETED"}]}}]});
    const args={orderId,paypalOrderId:id};
    await expect(buyer.paypalCaptureOrder(args)).resolves.toMatchObject({paymentStatus:"paid"});
    await buyer.paypalCaptureOrder(args);
    expect(api.mock.calls[5][1].headers.Prefer).toBe("return=representation");
    expect(api.mock.calls.filter(([path])=>path.endsWith("/capture"))).toHaveLength(1);
    expect(api.mock.calls[7][0]).toMatch(/orders\/CARDCHECKOUT0001$/);
    expect(await buyer.instantDownloads({orderId})).toMatchObject([{orderId,productId:1}]);
    expect(await guest("e").instantDownloads({orderId})).toHaveLength(0);
  });
  it("checks owner credentials via OAuth only, without returning a token or creating a transaction",async()=>{
    const api=vi.fn();
    vi.stubGlobal("fetch",api);
    await expect(guest("b").paypalConnection()).rejects.toThrow();
    expect(await owner.paypalConnection()).toMatchObject({configured:false,connected:false});
    expect(api).not.toHaveBeenCalled();
    vi.mocked(isPayPalConfigured).mockReturnValue(true);
    api.mockResolvedValueOnce(new Response("",{status:401})).mockResolvedValueOnce(new Response(JSON.stringify({access_token:"mock"})));
    expect(await owner.paypalConnection()).toMatchObject({configured:true,connected:false});
    expect(await owner.paypalConnection()).toEqual({configured:true,connected:true,mode:"sandbox"});
    expect(api.mock.calls.every(([url])=>url.endsWith("/v1/oauth2/token"))).toBe(true);
  });
  it("checks readiness without exposing the credentials or offering an unavailable card checkout",async()=>{
    vi.mocked(isPayPalConfigured).mockReturnValue(true);
    const api=vi.fn().mockResolvedValueOnce(new Response("",{status:401}))
      .mockResolvedValueOnce(new Response(JSON.stringify({access_token:"mock",expires_in:3600})));
    vi.stubGlobal("fetch",api);
    expect(await guest("c").paypalAvailability()).toEqual({enabled:false,mode:undefined});
    expect(await guest("d").paypalAvailability()).toEqual({enabled:false,mode:undefined});
    expect(api).toHaveBeenCalledOnce();
    expect(await owner.paypalConnection()).toMatchObject({connected:true});
    expect(await guest("d").paypalAvailability()).toEqual({enabled:true,mode:"sandbox"});
    expect(api).toHaveBeenCalledTimes(2);
  });
});

describe("Storefront payment choices", () => {
  it("rejects retired wallet checkout without creating an order", async () => {
    const customer = guest("d");
    const uid = await userId("d");
    const before = (await db.getOrders(uid,false)).map(order => order.id);
    const common = { acceptedTerms:true, paymentMethod:"wallet_balance" } as const;
    const item = {productId:1, quantity:1, price:100000};
    // Old clients may still have the retired option in their cached app.
    await expect(customer.quickCheckout({...common, item} as any)).rejects.toMatchObject({code:"BAD_REQUEST"});
    await expect(customer.checkout({...common, items:[item],totalAmount:100000} as any)).rejects.toMatchObject({code:"BAD_REQUEST"});
    expect((await db.getOrders(uid,false)).map(order => order.id)).toEqual(before);
  });
  it("keeps bank checkout for single files and carts", async () => {
    const customer = guest("e");
    const common = { acceptedTerms:true, paymentMethod:"sepay_vietqr" } as const;
    const item = {productId:1, quantity:1, price:100000};
    expect((await customer.quickCheckout({...common, item})).paymentFlow).toBe("sepay_vietinbank");
    expect((await customer.checkout({...common, items:[item],totalAmount:100000})).paymentFlow).toBe("sepay_vietinbank");
  });
});
