// Offline Chromium layout regression test. No network, external profile, SDK or actual transaction.
import { build } from "esbuild";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join,resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";

const temp=await mkdtemp(join(tmpdir(),"studio-test-"));
try {
  const entry=`
    import React from "react";
    import {createRoot} from "react-dom/client";
    import {flushSync} from "react-dom";
    import {StudioPanel,StudioResult} from "./client/src/components/DodoCheckout";
    const root=createRoot(document.getElementById("app"));
    const draw=node=>flushSync(()=>root.render(node));
    const check=(ok,reason)=>{if(!ok) throw Error(reason)};
    const checkFit=()=>{
      check(document.documentElement.scrollWidth<=innerWidth,"body overflow");
      for(const el of document.querySelectorAll(".studio-pay button,.studio-alt a,.studio-pay h2,.studio-summary")){
        const rect=el.getBoundingClientRect();
        check(rect.left>=0 && rect.right<=innerWidth && el.scrollWidth<=el.clientWidth+1,"clipped control");
        if(el.matches("button,a"))check(rect.height>=44,"touch target");
      }
    };
    try {
      const lines=Array.from({length:20},(_,i)=>({id:i+1,productId:i+1,quantity:1}));
      let hits=0;
      draw(<StudioPanel lines={lines} cents={5988} hiddenPayPal disabled={false} waiting={false}
        error={false} start={()=>hits++} choose={()=>{}}/>);
      checkFit();
      const btn=document.querySelector(".studio-primary");
      check(btn.disabled && document.body.innerText.includes("40% off") && !document.body.innerText.includes("PayPal"),"consent/discount");
      flushSync(()=>document.querySelector('input[type="checkbox"]').click());
      btn.click();
      check(hits===1,"test checkout control");
      for(const state of ["pending","failed","cancelled","processing","review","expired","paid"]){
        draw(<StudioResult receipt={{state,cents:5988,files:["VERY-LONG-STUDIO-SKU-".repeat(5)]}}
          error={false} downloading={false} back={state==="cancelled"} reload={()=>{}} download={()=>{}}/>);
        checkFit();
        check(!!document.querySelector(".studio-primary")===(state==="paid"),"grant "+state);
      }
      document.body.dataset.result="ok-"+innerWidth;
    } catch(error) {document.body.dataset.result="error-"+String(error);}
    parent.postMessage(document.body.dataset.result,"*");
  `;
  await build({stdin:{contents:entry,loader:"jsx",resolveDir:process.cwd()},bundle:true,jsx:"automatic",
    outfile:join(temp,"app.js"),alias:{"@shared":resolve("shared")},define:{"process.env.NODE_ENV":'"production"'},
    plugins:[{name:"mock",setup(b){
      b.onResolve({filter:/^@\/lib\/trpc$/},()=>({path:"trpc",namespace:"test"}));
      b.onLoad({filter:/.*/,namespace:"test"},()=>({contents:"export const trpc = {}"}));
    }}]});
  const page=`<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'none'">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <link href="app.css" rel="stylesheet"><style>*{box-sizing:border-box}body{margin:0;padding:12px;font-family:Arial}</style>
    </head><body><div id="app"></div><script src="app.js"></script></body></html>`;
  for(const width of [320,375,390,430]){
    // Chromium can clamp the host window to a desktop minimum. Measure the child viewport.
    await writeFile(join(temp,"frame.html"),`<!doctype html><meta charset="utf-8">
      <body><script>addEventListener("message",e=>document.body.dataset.result=e.data)</script>
      <iframe width="${width}" height="844" srcdoc="${page.replaceAll("&","&amp;").replaceAll('"',"&quot;")}"></iframe></body>`);
    const args=["--headless","--disable-gpu","--hide-scrollbars","--no-first-run","--disable-background-networking",
      "--user-data-dir="+join(temp,"profile"),"--window-size=960,960","--virtual-time-budget=3000","--dump-dom",
      pathToFileURL(join(temp,"frame.html")).href];
    const output=execFileSync(process.env.CHROMIUM_BIN || "chromium",args,{encoding:"utf8",timeout:20000,stdio:["ignore","pipe","pipe"]});
    const result=output.match(/data-result="([^"]+)"/)?.[1];
    if(result!=="ok-"+width) throw Error("Mobile regression at "+width+"px: "+result);
    console.log("Passed checkout and seven receipt states at "+width+"px");
  }
} finally {await rm(temp,{recursive:true,force:true});}
