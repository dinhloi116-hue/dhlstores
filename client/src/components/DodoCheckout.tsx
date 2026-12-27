import React, { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Consent } from "./StorePolicies";
import type { CartIdentity, DodoReceipt, DodoState } from "@shared/dodo";
import { digitalRate } from "@shared/store-promotions";
import "./dodo.css";

const money=(cents:number)=>"$"+(cents/100).toFixed(2)+" USD";

type Props={
  lines:CartIdentity[]; cents:number; disabled:boolean; hiddenPayPal:boolean;
  choose:(method:"qr"|"paypal")=>void;
};
export function DodoCheckout(props:Props) {
  const create=trpc.store.studioStart.useMutation({
    retry:false,
    onSuccess:({next,id})=>{
      window.location.assign(next || "/checkout?studio="+encodeURIComponent(id));
    },
  });
  return <StudioPanel {...props} waiting={create.isPending || create.isSuccess}
    error={create.isError} start={()=>create.mutate({acceptedTerms:true,lines:props.lines,cents:props.cents})}/>;
}

export function StudioPanel({lines,cents,disabled,hiddenPayPal,choose,waiting,error,start}:
  Props & {waiting:boolean; error:boolean; start:()=>void}) {
  const [accepted,setAccepted]=useState(false);
  const units=lines.reduce((sum,l)=>sum+l.quantity,0);
  const rate=Math.round(digitalRate(units)*100);
  return <section aria-label="DHL Studio test checkout" className="studio-pay">
    <header><strong>DHL Studio</strong><span>Test mode</span></header>
    <h2>Digital checkout</h2>
    <div className="studio-summary">
      <span>{lines.length} {lines.length===1?"SKU":"SKUs"} · {units} {units===1?"item":"items"}</span>
      {rate>0 && <b>{rate}% off</b>}
    </div>
    <div className="studio-summary"><strong>Total</strong><strong>{money(cents)}</strong></div>
    <p>Use test details only. ZIP samples unlock after the server confirms payment.</p>
    <Consent vi={false} compact checked={accepted} onChange={setAccepted} disabled={waiting}/>
    <button type="button" className="studio-primary" disabled={disabled||waiting||!accepted} onClick={start}>
      {waiting?"Checking your order…":"Continue to Dodo Payments"}
    </button>
    {error && <p role="alert">Could not verify this cart. Refresh the cart and check the total before trying again.</p>}
    <div className="studio-alt">
      <button type="button" disabled={waiting||disabled} onClick={()=>choose("qr")}>VietQR</button>
      {!hiddenPayPal && <button type="button" disabled={waiting||disabled} onClick={()=>choose("paypal")}>PayPal</button>}
    </div>
  </section>;
}

const status:Record<DodoState,string>={
  starting:"Preparing your checkout",pending:"Waiting for confirmation",processing:"Payment processing",
  failed:"Payment failed",cancelled:"Checkout cancelled",paid:"Payment confirmed",
  expired:"Session or access expired",review:"Payment under review",
};
export function StudioResult({receipt,back,error,downloading,reload,download,downloadError}:{
  receipt?:DodoReceipt; back:boolean; error:boolean; downloading:boolean; reload:()=>void;
  download:(sku:string)=>void; downloadError:boolean;
}) {
  const state=receipt?.state;
  return <section className="studio-pay" aria-label="DHL Studio order">
    <header><strong>DHL Studio</strong><span>Test mode</span></header>
    <h2 role="status">{error?"Order unavailable":state?status[state]:"Checking your order…"}</h2>
    {!error && receipt && <strong>{money(receipt.cents)}</strong>}
    {error ? <p>Open this order in the same browser or account used at checkout.</p>
      : state==="paid" ? <>
        <p>Download your test ZIP files here within seven days.</p>
        {receipt!.files.map(sku=><button type="button" key={sku} className="studio-primary" disabled={downloading}
          onClick={()=>download(sku)}>Download ZIP · {sku}</button>)}
        {downloadError && <p role="alert">Download unavailable. Refresh this order or contact the shop.</p>}
      </> : <p>{back?"You left checkout. ":""}If you have already paid, do not pay again. Check the status here or contact the shop.</p>}
    <div className="studio-alt"><button type="button" onClick={reload}>Check status</button><a href="/cart">View cart</a></div>
  </section>;
}

export function DodoResult({id,back}:{id:string;back:boolean}) {
  const query=trpc.store.studioReceipt.useQuery({id},{
    retry:false,gcTime:0,refetchOnWindowFocus:true,
    refetchInterval:q=>q.state.status!=="error" && ["pending","starting","processing"].includes(q.state.data?.state??"")
      ? (q.state.dataUpdateCount<15?2500:12000) : false,
  });
  const zip=trpc.store.studioZip.useMutation({
    gcTime:0,retry:false,
    onSuccess:({data,name})=>{
      const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
      const href=URL.createObjectURL(new Blob([bytes],{type:"application/zip"}));
      const link=document.createElement("a");
      link.href=href; link.download=name;
      document.body.appendChild(link); link.click(); link.remove();
      window.setTimeout(()=>URL.revokeObjectURL(href),30000);
    }
  });
  return <main className="mx-auto max-w-lg px-3 py-6"><StudioResult receipt={query.data} back={back} error={query.isError}
    downloading={zip.isPending} downloadError={zip.isError} reload={()=>void query.refetch()}
    download={sku=>zip.mutate({id,sku})}/></main>;
}
