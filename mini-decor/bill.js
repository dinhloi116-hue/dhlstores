// Mini Decor: shared, client-only order image. No customer data is uploaded.
export function totals(items,domestic=true){const count=items.reduce((s,p)=>s+p.qty,0),subtotal=items.reduce((s,p)=>s+p.qty*p.price,0),discount=domestic&&count>=3?Math.round(subtotal*.1):0,shipping=domestic?(count&&subtotal<=50000?20000:0):null;return {count,subtotal,discount,shipping,total:shipping===null?null:subtotal-discount+shipping};}
const fmt=(n,en)=>n.toLocaleString(en?'en-US':'vi-VN')+(en?' VND':'đ');
function wrapped(ctx,text,max){let lines=[],line='';for(const word of String(text||'').split(/\s+/)){let next=line?line+' '+word:word;if(ctx.measureText(next).width>max&&line){lines.push(line);line=word}else line=next}if(line)lines.push(line);return lines}
const pictures=new Map();
function picture(src){
 if(!src)return Promise.resolve(null);
 if(pictures.has(src))return pictures.get(src);
 const pending=new Promise(resolve=>{
  const image=new Image();
  const finish=result=>{clearTimeout(timer);image.onload=image.onerror=null;resolve(result)};
  const timer=setTimeout(()=>finish(null),2200);
  image.onload=()=>finish(image);
  image.onerror=()=>finish(null);
  image.src=src;
 });
 pictures.set(src,pending);
 pending.then(image=>{if(!image)pictures.delete(src)});
 if(pictures.size>32)pictures.delete(pictures.keys().next().value);
 return pending;
}
export function prepareBillPictures(items){return Promise.all(items.map(p=>picture(p.image)));}
export async function renderBill(items,{en=false,id='',name='',phone='',address='',domestic=!en,quote=null}={}){
 if(!items.length||items.length>100||items.some(p=>!Number.isSafeInteger(p.qty)||p.qty<1||!Number.isSafeInteger(p.price)||p.price<=0))throw Error('Invalid order');
 const t=quote||totals(items,domestic),fmt=quote?quote.format:(n=>n.toLocaleString(en?'en-US':'vi-VN')+(en?' VND':'đ')),c=document.createElement('canvas'),ctx=c.getContext('2d'),tr=(v,e)=>en?e:v;const W=720;
 ctx.font='26px system-ui';const info=[name&&tr('Khách: ','Customer: ')+name,phone&&tr('SĐT: ','Phone: ')+phone,address&&tr('Địa chỉ: ','Address: ')+address].filter(Boolean).flatMap(x=>wrapped(ctx,x,W-64));
 ctx.font='bold 28px system-ui';const lines=items.map(p=>wrapped(ctx,p.name,518));
 const heights=lines.map(l=>Math.max(152,94+l.length*34));c.width=W;c.height=Math.max(960,172+info.length*33+heights.reduce((a,b)=>a+b,0)+338);
 ctx.fillStyle='#fcf8f0';ctx.fillRect(0,0,W,c.height);ctx.fillStyle='#303c2e';ctx.fillRect(0,0,W,100);ctx.fillStyle='#fff';ctx.font='bold 42px system-ui';ctx.fillText('MINI DECOR',32,48);ctx.font='22px system-ui';ctx.fillText(tr('PHIẾU ĐẶT HÀNG • CHỜ XÁC NHẬN','ORDER REQUEST • PENDING CONFIRMATION'),32,80);
 ctx.fillStyle='#303c2e';ctx.font='22px system-ui';ctx.fillText(tr('Mã đơn: ','Order: ')+(id||tr('Bản tạm tính','Estimate')),32,134);ctx.fillText(new Date().toLocaleString(en?'en-GB':'vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}),32,162);
 let y=info.length?202:184;ctx.font='24px system-ui';for(const l of info){ctx.fillText(l,32,y,656);y+=33}
 const photos=await prepareBillPictures(items);
 for(let i=0;i<items.length;i++){const p=items[i],h=heights[i],im=photos[i];ctx.fillStyle=i%2?'#f0ede4':'#fffdf8';ctx.fillRect(20,y,W-40,h-8);ctx.fillStyle='#e9e6dc';ctx.fillRect(32,y+12,120,120);if(im){const k=Math.min(120/im.width,120/im.height);ctx.drawImage(im,32+(120-im.width*k)/2,y+12+(120-im.height*k)/2,im.width*k,im.height*k)}
 ctx.fillStyle='#303c2e';ctx.font='bold 28px system-ui';let yy=y+36;for(const l of lines[i]){ctx.fillText(l,168,yy,520);yy+=34}ctx.font='22px system-ui';ctx.fillText(p.id+'  •  '+tr('SL: ','Qty: ')+p.qty+'  ×  '+fmt(p.price,en),168,yy+6);ctx.font='bold 25px system-ui';ctx.fillText(tr('Thành tiền: ','Amount: ')+fmt(p.price*p.qty,en),168,yy+40);y+=h}
 y+=Math.max(12,c.height-y-310);ctx.font='28px system-ui';ctx.fillStyle='#303c2e';
 const row=(label,value)=>{ctx.textAlign='left';ctx.fillText(label,32,y,404);ctx.textAlign='right';ctx.fillText(value,688,y);ctx.textAlign='left';y+=40};
 row(tr('Tiền hàng','Merchandise'),fmt(t.subtotal,en));row(t.label||tr('Giảm giá','Discount'),domestic?(t.discount?'−':'')+fmt(t.discount,en):'—');row(tr('Phí ship SPX','Shipping'),domestic?(t.shipping?fmt(t.shipping,en):tr('Miễn phí','Free')):'To be quoted');ctx.fillStyle='#303c2e';ctx.fillRect(20,y-14,680,72);ctx.fillStyle='white';ctx.font='bold 30px system-ui';ctx.textAlign='left';ctx.fillText(tr('TỔNG THANH TOÁN',quote?'EST. SUBTOTAL':'TOTAL PAYMENT'),32,y+31);ctx.textAlign='right';ctx.fillText(t.total===null?'Pending quote':fmt(t.total,en),688,y+31);ctx.textAlign='left';y+=91;
 ctx.fillStyle='#303c2e';ctx.font='21px system-ui';ctx.fillText('Zalo / WhatsApp: +84 963 898 871',32,y);ctx.fillText(tr('Đơn chưa xác nhận. Ảnh mang tính minh họa.','Order not confirmed. Images are illustrative.'),32,y+31);
 return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('Image export unavailable')),'image/png'));
}
export async function saveBill(items,opts={},share=false){const blob=await renderBill(items,opts),filename='Mini-Decor-Bill-'+(opts.id||Date.now())+'.png',file=new File([blob],filename,{type:'image/png'});if(share&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:'Mini Decor'});return 'shared'}catch(e){if(e.name==='AbortError')return 'cancelled'}}const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);return 'downloaded'}
