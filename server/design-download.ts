import type { Express } from "express";
import { getDb } from "./db";
import { artSets } from "./art-sets";
import { readDesignObject } from "./storage";
import { createHash } from "node:crypto";
import { unzipSync, zipSync } from "fflate";
import { driveItemId, readPublic } from "./drive-listing";
import { stems, printDigests } from "./sku-stems";
import { designPath, printPath, designFiles, fileTypes, singlePrint } from "./design-files";

const safe=(text:string)=>text.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
export function registerDesignFiles(app:Express) {
  app.get("/design-file/:product/:variant/:key/:format?", async(req,res)=>{
    const {product,variant,key,format}=req.params;
    const id=Number(product),selected=Number(variant);
    res.set({"Cache-Control":"private, no-store","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex, nofollow, noarchive",
      "Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'","X-Content-Type-Options":"nosniff"});
    const reject=()=>{res.status(404).send("Unavailable design")};
    if(!/^[1-9]\d{0,9}$/.test(product)||!/^[1-9]\d{0,9}$/.test(variant)||!/^[a-f0-9]{64}$/.test(key)) return reject();
    try {
      const asset=(await artSets(await getDb(),[id])).get(id)?.files[variant];
      if(!asset)return reject();
      const requested="/design-file/"+product+"/"+variant+"/"+key;
      function download(bytes:Uint8Array,sku:string) {
        res.set({"Content-Type":"application/zip","Content-Disposition":'attachment; filename="'+sku+'.zip"'});
        res.send(Buffer.from(bytes));
      }
      if(asset.zipUrl && designPath(id,selected,{...asset,url:asset.zipUrl})===requested) {
        if(format==="png" && singlePrint(asset.sku)) {
          // Owner replacements are already validated and repacked on upload.
          const only=Object.entries(unzipSync(await readDesignObject(asset.zipUrl.slice("/storage/".length))));
          if(only.length!==1 || ![asset.sku,stems[asset.sku]].some(s=>s && only[0][0]===s+".png"))return reject();
          const png=Buffer.from(only[0][1]);
          if(png.toString("hex",0,8)!=="89504e470d0a1a0a")return reject();
          res.set({"Content-Type":"image/png","Content-Disposition":'attachment; filename="'+asset.sku+'.png"'});
          return res.send(png);
        }
        if(format!=="zip")return reject();
        return download(await readDesignObject(asset.zipUrl.slice("/storage/".length)),asset.sku);
      }
      if(printPath(id,selected,asset)===requested) {
        if(format!=="zip")return reject();
        const drive=driveItemId(asset.url,"file");
        if(!drive)return reject();
        let data:Buffer;
        try {
          data=(await readPublic("https://drive.usercontent.google.com/download?export=download&confirm=t&id="+drive,
            18_000_000,/^(?:image\/png|application\/octet-stream)$/)).data;
        } catch {
          // If Drive rate limits the server, preserve the original paid single-file access.
          return res.redirect(302,"https://drive.google.com/file/d/"+drive+"/view");
        }
        if(createHash("sha256").update(data).digest("hex")!==printDigests[asset.sku])return reject();
        return download(zipSync({[stems[asset.sku]+".png"]:data},{level:0}),asset.sku);
      }
      const path=designPath(id,selected,asset);
      if(!path||path!==requested) return reject();
      const bundle=await readDesignObject(asset.url.slice("/storage/".length));
      // Validate the single design before offering the original per-SKU archive.
      const files=designFiles(bundle);
      if(format==="zip")return download(bundle,asset.sku);
      if(format){
        const bytes=files.get(format);
        if(!bytes)return reject();
        res.set({"Content-Type":"application/octet-stream","Content-Disposition":'attachment; filename="'+asset.sku+'.'+format+'"'});
        res.send(Buffer.from(bytes));
        return;
      }
      const links=fileTypes.filter(ext=>files.has(ext)).map(ext=>
        '<a download href="'+path+'/'+ext+'"><b>'+ext.toUpperCase()+'</b><span>Download &nbsp; ↓</span></a>').join("");
      res.type("html").send(`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${safe(asset.name)} · DHL Stores</title>
<style>*{box-sizing:border-box}body{margin:0;font:16px/1.5 system-ui;color:#132d43;background:#f1f5f7}main{padding:28px;max-width:540px;margin:7vh auto}small{color:#196655;font-weight:750;letter-spacing:2px}h1{font-size:26px;line-height:1.25;margin:22px 0 4px;overflow-wrap:anywhere}p{color:#445e70}a{display:flex;justify-content:space-between;text-decoration:none;color:#12456b;background:white;border:1px solid #c7d7e1;margin:12px 0;padding:18px;border-radius:12px}a:hover{border-color:#176898}a.bundle{background:#12564a;color:#fff;border-color:#12564a;align-items:center;gap:12px;flex-wrap:wrap}a.bundle:hover{background:#0d4037}a.bundle span{font-size:14px}code{overflow-wrap:anywhere}code{font-size:13px;overflow-wrap:anywhere}footer{margin-top:22px;font-size:13px;color:#556c7c}</style>
<main><small>DHL STORES</small><h1>${safe(asset.name)}</h1><code>${safe(asset.sku)}</code><a class="bundle" download href="${path}/zip"><b>Download ZIP · Tải ZIP ↓</b><span>${fileTypes.filter(ext=>files.has(ext)).map(ext=>ext.toUpperCase()).join(" + ")}</span></a><p>Individual files · Tải từng tệp</p>${links}<footer>Keep this link private. Vui lòng giữ riêng liên kết tải.</footer></main></html>`);
    } catch {res.status(503).send("Please try again later. Vui lòng thử lại sau.");}
  });
}
