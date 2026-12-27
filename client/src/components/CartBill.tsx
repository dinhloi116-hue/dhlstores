import { useEffect, useState } from "react";
import { ShopContacts } from "./ShopContacts";
import { Dialog,DialogContent,DialogTitle } from "@/components/ui/dialog";
import { getPublicImageUrl } from "@/lib/image";
import { toast } from "sonner";

type Line = {name:string; option:string; image:string; price:number; qty:number};
type Summary = {vi:boolean;vnd?:boolean;lines:Line[];discount:number;delivery:number;physical:boolean};
export const amount=(value:number,vi:boolean)=>new Intl.NumberFormat(vi?"vi-VN":"en-US",{style:"currency",currency:vi?"VND":"USD"}).format(value);
export function summary({lines,discount,delivery}:Summary) {
  return Math.max(0,lines.reduce((sum,line)=>sum+line.qty*line.price,0)-discount)+delivery;
}
async function renderBill(data:Summary) {
  const {lines,vi,discount,delivery,physical}=data;
  const money=(v:number)=>amount(v,data.vnd??vi);
  const canvas=document.createElement("canvas");
  const scale=Math.min(1,7900/(510+lines.length*124));
  canvas.width=Math.floor(1000*scale);
  canvas.height=Math.ceil((510+lines.length*124)*scale);
  const ctx=canvas.getContext("2d")!;
  ctx.scale(scale,scale);
  const text=(s:string,x:number,y:number,size:number,width:number,col="#102139",right=false)=>{
    ctx.fillStyle=col;
    ctx.textAlign=right?"right":"left";
    ctx.font="bold "+size+"px Arial, sans-serif";
    ctx.fillText(s,x,y,width);
  };
  ctx.fillStyle="white";ctx.fillRect(0,0,1000,canvas.height/scale);
  ctx.fillStyle="#081631";ctx.fillRect(0,0,1000,146);
  text("ĐHL SPORTS",40,64,45,400,"#ffffff");
  text(vi?"ĐƠN TẠM TÍNH":"ORDER ESTIMATE",960,62,31,480,"#7dd3fc",true);
  text("dhlstores.com    /    Zalo + WhatsApp    +84 963 898 871",40,112,26,920,"#ffffff");
  text(new Date().toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh"})+"   GMT+7",40,192,24,920);
  await Promise.all(lines.map(async (line,i)=>{
    const y=218+124*i;
    ctx.fillStyle=i%2?"#ffffff":"#f1f5f9";ctx.fillRect(22,y,956,124);
    text(line.name.slice(0,52),150,y+38,26,570);
    text(line.option.slice(0,65),150,y+72,22,570,"#475569");
    text(line.qty+" × "+money(line.price),150,y+104,23,570,"#475569");
    text(money(line.qty*line.price),958,y+73,28,220,"#102139",true);
    try{
      const img=new Image();
      const url=new URL(getPublicImageUrl(line.image),location.href);
      if(url.hostname===location.hostname||url.hostname==="dhlstores.com") img.src=url.pathname;
      else {img.crossOrigin="anonymous";img.src=url.href}
      await Promise.race([img.decode(),new Promise((_,reject)=>setTimeout(reject,3500))]);
      const ratio=Math.min(104/img.width,104/img.height);
      ctx.drawImage(img,86-img.width*ratio/2,y+62-img.height*ratio/2,img.width*ratio,img.height*ratio);
    }catch{text(String(i+1),60,y+71,28,72)}
  }));
  const y=canvas.height/scale-235;
  text(vi?"Giảm tự động":"Automatic savings",40,y,26,560);
  text("− "+money(discount),960,y,26,380,"#102139",true);
  if(physical){
    text(vi?"Giao nội địa":"Vietnam delivery",40,y+44,26,540);
    text(money(delivery),960,y+44,26,380,"#102139",true);
  }
  text(vi?"Tạm tính":"Estimated total",40,y+110,36,470);
  text(money(summary(data)),960,y+110,42,465,"#1646b3",true);
  text(vi?"Chưa thanh toán · Chưa áp mã giảm giá":"Unpaid · Before coupon codes",40,y+168,25,915);
  if(physical)text(vi?"Giao quốc tế cần báo phí riêng":"International shipping quoted separately",40,y+210,23,915);
  return new Promise<File>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(new File([blob],"DHL-"+Date.now()+".png",{type:"image/png"})):reject(),"image/png"));
}
export default function CartBill(data:Summary) {
  const {vi,lines,physical}=data;
  const [bill,setBill]=useState<{file:File;url:string}>();
  const [busy,setBusy]=useState(false);
  const [country,setCountry]=useState("");
  useEffect(()=>()=>{if(bill)URL.revokeObjectURL(bill.url)},[bill]);
  const message=[vi?"Tôi muốn đặt hàng":"I would like to order", ...lines.map(l=>l.name+" "+l.option+" × "+l.qty),country.trim()?(vi?"Báo phí tới ":"Please quote delivery to ")+country:amount(summary(data),data.vnd??vi)].join("\n");
  return <>
    <button disabled={busy||!lines.length} className="min-h-12 w-full rounded-xl border border-slate-300 bg-white font-bold text-slate-900 disabled:opacity-50" type="button" onClick={async()=>{
      setBusy(true);
      try{const file=await renderBill(data);setBill({file,url:URL.createObjectURL(file)})}
      catch{toast.error(vi?"Không tạo được ảnh, hãy thử lại":"Could not create image. Please retry.")}
      finally{setBusy(false)}
    }}>{busy?"…":vi?"Xem bill · Tải PNG":"View bill · Save PNG"}</button>
    {physical && <details open={!vi} className="rounded-xl bg-slate-50 p-3 text-sm">
      <summary className="cursor-pointer font-bold">{vi?"Giao hàng quốc tế":"International delivery"}</summary>
      <p className="my-2">{vi?"Nhập nước nhận hàng rồi nhắn shop để báo phí trước khi thanh toán.":"Enter your destination and request a shipping quote before paying. The checkout rate covers Vietnam only."}</p>
      <input className="mb-2 w-full rounded-lg border bg-white p-3 text-base" maxLength={80} value={country} onChange={e=>setCountry(e.target.value)} placeholder={vi?"Quốc gia nhận hàng":"Destination country"}/>
      <ShopContacts message={message}/>
    </details>}
    <Dialog open={!!bill} onOpenChange={o=>{if(!o)setBill(undefined)}}>
      <DialogContent className="max-h-[94dvh] overflow-y-auto bg-white p-4 text-slate-950">
        <DialogTitle>{vi?"Kiểm tra đơn":"Review order"}</DialogTitle>
        {bill && <>
          <div className="max-h-[50dvh] overflow-auto"><img src={bill.url} alt="DHL PNG" className="w-full"/></div>
          <div className="flex gap-2 text-center text-sm font-bold">
            <a className="flex-1 rounded-xl bg-slate-950 p-3 text-white" href={bill.url} download={bill.file.name}>{vi?"Tải PNG":"Save PNG"}</a>
            <button type="button" className="flex-1 rounded-xl border p-3" onClick={async()=>{
              try{
                if(navigator.share && navigator.canShare?.({files:[bill.file]}))await navigator.share({files:[bill.file]});
                else {await navigator.clipboard.write([new ClipboardItem({"image/png":bill.file})]);toast.success(vi?"Đã sao chép ảnh":"Image copied")}
              }catch(e){if((e as Error).name!=="AbortError")toast.info(vi?"Tải PNG và đính kèm trong tin nhắn":"Save the PNG and attach it in chat")}
            }}>{navigator.canShare?.({files:[bill.file]})?(vi?"Chia sẻ ảnh":"Share image"):(vi?"Sao chép ảnh":"Copy image")}</button>
          </div>
          <p className="text-sm">{vi?"Gửi ảnh qua ứng dụng hoặc mở chat để gửi danh sách.":"Share the image through your app or open chat to send the list."}</p>
          <ShopContacts message={message} showNumber/>
        </>}
      </DialogContent>
    </Dialog>
  </>;
}
