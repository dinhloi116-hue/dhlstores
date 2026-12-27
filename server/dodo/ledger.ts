import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { hash, type Quote, type Notice } from "./protocol";
import type { DodoReceipt, DodoState } from "../../shared/dodo";

export type Order = {
  id:string; owner:number; snapshot:string; quote:string; state:DodoState;
  session:string|null; payment:string|null; started:number; paid:number|null; lastEvent:number;
};
export const sessionLife=30*60*1000;
export const accessLife=7*24*3600*1000;

// Single-node sandbox ledger. All claims and grants are synchronous transactions;
// the provider is always called outside the transaction.
export class Ledger {
  constructor(private db:DatabaseSync) {
    db.exec(`
      PRAGMA busy_timeout=4000;
      PRAGMA foreign_keys=ON;
      CREATE TABLE IF NOT EXISTS studio_orders (
        id TEXT PRIMARY KEY, owner INTEGER NOT NULL, snapshot TEXT UNIQUE NOT NULL,
        quote TEXT NOT NULL, state TEXT NOT NULL, session TEXT UNIQUE, payment TEXT UNIQUE,
        started INTEGER NOT NULL, paid INTEGER, lastEvent INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS studio_events (
        id TEXT PRIMARY KEY, orderId TEXT NOT NULL REFERENCES studio_orders(id),
        payment TEXT NOT NULL, outcome TEXT NOT NULL, received INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS studio_grants (
        orderId TEXT NOT NULL REFERENCES studio_orders(id), sku TEXT NOT NULL,
        digest TEXT NOT NULL, expires INTEGER NOT NULL, PRIMARY KEY(orderId,sku)
      );
    `);
  }
  private atomic<T>(fn:()=>T) {
    this.db.exec("BEGIN IMMEDIATE");
    try { const result=fn(); this.db.exec("COMMIT"); return result; }
    catch (e) { this.db.exec("ROLLBACK"); throw e; }
  }
  get(id:string) {
    return this.db.prepare("SELECT * FROM studio_orders WHERE id=?").get(id) as unknown as Order|undefined;
  }
  reserve(owner:number, q:Quote, now:number) {
    const quote=JSON.stringify(q), snapshot=hash(owner+"."+quote), id=randomUUID();
    return this.atomic(()=>{
      const result=this.db.prepare("INSERT INTO studio_orders(id,owner,snapshot,quote,state,started) VALUES(?,?,?,?,'starting',?) ON CONFLICT(snapshot) DO NOTHING")
        .run(id,owner,snapshot,quote,now);
      const order=this.db.prepare("SELECT * FROM studio_orders WHERE snapshot=?").get(snapshot) as unknown as Order;
      return {fresh:!!result.changes,order};
    });
  }
  abandonPreview(id:string) {
    // No checkout has been requested, so the customer can safely re-quote.
    this.db.prepare("DELETE FROM studio_orders WHERE id=? AND state='starting' AND session IS NULL").run(id);
  }
  bind(id:string, session:string|null) {
    const next=session?"pending":"review";
    const res=this.db.prepare("UPDATE studio_orders SET state=?,session=? WHERE id=? AND state='starting'").run(next,session,id);
    if (!res.changes) throw Error("SESSION_CONFLICT");
  }
  seen(event:string) {
    return !!this.db.prepare("SELECT 1 FROM studio_events WHERE id=?").get(event);
  }
  record(event:string, notice:Notice, decision:"paid"|"review"|"processing"|"failed"|"cancelled", now:number) {
    return this.atomic(()=>{
      if (this.seen(event)) return "duplicate";
      const id=notice.data.metadata.studio_order, payment=notice.data.payment_id;
      const o=this.get(id);
      if (!o || o.session!==notice.data.checkout_session_id || o.snapshot!==notice.data.metadata.studio_snapshot)
        throw Error("ORDER_MISMATCH");
      const prior=this.db.prepare("SELECT id FROM studio_orders WHERE payment=?").get(payment);
      let outcome:string=decision;
      if (o.state==="paid") {
        outcome=decision==="paid" && payment!==o.payment ? "extra_payment_review" : "duplicate";
      } else if (decision==="review" || (prior && prior.id!==id) || o.state==="review") {
        outcome="review";
        this.db.prepare("UPDATE studio_orders SET state='review' WHERE id=?").run(id);
      } else if (decision==="paid") {
        this.db.prepare("UPDATE studio_orders SET state='paid',payment=?,paid=? WHERE id=?").run(payment,now,id);
        const grant=this.db.prepare("INSERT INTO studio_grants(orderId,sku,digest,expires) VALUES(?,?,?,?)");
        for (const l of (JSON.parse(o.quote) as Quote).lines) grant.run(id,l.sku,l.zipSha256,now+accessLife);
      } else if (Date.parse(notice.timestamp) >= o.lastEvent) {
        this.db.prepare("UPDATE studio_orders SET state=?,lastEvent=? WHERE id=?").run(decision,Date.parse(notice.timestamp),id);
      } else outcome="out_of_order";
      this.db.prepare("INSERT INTO studio_events VALUES(?,?,?,?,?)").run(event,id,payment,outcome,now);
      return outcome;
    });
  }
  receipt(id:string, owner:number, now:number):DodoReceipt {
    const o=this.get(id);
    if (!o || o.owner!==owner) throw Error("UNAVAILABLE");
    const cents=(JSON.parse(o.quote) as Quote).cents;
    if (o.state==="paid") {
      const rows=this.db.prepare("SELECT sku FROM studio_grants WHERE orderId=? AND expires>? ORDER BY sku").all(id,now);
      return {state:rows.length?"paid":"expired",cents,files:rows.map(r=>String(r.sku))};
    }
    const state=(o.state==="pending" || o.state==="starting") && now-o.started>=sessionLife ? "expired" : o.state;
    return {state,cents,files:[]};
  }
  grant(owner:number, id:string, sku:string, now:number) {
    const grant=this.db.prepare(`SELECT g.digest FROM studio_grants g JOIN studio_orders o ON o.id=g.orderId
      WHERE o.id=? AND o.owner=? AND o.state='paid' AND o.payment IS NOT NULL AND g.sku=? AND g.expires>?`).get(id,owner,sku,now);
    if (!grant) throw Error("UNAVAILABLE");
    return String(grant.digest);
  }
}
