import { describe,expect,it } from "vitest";
import express from "express";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { sharePreview, publicCovers, retroSlug } from "../shared/product-share";
import { germanyLegendsSlug } from "../shared/germany-legends-listing";
import { withProductSearchMetadata } from "./_core/sitemap";
import { registerProductPreviews, renderShareJpeg } from "./product-preview";

const template=readFileSync(new URL("../client/index.html", import.meta.url),"utf8");
const dir=fileURLToPath(new URL("../client/public/",import.meta.url));
const shirt="/store/27.webp";
const font="/previews/epl-1723-full5/1.jpg";
const slug="ao-do";
const title="Áo A & B <2026>";
const share=sharePreview(slug,shirt);

describe("product share previews",()=>{
  it("publishes one JPEG preview and alt text in the first HTML without running client scripts",()=>{
    const html=withProductSearchMetadata(template,{slug,title,description:"",image:shirt,share:share.rev});
    expect(html).toContain('property="og:image" content="'+share.image+'"');
    expect(html).toContain('property="og:image:secure_url" content="'+share.image+'"');
    expect(html).toContain('property="og:image:type" content="image/jpeg"');
    expect(html).toContain('property="og:image:width" content="1200"');
    expect(html).toContain('property="og:image:height" content="1200"');
    expect(html).toContain('property="og:image:alt" content="Áo A &amp; B &lt;2026&gt;"');
    expect(html).toContain('name="twitter:image" content="'+share.image+'"');
    expect(html).toContain('property="og:url" content="'+share.url+'"');
    expect(html).toContain('rel="canonical" href="'+share.canonical+'"');
    expect(html.match(/property="og:image"/g)).toHaveLength(1);
  });
  it("changes the shared URL only when the cover changes and keeps copied address-bar links previewable",()=>{
    expect(sharePreview(slug,shirt,[font]).url).toBe(share.url);
    expect(sharePreview(slug,font).url).not.toBe(share.url);
    expect(sharePreview(slug,font).image).not.toBe(share.image);
    const html=withProductSearchMetadata(template,{slug,title,description:"",image:shirt});
    expect(html).toContain('property="og:url" content="'+share.canonical+'"');
    expect(html).toContain(share.image);
  });
  it("honours special listings, local mappings and alternative gallery covers",()=>{
    expect(sharePreview(retroSlug).original).toContain("/share/retro-long-sleeve-9.jpg");
    expect(sharePreview(germanyLegendsSlug).original).toContain("/previews/germany-legends/00.webp");
    expect(sharePreview(slug,"/manus-storage/public/17fl-4nfYJoXaAZUZcMgdkzlz4eAFtTTC_15542620.jpg").image).toBe(share.image);
    expect(sharePreview(slug,"",[shirt]).image).toBe(share.image);
    expect(publicCovers(slug,"/storage/downloads/order.pdf",["/storage/users/1/payment.png","https://example.com/file.jpg","/api/private"])).toEqual([]);
  });
  it("never crops a wide photo and flattens transparency on white",async()=>{
    const raw=await sharp({create:{width:120,height:40,channels:4,background:"#238249"}}).png().toBuffer();
    const result=await renderShareJpeg(raw);
    expect(await sharp(result).metadata()).toMatchObject({format:"jpeg",width:1200,height:1200,hasAlpha:false});
    const pixels=await sharp(result).raw().toBuffer();
    expect(pixels[0]).toBeGreaterThan(245);
    expect(pixels[600*1200*3]).toBeLessThan(90);
  });
  it("returns direct photo bytes for GET and HEAD, falls back to gallery and checks publication after caching",async()=>{
    const app=express();
    let published=true;
    registerProductPreviews(app,dir,async key=>key===slug && published ?
      {slug,name:title,price:"100000",description:"",image:"/store/missing.jpg",gallery:[shirt]}:undefined);
    const server=createServer(app);
    await new Promise<void>(resolve=>server.listen(0,"127.0.0.1",resolve));
    try {
      const address=server.address();
      if (!address || typeof address==="string") throw new Error("No test port");
      const url="http://127.0.0.1:"+address.port+share.path;
      const head=await fetch(url,{method:"HEAD",redirect:"error"});
      expect(head.status).toBe(200);
      expect(head.headers.get("content-type")).toBe("image/jpeg");
      const res=await fetch(url,{redirect:"error"});
      const bytes=Buffer.from(await res.arrayBuffer());
      expect(bytes.length).toBe(Number(head.headers.get("content-length")));
      expect(await sharp(bytes).metadata()).toMatchObject({format:"jpeg",width:1200,height:1200});
      published=false;
      expect((await fetch(url)).status).toBe(404);
    } finally {server.close();}
  });
});
