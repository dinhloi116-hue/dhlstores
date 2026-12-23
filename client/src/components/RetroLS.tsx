import { ProductSku } from "@/components/ProductSku";
import { catalogName } from "@/lib/catalogLocale";
import { ProductShare } from "@/components/ProductShare";
import { retroSlug } from "../../../shared/product-share";
import {useState,useRef,useEffect} from "react";
import {ShopContacts} from "./ShopContacts";
const models=[{"id":"01","name":"Barcelona - Ronaldinho 10 - 2005/06 Home UCL","pics":["/retro-ls/77.jpg","/retro-ls/74.jpg"]},{"id":"02","name":"Real Madrid - Ronaldo 7 - Trắng viền đen đỏ","pics":["/retro-ls/76.jpg"]},{"id":"03","name":"Real Madrid - Zidane 5 - Đen phối trắng","pics":["/retro-ls/75.jpg"]},{"id":"04","name":"Real Madrid - Ronaldo 7 - Trắng sọc đen - số đen","pics":["/retro-ls/73.jpg"]},{"id":"05","name":"Manchester United - Ronaldo 7 - Đỏ - sọc dọc trắng","pics":["/retro-ls/72.jpg"]},{"id":"06","name":"Real Madrid - Ronaldo 7 - Hồng - số đen","pics":["/retro-ls/71.jpg"]},{"id":"07","name":"Real Madrid - Ronaldo 7 - Trắng - số xanh đậm","pics":["/retro-ls/70.jpg"]},{"id":"08","name":"Chưa xác minh CLB - Torres 9 - Trắng phối xanh đậm","pics":["/retro-ls/69.jpg"]},{"id":"09","name":"Real Madrid - Ronaldo 7 - Trắng - số xanh","pics":["/retro-ls/68.jpg"]},{"id":"10","name":"Real Madrid - Ronaldo 7 - Xanh đậm - số trắng","pics":["/retro-ls/67.jpg"]},{"id":"11","name":"Real Madrid - Özil 10 - Trắng vàng","pics":["/retro-ls/66.jpg"]},{"id":"12","name":"Santos - Neymar Jr 11 - Xanh ngọc BMG","pics":["/retro-ls/65.jpg"]},{"id":"13","name":"Real Madrid - Ronaldo 7 - Trắng viền xám - số đen","pics":["/retro-ls/64.jpg"]},{"id":"14","name":"Real Madrid - Ronaldo 7 - Xanh ngọc","pics":["/retro-ls/63.jpg"]},{"id":"15","name":"Santos - Neymar Jr 11 - Trắng BMG","pics":["/retro-ls/62.jpg"]},{"id":"16","name":"Brazil - Ronaldo 9 - Vàng - số xanh","pics":["/retro-ls/61.jpg"]},{"id":"17","name":"AC Milan - Kaká 22 - Đỏ đen - số vàng","pics":["/retro-ls/60.jpg"]},{"id":"18","name":"Real Madrid - Raúl 7 - Đen viền trắng","pics":["/retro-ls/59.jpg"]},{"id":"19","name":"Sporting CP - C. Ronaldo 28 - Xanh trắng sọc ngang","pics":["/retro-ls/58.jpg"]},{"id":"20","name":"Juventus - Ronaldo 7 - Đen trắng - sọc hồng","pics":["/retro-ls/57.jpg"]},{"id":"21","name":"Chelsea - Torres 9 - Xanh dương - Right To Play","pics":["/retro-ls/56.jpg"]},{"id":"22","name":"Manchester United - Ronaldo 7 - Đen - sọc đỏ","pics":["/retro-ls/55.jpg"]},{"id":"23","name":"Argentina - Messi 19 - Xanh đậm","pics":["/retro-ls/54.jpg"]},{"id":"24","name":"Real Madrid - Ronaldo 7 - Hồng đậm - số trắng","pics":["/retro-ls/53.jpg"]},{"id":"25","name":"Chelsea - Hazard 17 - 2012/13 Home","pics":["/retro-ls/52.jpg"]},{"id":"26","name":"Juventus - Zidane 21 - Trắng đen - số đen","pics":["/retro-ls/51.jpg"]},{"id":"27","name":"Barcelona - Neymar Jr 11 - Tím đậm - số hồng","pics":["/retro-ls/50.jpg"]},{"id":"28","name":"Real Madrid - Beckham 23 - 2006/07 Away","pics":["/retro-ls/49.jpg"]},{"id":"29","name":"Anh - Beckham 7 - Trắng - số đỏ","pics":["/retro-ls/48.jpg"]},{"id":"30","name":"Barcelona - Messi 10 - 2014/15 Home","pics":["/retro-ls/47.jpg"]},{"id":"31","name":"Real Madrid - Sergio Ramos 4 - Trắng - số xanh ngọc","pics":["/retro-ls/46.jpg"]},{"id":"32","name":"Real Madrid - Ronaldo 7 - Đen - số trắng, sọc trắng","pics":["/retro-ls/45.jpg"]},{"id":"33","name":"Anh - Beckham 7 - Trắng - số xanh đậm","pics":["/retro-ls/44.jpg"]},{"id":"34","name":"Real Madrid - Kaká 8 - Trắng - số vàng","pics":["/retro-ls/43.jpg"]},{"id":"35","name":"AC Milan - Beckham 32 - 2009/10 Home","pics":["/retro-ls/42.jpg"]},{"id":"36","name":"Pháp - Zidane 10 - Xanh dương","pics":["/retro-ls/41.jpg"]},{"id":"37","name":"Chelsea - Lampard 8 - Xanh dương - Right To Play","pics":["/retro-ls/40.jpg"]},{"id":"38","name":"Ý - Cannavaro 5 - Xanh dương - số vàng","pics":["/retro-ls/39.jpg"]},{"id":"39","name":"Bồ Đào Nha - Ronaldo 7 - Đỏ - số trắng - patch theo ảnh","pics":["/retro-ls/38.jpg"]},{"id":"40","name":"Real Madrid - Ronaldo 7 - Trắng - số xanh ngọc","pics":["/retro-ls/37.jpg"]},{"id":"41","name":"Real Madrid - Bale 11 - Hồng - số trắng","pics":["/retro-ls/36.jpg"]},{"id":"42","name":"Brazil - Ronaldo 9 - Vàng - viền ngang xanh","pics":["/retro-ls/35.jpg"]},{"id":"43","name":"AC Milan - Kaká 22 - Trắng viền đỏ","pics":["/retro-ls/34.jpg"]},{"id":"44","name":"Manchester United - Ronaldo 7 - Đỏ - sọc trắng - patch C1 theo ảnh","pics":["/retro-ls/33.jpg"]},{"id":"45","name":"PSG - Neymar Jr 10 - 2017/18 Third","pics":["/retro-ls/32.jpg"]},{"id":"46","name":"Real Madrid - Kaká 8 - Trắng - số đen","pics":["/retro-ls/31.jpg"]},{"id":"47","name":"Real Madrid - Ronaldo 7 - Tím - số trắng","pics":["/retro-ls/30.jpg"]},{"id":"48","name":"Juventus - Dybala 10 - Đen trắng - sọc hồng","pics":["/retro-ls/29.jpg"]},{"id":"49","name":"Argentina - Messi 10 - Xanh trắng - họa tiết số vàng","pics":["/retro-ls/28.jpg"]},{"id":"50","name":"Barcelona - Messi 10 - 2008/09 Home","pics":["/retro-ls/27.jpg"]},{"id":"51","name":"Pháp - Henry 12 - 1998 Home","pics":["/retro-ls/26.jpg"]},{"id":"52","name":"Real Madrid - Ronaldo 7 - Đen vàng","pics":["/retro-ls/25.jpg"]},{"id":"53","name":"Brazil - Rivaldo 10 - Vàng - số xanh","pics":["/retro-ls/24.jpg"]},{"id":"54","name":"Real Madrid - Sergio Ramos 4 - 2014/15 Third","pics":["/retro-ls/23.jpg"]},{"id":"55","name":"Arsenal - Henry 14 - Đỏ trắng","pics":["/retro-ls/22.jpg"]},{"id":"56","name":"Juventus - Del Piero 10 - Trắng đen - số đen","pics":["/retro-ls/21.jpg"]},{"id":"57","name":"Liverpool - Gerrard 8 - 2006/07 Away","pics":["/retro-ls/20.jpg"]},{"id":"58","name":"Barcelona - Neymar Jr 11 - Đỏ xanh - số vàng","pics":["/retro-ls/19.jpg"]},{"id":"59","name":"Juventus - Dybala 21 - Hồng - số đen","pics":["/retro-ls/18.jpg"]},{"id":"60","name":"Barcelona - Messi 10 - 2010/11 Home","pics":["/retro-ls/17.jpg"]},{"id":"61","name":"Bồ Đào Nha - Ronaldo 7 - Đỏ phối xanh - số trắng","pics":["/retro-ls/16.jpg"]},{"id":"62","name":"Manchester United - Ronaldo 7 - Trắng - số xanh đậm","pics":["/retro-ls/15.jpg"]},{"id":"63","name":"Brazil - Kaká 8 - Vàng - số xanh","pics":["/retro-ls/14.jpg"]},{"id":"64","name":"Argentina - Messi 19 - Trắng xanh sọc - số đen","pics":["/retro-ls/13.jpg"]},{"id":"65","name":"Juventus - Zidane 21 - Trắng đen - sọc tay logo","pics":["/retro-ls/12.jpg"]},{"id":"66","name":"AC Milan - Ronaldinho 80 - 2009/10 Home","pics":["/retro-ls/11.jpg"]},{"id":"67","name":"Manchester United - Beckham 7 - 1998/99 Home","pics":["/retro-ls/10.jpg"]},{"id":"68","name":"Argentina - Maradona 10 - Xanh dương - số trắng","pics":["/retro-ls/9.jpg"]},{"id":"69","name":"Bồ Đào Nha - C. Ronaldo 17 - Đỏ - số vàng","pics":["/retro-ls/8.jpg"]},{"id":"70","name":"Real Madrid - Ronaldo 7 - Xanh navy - sọc tím","pics":["/retro-ls/7.jpg"]},{"id":"71","name":"Real Madrid - Ronaldo 7 - Trắng vàng","pics":["/retro-ls/6.jpg"]},{"id":"72","name":"AC Milan - Maldini 3 - Trắng viền đỏ","pics":["/retro-ls/5.jpg"]},{"id":"73","name":"Barcelona - Ronaldinho 10 - Đỏ xanh - số vàng - ảnh mặt sau","pics":["/retro-ls/4.jpg"]},{"id":"74","name":"AC Milan - Ronaldinho 80 - Đỏ đen - patch theo ảnh","pics":["/retro-ls/3.jpg"]},{"id":"75","name":"Real Madrid - Ronaldo 7 - Đen - phối xanh ngọc","pics":["/retro-ls/2.jpg"]},{"id":"76","name":"Bồ Đào Nha - Ronaldo 7 - Trắng - số xanh","pics":["/retro-ls/1.jpg"]}];
const chart=[["S",50,70,160,170,50,60],["M",52,72,170,175,60,70],["L",54,74,175,180,70,80],["XL",56,76,180,185,75,85],["XXL",58,78,185,200,85,90]] as const;
export function RetroLS({vi,price,totalPrice,product}:{vi:boolean;price:string;totalPrice:(n:number)=>string;product?:{slug:string;sku?:string|null;name:string;nameEn?:string|null;image:string}}){
 const productName = product ? catalogName(product,vi?"vi":"en") : vi?"Áo bóng đá Retro dài tay in tên số":"Long sleeve retro football shirts";
 const [m,setM]=useState(models[0]), [qty,setQty]=useState<Record<string,number>>({}), [pic,setPic]=useState(0), [q,setQ]=useState("");
 const [hover,setHover]=useState<typeof m|null>(null), [pages,setPages]=useState<File[]>([]), [busy,setBusy]=useState(false), [error,setError]=useState("");
 const dialog=useRef<HTMLDialogElement>(null),zoom=useRef<HTMLDialogElement>(null);
 const [urls,setUrls]=useState<string[]>([]);
 useEffect(()=>{const links=pages.map(f=>URL.createObjectURL(f));setUrls(links);return ()=>links.forEach(u=>URL.revokeObjectURL(u))},[pages]);
 const preview=hover||m;
 const match=models.filter(x=>(x.id+" "+x.name).toLowerCase().includes(q.trim().toLowerCase()));
 const rows=models.flatMap(x=>chart.map(([z])=>({x,z,n:qty[x.id+"-"+z]||0}))).filter(r=>r.n);
 const count=rows.reduce((sum,r)=>sum+r.n,0);
 const message=[vi?"Mình muốn đặt áo Retro dài tay":"Retro shirt preorder",...rows.map(r=>"RET-LS-983049189293-"+r.x.id+"-"+r.z+" × "+r.n),totalPrice(count),location.href].join("\n");
 async function bill(){
 if(!count||busy)return;
 setBusy(true);setError("");
 try{
 const files:File[]=[];
 const stamp=new Date().toLocaleString(vi?"vi-VN":"en-GB",{timeZone:"Asia/Ho_Chi_Minh"});
 const cache=new Map<string,HTMLImageElement>();
 for(let start=0;start<rows.length;start+=14){
 const group=rows.slice(start,start+14);
 const canvas=document.createElement("canvas");
 canvas.width=1080;canvas.height=372+group.length*150;
 const ctx=canvas.getContext("2d")!;
 const line=(str:string,x:number,y:number,size:number,max:number,color="#142334",bold=true,right=false)=>{
 ctx.font=(bold?"700 ":"400 ")+size+"px Arial, sans-serif";ctx.fillStyle=color;ctx.textAlign=right?"right":"left";ctx.fillText(str,x,y,max)};
 ctx.fillStyle="#fff";ctx.fillRect(0,0,1080,canvas.height);
 ctx.fillStyle="#122236";ctx.fillRect(0,0,1080,145);
 line("ĐHL SPORTS",40,57,38,420,"white");line(vi?"PHIẾU ĐẶT ÁO RETRO":"RETRO PREORDER",1040,57,34,580,"white",true,true);
 line(stamp+"  ·  GMT+7",40,111,25,540,"#dbeafe",false);
 line((vi?"Trang ":"Page ")+(files.length+1)+"/"+Math.ceil(rows.length/14),1040,111,25,320,"white",false,true);
 for(const [i,{x,z,n}] of group.entries()){
 const y=145+i*150;
 ctx.fillStyle=i%2?"#f2f5f9":"#fff";ctx.fillRect(0,y,1080,150);
 let img=cache.get(x.id);
 if(!img){img=new Image();img.src=x.pics[0];try{await img.decode();cache.set(x.id,img)}catch{img=undefined}}
 if(img){const ratio=116/Math.max(img.naturalWidth,img.naturalHeight);ctx.drawImage(img,38+(116-img.naturalWidth*ratio)/2,y+17+(116-img.naturalHeight*ratio)/2,img.naturalWidth*ratio,img.naturalHeight*ratio)}
 line("#"+x.id+"  "+x.name,178,y+55,30,855);
 line("Size "+z+"   ·   "+n+" × "+price,178,y+109,30,555,"#435369",false);
 line(totalPrice(n),1040,y+109,33,300,"#b91c1c",true,true);
 }
 const y=canvas.height-227;
 ctx.fillStyle="#eaf0f6";ctx.fillRect(0,y,1080,227);
 line((vi?"Tổng đơn · ":"Order total · ")+count+(vi?" áo":" shirts"),40,y+62,35,520);
 line(totalPrice(count),1040,y+62,42,460,"#b91c1c",true,true);
 line(vi?"Chưa thanh toán · Chưa gồm phí ship · Chờ shop xác nhận":"Unpaid · Shipping excluded · Pending confirmation",40,y+126,28,1000,"#435369",false);
 line("dhlstores.com   ·   Zalo 0963 898 871",40,y+189,31,1000);
 const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(),"image/png"));
 files.push(new File([blob],"DHL-Retro-"+(files.length+1)+".png",{type:"image/png"}));
 }
 setPages(files);dialog.current?.showModal();
 }catch{setError(vi?"Không tạo được ảnh. Vui lòng thử lại.":"Unable to create image. Please retry.")}finally{setBusy(false)}
 }
 function change(key:string,delta:number){
   setQty(old=>({...old,[key]:Math.max(0,(old[key]||0)+delta)}));
 }
 return <main className="mx-auto max-w-7xl px-3 py-5">
 <div className="mb-3 flex items-center justify-between gap-2">
 <a href="/products?department=football" className="text-sm font-bold text-blue-700">← {vi?"Áo bóng đá":"Football shirts"} / Retro</a>
 <ProductShare slug={retroSlug} vi={vi} name={productName} image={product?.image}/>
 </div>
 <div className="mt-4 grid gap-5 md:grid-cols-[2fr_3fr]">
 <div className="min-w-0 self-start md:sticky md:top-24"><a href={m.pics[pic]} target="_blank" rel="noopener noreferrer"><img className="aspect-square max-h-[38vh] md:max-h-none w-full rounded-2xl bg-slate-50 object-contain" src={hover?hover.pics[0]:m.pics[pic]} alt={preview.name}/></a>
 {m.pics.length>1 && <div className="mt-2 flex gap-2">{m.pics.map((src,i)=><button key={src} onClick={()=>setPic(i)}><img className="size-14 rounded-lg object-cover" src={src} alt={"#"+m.id+" · "+(i+1)}/></button>)}</div>}</div>
 <section className="min-w-0 space-y-3">
 <h1 className="text-2xl font-black">{productName}</h1>
 {product && <ProductSku product={product} lang={vi?"vi":"en"} />}
 <strong className="block text-2xl text-red-700">{price}</strong>
 <p className="text-sm">{vi?"Hàng đặt trước · In tên số theo ảnh. Nhắn shop xác nhận mẫu, size và thời gian giao.":"Pre-order · Printed as shown. Contact us to confirm size and delivery."}</p>
 <input type="search" className="w-full rounded-xl border p-3" value={q} onChange={e=>setQ(e.target.value)} placeholder={vi?"Tìm trong 76 mẫu theo mã, đội, cầu thủ":"Search 76 designs by code, team or player"}/>
 <div className="flex max-h-56 flex-wrap gap-2 overflow-y-auto p-1 md:max-h-80">
 {match.map(x=>{
 const selected=m.id===x.id;
 const n=rows.filter(r=>r.x.id===x.id).reduce((a,r)=>a+r.n,0);
 return <button key={x.id} aria-pressed={selected} onPointerEnter={e=>{if(e.pointerType==="mouse")setHover(x)}} onPointerLeave={()=>setHover(null)} onPointerCancel={()=>setHover(null)} onFocus={e=>{if(e.currentTarget.matches(":focus-visible"))setHover(x)}} onBlur={()=>setHover(null)} onClick={()=>{setM(x);setPic(0);setHover(null);if(window.matchMedia("(max-width:767px)").matches)zoom.current?.showModal()}} className={"flex w-full min-w-0 items-center gap-2 rounded-md border pr-2 text-left text-[13px] leading-tight sm:w-auto sm:max-w-[22rem] "+(selected?"border-red-600 bg-red-50 ring-1 ring-red-600":"border-slate-200 hover:border-slate-500")}>
 <img loading="lazy" className="size-11 shrink-0 rounded-l-md object-contain" src={x.pics[0]} alt=""/>
 <span><span className="text-slate-500">#{x.id}</span> {x.name}</span>{n>0&&<b className="ml-auto text-red-700">×{n}</b>}</button>})}
 {!match.length&&<p>{vi?"Không tìm thấy mẫu":"No matches"}</p>}</div>
 <div className="flex items-center gap-2"><img className="size-12 rounded-md object-contain md:hidden" src={m.pics[0]} alt=""/><h2 className="text-sm font-bold">#{m.id} · {m.name}</h2></div>
 <div className="text-xs text-slate-600">{vi?"Kích cỡ · Nhấn + để chọn số lượng":"Size · Tap + to select quantity"}</div>
 <div className="divide-y border-y">{chart.map(([z])=>{
 const key=m.id+"-"+z,n=qty[key]||0;
 return <div key={z} className={"flex items-center justify-between gap-1 py-1 text-sm "+(n?"bg-red-50":"")}>
 <b className="w-8">{z}</b><span className="font-semibold">{price}</span>
 <span className="text-xs text-slate-500 max-[360px]:hidden">{vi?"Đặt trước":"Pre-order"}</span>
 <div className="flex items-center"><button aria-label={(vi?"Giảm ":"Decrease ")+z} disabled={!n} onClick={()=>change(key,-1)} className="size-10 rounded-md bg-slate-100 text-lg disabled:opacity-40">−</button>
 <output className="min-w-8 text-center tabular-nums">{n}</output>
 <button aria-label={(vi?"Tăng ":"Increase ")+z} onClick={()=>change(key,1)} className="size-10 rounded-md bg-slate-100 text-lg hover:bg-slate-200">+</button></div></div>})}</div>
 {count>0&&<div className="flex flex-wrap gap-2">{rows.map(({x,z,n})=><button key={x.id+z} onClick={()=>{setM(x);setPic(0);setQ("")}} className="rounded-md border px-2 py-2 text-xs">#{x.id} · {z} × {n}</button>)}</div>}
 <div className="rounded-xl border bg-white p-3 shadow-sm">
 <div className="flex items-center justify-between gap-2 font-bold" aria-live="polite"><span>{count} {vi?"áo":"shirts"}</span><span className="text-red-700">{count?totalPrice(count):vi?"0 ₫":"$0.00"}</span></div>
 <button disabled={!count||busy} onClick={bill} className="mt-3 min-h-12 w-full rounded-lg bg-slate-900 font-bold text-white disabled:opacity-50">{busy?(vi?"Đang tạo ảnh…":"Creating…"):(vi?"Tạo ảnh bill":"Create order image")}</button>
 {error&&<p role="alert">{error}</p>}
 <dialog ref={zoom} className="m-auto w-[92vw] max-w-lg rounded-xl p-3 backdrop:bg-black/60">
 <img className="w-full max-h-[66dvh] object-contain" src={m.pics[pic]} alt={m.name}/><p className="py-2 font-bold">#{m.id} · {m.name}</p>
 <button className="w-full rounded-lg bg-slate-900 py-3 text-white" onClick={()=>zoom.current?.close()}>{vi?"Đóng · Chọn size":"Close · Select size"}</button></dialog>
 <dialog ref={dialog} onClose={()=>setPages([])} className="m-auto max-h-[90dvh] w-[94vw] max-w-xl overflow-auto rounded-xl bg-white px-3 pb-4 backdrop:bg-black/60">
 <div className="sticky top-0 flex items-center justify-between bg-white py-2"><b>{vi?"Ảnh bill đặt trước":"Preorder image"}</b><button className="rounded-lg bg-slate-100 px-4 py-2" onClick={()=>dialog.current?.close()}>{vi?"Đóng":"Close"}</button></div>
 <p className="mb-3 text-sm">{vi?"Tải ảnh và gửi cho shop qua Zalo hoặc WhatsApp để xác nhận đơn.":"Send the saved image to the shop to confirm."}</p>
 {pages.length>0&&navigator.canShare?.({files:pages})&&<button className="mb-3 w-full rounded-lg bg-blue-700 py-3 font-bold text-white" onClick={()=>navigator.share({files:pages}).catch(()=>{})}>{vi?"Chia sẻ ảnh bill":"Share images"}</button>}
 {urls.map((u,i)=><div key={u}><img className="w-full border" src={u} alt={"Bill "+(i+1)}/><a className="my-3 block rounded-lg bg-slate-900 py-3 text-center font-bold text-white" href={u} download={pages[i]?.name}>{vi?"Tải ảnh bill":"Download PNG"} {urls.length>1?i+1:""}</a></div>)}
 </dialog>
 <p className="my-2 text-sm">{vi?"Đặt qua Zalo hoặc WhatsApp":"Order via Zalo or WhatsApp"}</p>
 <ShopContacts message={count?message:(vi?"Mình muốn hỏi về mẫu ":"Question about ")+m.id+" "+m.name+" "+location.href}/>
 </div>
 <details><summary className="cursor-pointer py-2 font-bold">{vi?"Bảng size tham khảo":"Size guide"}</summary>
 <table className="w-full text-center text-sm"><thead><tr>{["Size",vi?"Ngang (cm)":"Width (cm)",vi?"Dài (cm)":"Length (cm)","cm","kg"].map(t=><th key={t}>{t}</th>)}</tr></thead><tbody>{chart.map(([z,w,l,h,H,k,K])=><tr key={z} className={qty[m.id+"-"+z]?"bg-blue-50":""}><td>{z}</td><td>{w}</td><td>{l}</td><td>{h}–{H}</td><td>{k}–{K}</td></tr>)}</tbody></table></details>
 </section></div></main>
}