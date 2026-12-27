import express, { type Express } from "express";
import { createRequire } from "node:module";
import { isAbsolute, join, resolve, sep } from "node:path";
import { lstatSync, realpathSync } from "node:fs";
import { open } from "node:fs/promises";
import { z } from "zod";
import { Ledger } from "./ledger";
import { StudioCheckout, testApi } from "./checkout";
import { catalogSchema, signingKey } from "./protocol";

export function paypalHidden() { return process.env.DHL_HIDE_PAYPAL==="1"; }

let instance:StudioCheckout|null|undefined;
export function studio() {
  if (process.env.NODE_ENV==="production" || process.env.DHL_DODO_MODE!=="test") return null;
  if (instance!==undefined) return instance;
  try {
    const env=process.env;
    const origin=new URL(env.DHL_DODO_TEST_ORIGIN!);
    if (origin.protocol!=="https:" || origin.origin!==env.DHL_DODO_TEST_ORIGIN ||
        /(^|\.)dhlstores\.com$/i.test(origin.hostname)) throw Error("TEST_ORIGIN_REQUIRED");
    const dir=realpathSync(env.DHL_DODO_TEST_DIR!);
    if (!isAbsolute(env.DHL_DODO_TEST_DIR!) || dir===resolve(".") || dir.startsWith(resolve(".")+sep) ||
        !lstatSync(dir).isDirectory() || (lstatSync(dir).mode & 0o077)!==0) throw Error("PRIVATE_DIR_REQUIRED");
    const business=z.string().regex(/^[A-Za-z0-9_-]+$/).parse(env.DHL_DODO_TEST_BUSINESS);
    const catalog=catalogSchema.parse(JSON.parse(env.DHL_DODO_TEST_CATALOG!));
    const code=z.string().trim().min(1).max(100);
    const discounts=z.object({"10":code,"20":code,"30":code,"40":code}).strict()
      .parse(JSON.parse(env.DHL_DODO_TEST_TIERS!));
    if (new Set(Object.values(discounts)).size!==4) throw Error("BAD_TIERS");
    const secret=signingKey(env.DHL_DODO_TEST_WEBHOOK_SECRET!);
    const api=testApi(z.string().trim().min(1).parse(env.DHL_DODO_TEST_API_KEY));
    const { DatabaseSync }=createRequire(import.meta.url)("node:sqlite") as typeof import("node:sqlite");
    const ledger=new Ledger(new DatabaseSync(join(dir,"studio-test.sqlite")));
    instance=new StudioCheckout({
      business,origin:origin.origin,secret,catalog,discounts,
      async readZip(digest) {
        if (!/^[a-f0-9]{64}$/.test(digest)) throw Error("BAD_DIGEST");
        const path=join(dir,digest+".test.zip");
        if (realpathSync(path)!==path) throw Error("BAD_FILE");
        const file=await open(path,"r");
        try {
          const info=await file.stat();
          if (!info.isFile() || info.size>4*1024*1024) throw Error("BAD_FILE");
          return await file.readFile();
        } finally { await file.close(); }
      },
    },ledger,api);
  } catch {
    // No secret values, environment, customer data or upstream payloads in logs.
    console.warn("[Dodo test] Disabled. Check sandbox configuration and private fixtures.");
    instance=null;
  }
  return instance;
}

export function registerDodoWebhook(app:Express, getStudio:()=>StudioCheckout|null=studio) {
  app.post("/api/dodo/webhook", express.raw({type:"application/json",limit:"256kb",inflate:false}), async (req,res)=>{
    res.set("Cache-Control","no-store");
    const service=getStudio();
    if (!service) { res.sendStatus(404); return; }
    try { res.status(await service.webhook(req.body,req.headers)).end(); }
    catch { res.sendStatus(503); }
  });
}
