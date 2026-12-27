import { afterEach, expect, it, vi } from "vitest";
import { createHmac, randomBytes } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import express from "express";
import { StudioCheckout,testApi } from "./checkout";
import { Ledger,accessLife,sessionLife } from "./ledger";
import { catalogSchema,hash,quoteStudio,signingKey } from "./protocol";
import { registerDodoWebhook, studio, paypalHidden } from "./runtime";
import { digitalBase,centVnd } from "../../shared/digital-payment";
import { eligibleStudioCart } from "../../shared/dodo";

// Generated ZIP with a single TEST.txt. Never read a store file, environment secret or production database.
const fixture=Buffer.from("UEsDBBQAAAAAAAAAIQAyc9LGFwAAABcAAAAIAAAAVEVTVC50eHRESEwgU3R1ZGlvIHNhbmRib3ggb25seVBLAQIUAxQAAAAAAAAAIQAyc9LGFwAAABcAAAAIAAAAAAAAAAAAAACAAQAAAABURVNULnR4dFBLBQYAAAAAAQABADYAAAA9AAAAAAA=","base64");
const dbs:DatabaseSync[]=[];
afterEach(()=>{ dbs.splice(0).forEach(db=>db.close()); vi.unstubAllEnvs(); });
function setup(count=2,quantity=1) {
  const db=new DatabaseSync(":memory:"); dbs.push(db);
  const ledger=new Ledger(db);
  const catalog=Array.from({length:count},(_,i)=>({
    sku:"TEST-"+i,slug:"studio-"+i,productId:"pdt_"+i,zipSha256:hash(fixture),
  }));
  const rows=catalog.map(({sku,slug},i)=>({
    id:i+40, productId:i+10,quantity,product:{
      id:i+10,sku,slug,type:"digital",categoryId:3,price:99000,priceUsd:4.99,categorySlug:"studio",isActive:true,
    },
  }));
  const input={acceptedTerms:true as const,lines:rows.map(({id,productId,quantity})=>({id,productId,quantity})),
    cents:Math.round(digitalBase(rows)/centVnd)};
  const secret=randomBytes(32);
  const cfg={business:"biz_test",origin:"https://studio.invalid",secret:signingKey("whsec_"+secret.toString("base64")),
    catalog,discounts:{"10":"A","20":"B","30":"C","40":"D"},readZip:vi.fn(async()=>fixture)};
  let now=Date.now();
  const preview={currency:"USD",current_breakup:{total_amount:input.cents},
    product_cart:catalog.map(c=>({product_id:c.productId,quantity,currency:"USD",og_currency:"USD",
      tax_inclusive:true,is_subscription:false,is_usage_based:false}))};
  const remote={business_id:cfg.business,payment_id:"pay_1",status:"succeeded",currency:"USD",total_amount:input.cents,
    product_cart:catalog.map(c=>({product_id:c.productId,quantity})),checkout_session_id:"cks_1",metadata:{}};
  const api=vi.fn(async(path:string,body?:any)=>{
    if (path==="/checkouts/preview") return preview;
    if (path==="/checkouts") {
      remote.metadata=body.metadata;
      return {session_id:"cks_1",checkout_url:"https://test.checkout.dodopayments.com/session/cks_1"};
    }
    if (path.startsWith("/payments/")) return remote;
    throw Error("unexpected path");
  });
  const service=new StudioCheckout(cfg,ledger,api,()=>now);
  const start=()=>service.start(8,rows,input);
  const signed=(id:string,patch:Record<string,unknown>={},delta=0)=>{
    const data={...remote,...patch};
    const raw=Buffer.from(JSON.stringify({business_id:cfg.business,timestamp:new Date(now).toISOString(),
      type:"payment."+data.status,data},null,2));
    const time=String(Math.floor(now/1000)+delta);
    const mac=createHmac("sha256",secret).update(id+"."+time+".").update(raw).digest("base64");
    return {raw,headers:{"webhook-id":id,"webhook-timestamp":time,"webhook-signature":"v1,bad v1,"+mac}};
  };
  const deliver=(id:string,patch:Record<string,unknown>={},delta=0)=>{
    const {raw,headers}=signed(id,patch,delta);
    return service.webhook(raw,headers);
  };
  return {db,ledger,catalog,rows,input,preview,api,cfg,remote,service,start,signed,deliver,advance:(ms:number)=>now+=ms};
}

it.each([[1,499,""],[2,898,"A"],[5,1996,"B"],[10,3493,"C"],[20,5988,"D"]])(
  "keeps the approved total on %i distinct SKUs",async(n,cents,code)=>{
    const t=setup(n);
    expect(t.input.cents).toBe(cents);
    const {id,next}=await t.start();
    expect(next).toBe("https://test.checkout.dodopayments.com/session/cks_1");
    const request=t.api.mock.calls[1][1];
    expect(request.discount_codes).toEqual(code?[code]:undefined);
    expect(request.product_cart).toHaveLength(n);
    expect(request.feature_flags.allow_discount_code).toBe(false);
    expect(JSON.stringify(request)).not.toMatch(/drive|zip|@|TEST-|\/download/);
    t.remote.product_cart.reverse();
    expect(await t.deliver("evt")).toBe(200);
    expect(t.service.receipt(8,id).files).toHaveLength(n);
  });
it("counts units, keeps mixed prices and rounds once",async()=>{
  const t=setup(2,5);
  t.rows[0].product.priceUsd=1.99; t.input.cents=2443;
  t.preview.current_breakup.total_amount=t.input.cents;
  await t.start();
  expect(t.api.mock.calls[1][1].discount_codes).toEqual(["C"]);
});
it("rejects empty, bulk overflow, physical, wholesale, stale, duplicated and unapproved carts",async()=>{
  for(const n of [0,21]) await expect(setup(n).start()).rejects.toThrow();
  const t=setup();
  for(const patch of [{type:"physical"},{categorySlug:"si"},{isActive:false},{sku:"unlisted"},{slug:"new"},{priceUsd:0}]) {
    expect(eligibleStudioCart([{...t.rows[0],product:{...t.rows[0].product,...patch}}],t.catalog)).toBe(false);
  }
  expect(eligibleStudioCart([t.rows[0],t.rows[0]],t.catalog)).toBe(false);
  expect(()=>catalogSchema.parse([t.catalog[0],{...t.catalog[1],productId:"pdt_0"}])).toThrow();
  expect(()=>quoteStudio(t.rows,t.input.lines,t.input.cents-1,t.catalog)).toThrow();
  t.input.lines[0].quantity++;
  await expect(t.start()).rejects.toThrow();
  expect(t.api).not.toHaveBeenCalled();
});
it("does not open a session on price drift, absent tier, tax or ZIP mismatch",async()=>{
  const t=setup();
  t.preview.current_breakup.total_amount++;
  await expect(t.start()).rejects.toThrow();
  t.preview.current_breakup.total_amount--;
  t.preview.product_cart[0].tax_inclusive=false;
  await expect(t.start()).rejects.toThrow();
  t.cfg.readZip.mockResolvedValueOnce(Buffer.from("changed"));
  await expect(t.start()).rejects.toThrow();
  t.cfg.discounts["10"]="";
  await expect(t.start()).rejects.toThrow();
  expect(t.api.mock.calls.every(([p])=>p==="/checkouts/preview")).toBe(true);
});
it("raw signature, missing headers, replay time, altered JSON and wrong merchant fail closed",async()=>{
  const t=setup(), {id}=await t.start();
  const {raw,headers}=t.signed("evt");
  expect(await t.service.webhook(raw,{})).toBe(401);
  expect(await t.service.webhook(Buffer.from(JSON.stringify(JSON.parse(raw.toString()))),headers)).toBe(401);
  expect(await t.service.webhook(raw,{...headers,"webhook-id":"other"})).toBe(401);
  for (const delta of [-301,301]) expect(await t.deliver("evt",{},delta)).toBe(401);
  expect(await t.deliver("evt",{business_id:"biz_else"})).toBe(403);
  expect(await t.deliver("evt",{checkout_session_id:"cks_else"})).toBe(409);
  expect(await t.deliver("evt",{metadata:{...t.remote.metadata,studio_snapshot:"0".repeat(64)}})).toBe(409);
  expect(t.service.receipt(8,id).files).toEqual([]);
});
it.each([{total_amount:899},{total_amount:897},{currency:"EUR"},{product_cart:[]},
  {product_cart:[{product_id:"pdt_wrong",quantity:1},{product_id:"pdt_1",quantity:1}]},
  {product_cart:[{product_id:"pdt_1",quantity:1},{product_id:"pdt_1",quantity:1}]},
  {product_cart:[{product_id:"pdt_0",quantity:2},{product_id:"pdt_1",quantity:1}]},
  {refund_status:"full"},{subscription_id:"sub_1"}])("quarantines an inconsistent signed event %#",async patch=>{
    const t=setup(), {id}=await t.start();
    await t.deliver("evt",patch);
    expect(t.service.receipt(8,id)).toMatchObject({state:"review",files:[]});
    await expect(t.service.download(8,id,"TEST-0")).rejects.toThrow();
  });
it("requires provider read-back and retries transient verification errors without consuming an event",async()=>{
  const t=setup(), {id}=await t.start();
  t.api.mockRejectedValueOnce(Error("offline"));
  await expect(t.deliver("evt")).rejects.toThrow();
  expect(t.ledger.seen("evt")).toBe(false);
  t.api.mockResolvedValueOnce({...t.remote,status:"processing"});
  expect(await t.deliver("evt")).toBe(503);
  t.api.mockResolvedValueOnce({...t.remote,total_amount:1});
  await t.deliver("evt");
  expect(t.service.receipt(8,id).state).toBe("review");
});
it("one session per cart, one grant per SKU despite concurrent retries and a second payment",async()=>{
  const t=setup(), [first,second]=await Promise.all([t.start(),t.start()]);
  expect(first.id).toBe(second.id);
  expect(t.api.mock.calls.filter(([p])=>p==="/checkouts")).toHaveLength(1);
  expect(await t.start()).toEqual(first);
  await Promise.all([t.deliver("evt"),t.deliver("evt"),t.deliver("evt2")]);
  t.remote.payment_id="pay_2";
  await t.deliver("evt3");
  await t.deliver("evt4",{status:"failed"});
  expect(t.ledger.get(first.id)?.payment).toBe("pay_1");
  expect(t.db.prepare("SELECT * FROM studio_grants").all()).toHaveLength(2);
  expect(t.db.prepare("SELECT outcome FROM studio_events WHERE id='evt3'").get()?.outcome).toBe("extra_payment_review");
  expect((await t.start()).next).toBeNull();
});
it("rejects reuse of a payment on a second order",async()=>{
  const t=setup();await t.start();await t.deliver("first");
  t.rows[0].id+=2;t.input.lines[0].id=t.rows[0].id;
  t.api.mockResolvedValueOnce(t.preview).mockResolvedValueOnce({session_id:"cks_2",checkout_url:"https://test.checkout.dodopayments.com/session/cks_2"});
  const other=await t.start();
  t.remote.checkout_session_id="cks_2"; t.remote.metadata=t.api.mock.calls.at(-1)![1].metadata;
  await t.deliver("second");
  expect(t.service.receipt(8,other.id)).toMatchObject({state:"review",files:[]});
});
it("failed, cancelled, late success, ownership, integrity and expiry",async()=>{
  const t=setup(), {id}=await t.start();
  for (const status of ["processing","failed","cancelled"]) {
    await t.deliver(status,{status});
    expect(t.service.receipt(8,id)).toMatchObject({state:status,files:[]});
    await expect(t.service.download(8,id,"TEST-0")).rejects.toThrow();
    const retry=await t.start();
    expect(retry.id).toBe(id);
    expect(!!retry.next).toBe(status!=="processing");
    t.advance(2000);
  }
  t.advance(sessionLife);
  await t.deliver("success");
  expect(()=>t.service.receipt(9,id)).toThrow();
  await expect(t.service.download(9,id,"TEST-0")).rejects.toThrow();
  await expect(t.service.download(8,id,"TEST-2")).rejects.toThrow();
  t.cfg.readZip.mockResolvedValueOnce(Buffer.from("changed"));
  await expect(t.service.download(8,id,"TEST-0")).rejects.toThrow();
  expect((await t.service.download(8,id,"TEST-0")).data).toBe(fixture.toString("base64"));
  t.advance(accessLife+1);
  expect(t.service.receipt(8,id).state).toBe("expired");
  await expect(t.service.download(8,id,"TEST-0")).rejects.toThrow();
});
it("binds raw Express middleware before JSON and returns no ZIP or PII in its response",async()=>{
  const t=setup(), {id}=await t.start();
  const app=express();registerDodoWebhook(app,()=>t.service);app.use(express.json());
  const server=app.listen(0,"127.0.0.1");
  await new Promise<void>(resolve=>server.once("listening",resolve));
  try {
    const {raw,headers}=t.signed("evt"), target="http://127.0.0.1:"+(server.address() as {port:number}).port+"/api/dodo/webhook";
    const reply=await fetch(target,{method:"POST",headers:{...headers,"content-type":"application/json"},body:raw});
    expect(reply.status).toBe(200);expect(await reply.text()).toBe("");
    expect(t.service.receipt(8,id).state).toBe("paid");
  } finally { server.close(); }
});
it("no production traffic and no second provider call after ambiguous timeout",async()=>{
  vi.stubEnv("NODE_ENV","production"); vi.stubEnv("DHL_DODO_MODE","test");
  expect(studio()).toBeNull();
  vi.stubEnv("DHL_HIDE_PAYPAL","1");expect(paypalHidden()).toBe(true);
  vi.stubEnv("DHL_HIDE_PAYPAL","0");expect(paypalHidden()).toBe(false);
  const mock=vi.fn(async()=>new Response("{}"));
  await testApi("",mock)("/checkouts/preview",{});
  expect(mock).toHaveBeenCalledWith("https://test.dodopayments.com/checkouts/preview",expect.objectContaining({redirect:"error"}));
  const t=setup();
  t.api.mockResolvedValueOnce(t.preview).mockRejectedValueOnce(Error("timeout"));
  const {id}=await t.start();
  expect(t.service.receipt(8,id).state).toBe("review");
  await t.start();expect(t.api).toHaveBeenCalledTimes(2);
});
