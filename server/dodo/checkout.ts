import type { z } from "zod";
import type { StudioRow } from "../../shared/dodo";
import { Ledger, sessionLife } from "./ledger";
import { approvePreview, checkoutInput, eventSchema, paymentMatches, quoteStudio, sessionResponse, sessionUrl,
  hash, signedWebhook, type Catalog, type Headers, type Quote } from "./protocol";

export type Config = {
  business:string; origin:string; secret:Buffer; catalog:Catalog; discounts:Record<string,string>;
  readZip:(digest:string)=>Promise<Buffer>;
};
export type DodoApi = (path:string,body?:unknown)=>Promise<unknown>;

// No production host, redirect following, implicit SDK retries or provider error bodies.
export function testApi(bearer:string, send=fetch):DodoApi {
  return async (path, body)=>{
    if (!/^\/(checkouts(\/preview)?|payments\/pay_[a-zA-Z0-9_-]+)$/.test(path)) throw Error("BAD_PATH");
    const res=await send("https://test.dodopayments.com"+path,{
      method:body?"POST":"GET",headers:{Authorization:"Bearer "+bearer,"Content-Type":"application/json"},
      body:body?JSON.stringify(body):undefined,redirect:"error",signal:AbortSignal.timeout(6500)
    });
    if (!res.ok) throw Error("DODO_TEST_API");
    return res.json();
  };
}

export class StudioCheckout {
  constructor(private cfg:Config,private ledger:Ledger,private api:DodoApi,private clock=Date.now) {}
  publicCatalog() { return this.cfg.catalog.map(({sku,slug})=>({sku,slug})); }

  private async zip(digest:string) {
    const file=await this.cfg.readZip(digest);
    if (file.length<22 || file.length>4*1024*1024 || file.readUInt32LE(0)!==0x04034b50 ||
        hash(file)!==digest) throw Error("TEST_ZIP_UNAVAILABLE");
    return file;
  }

  async start(owner:number, rows:StudioRow[], input:z.infer<typeof checkoutInput>) {
    const checked=checkoutInput.parse(input);
    const q=quoteStudio(rows,checked.lines,checked.cents,this.cfg.catalog);
    const code=q.tier?this.cfg.discounts[String(q.tier)]:undefined;
    if (q.tier && !code) throw Error("NO_TIER");
    const {fresh,order}=this.ledger.reserve(owner,q,this.clock());
    const id=order.id;
    if (!fresh) {
      const open=order.session && ["pending","cancelled","failed"].includes(order.state) && this.clock()-order.started<sessionLife;
      return {id,next:open?sessionUrl(order.session!):null};
    }
    const body={
      product_cart:q.lines.map(({product_id,quantity})=>({product_id,quantity})),
      ...(code?{discount_codes:[code]}:{}),
      feature_flags:{allow_discount_code:false,allow_currency_selection:false},
      billing_currency:"USD",session_expires_in_minutes:30,
      metadata:{studio_order:id,studio_snapshot:order.snapshot},
      return_url:this.cfg.origin+"/checkout?studio="+id,
      cancel_url:this.cfg.origin+"/checkout?studio="+id+"&back=1",
    };
    try {
      for (const row of q.lines) await this.zip(row.zipSha256);
      approvePreview(q,await this.api("/checkouts/preview",body));
    } catch {
      this.ledger.abandonPreview(id);
      throw Error("CHECK_TEST_PRICE_AND_FILES");
    }
    try {
      const session=sessionResponse.parse(await this.api("/checkouts",body));
      if (session.checkout_url!==sessionUrl(session.session_id)) throw Error("CHECK_REDIRECT");
      this.ledger.bind(id,session.session_id);
      return {id,next:session.checkout_url};
    } catch {
      // An upstream timeout may hide a successful creation. Never POST again blindly.
      this.ledger.bind(id,null);
      return {id,next:null};
    }
  }
  receipt(owner:number,id:string) { return this.ledger.receipt(id,owner,this.clock()); }
  async download(owner:number,id:string,sku:string) {
    const digest=this.ledger.grant(owner,id,sku,this.clock());
    const zip=await this.zip(digest);
    return {name:sku+".test.zip",data:zip.toString("base64")};
  }

  async webhook(raw:Buffer,headers:Headers) {
    const event=signedWebhook(raw,headers,this.cfg.secret,this.clock());
    if (!event) return 401;
    if (this.ledger.seen(event)) return 200;
    let body;
    try { body=JSON.parse(raw.toString("utf8")); } catch { return 400; }
    if (typeof body?.type!=="string") return 400;
    if (!["payment.succeeded","payment.failed","payment.cancelled","payment.processing"].includes(body.type)) return 204;
    const parsed=eventSchema.safeParse(body);
    if (!parsed.success) return 400;
    const notice=parsed.data, p=notice.data;
    if (notice.business_id!==this.cfg.business || p.business_id!==this.cfg.business) return 403;
    const order=this.ledger.get(p.metadata.studio_order);
    if (!order) return 204; // Other applications can share this business.
    if (order.state==="starting") return 503; // Webhook arrived before session binding.
    if (p.checkout_session_id!==order.session || p.metadata.studio_snapshot!==order.snapshot ||
        notice.type!=="payment."+p.status) return 409;
    const q=JSON.parse(order.quote) as Quote;
    if (p.status!=="succeeded") {
      this.ledger.record(event,notice,p.status,this.clock());
      return 200;
    }
    if (!paymentMatches(q,body.data,p)) {
      this.ledger.record(event,notice,"review",this.clock());
      return 200;
    }
    // Read the payment back using our test credentials. Never trust return parameters.
    const confirmed=await this.api("/payments/"+p.payment_id);
    const status=(confirmed as {status?:string}|null)?.status;
    if (!status || status==="processing") return 503;
    this.ledger.record(event,notice,paymentMatches(q,confirmed,p)?"paid":"review",this.clock());
    return 200;
  }
}
