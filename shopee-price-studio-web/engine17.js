function fees17(p,c){return c.piship+c.infra+Math.round((p+c.shipping)*c.transaction)+[c.rate,c.voucher,c.nttd,c.vat,c.pit,c.ads].reduce((s,r)=>s+Math.round(p*r),0)}
function assess17(row,c,opts){
 const {cost,qty,price,rate}=row,{roi,floor,maxFee,maxFixed,step}=opts;
 const missing=[];
 if(!Number.isFinite(cost)||cost<=0)missing.push('Thiếu vốn');
 if(!Number.isSafeInteger(qty)||qty<1||qty>1000000)missing.push('SL không hợp lệ');
 if(!Number.isFinite(price)||price<=0||!Number.isSafeInteger(price))missing.push('Thiếu giá Shopee');
 if(!Number.isFinite(rate)||rate<0||rate>=1)missing.push('Chưa xác nhận phí ngành');
 if(missing.length)return {status:'missing',warnings:missing};
 let cc={...c,rate},keys=['rate','voucher','transaction','nttd','vat','pit','ads'],pct=keys.reduce((s,k)=>s+cc[k],0);
 if([...keys,'piship','infra','extra','shipping'].some(k=>!Number.isFinite(cc[k])||cc[k]<0)||pct>=1)return {status:'missing',warnings:['Cấu hình phí không hợp lệ']};
 if(![roi,floor,maxFee,maxFixed].every(x=>Number.isFinite(x)&&x>=0)||maxFee>1||maxFixed>1||![9000,1000,500,100,1].includes(step))return {status:'missing',warnings:['Ngưỡng kiểm tra không hợp lệ']};
 const v=cost*qty,fee=fees17(price,cc),net=price-fee,profit=net-v-cc.extra,goal=Math.max(v*roi,floor),feeShare=fee/price,fixedShare=(cc.piship+cc.infra)/price;
 if(!Number.isFinite(v)||v>1e12)return {status:'missing',warnings:['Vốn vượt giới hạn']};
 const tick=step===9000?10000:step,offset=step===9000?9000:0,up=x=>Math.ceil((x-offset)/tick)*tick+offset;
 const ideal=(v+goal+cc.extra+cc.piship+cc.infra+cc.shipping*cc.transaction)/(1-pct);
 let min=null;
 if(Number.isFinite(ideal)&&ideal<=1e12){let lo=Math.max(tick===10000&&offset===9000?9000:tick,up(Math.max(0,ideal-8/(1-pct)))),hi=up(ideal+8/(1-pct));for(let z=lo,i=0;z<=hi&&i<50000;z+=tick,i++){if(z-fees17(z,cc)-v-cc.extra>=goal){min=z;break}}}
 const warnings=[];
 if(profit<0)warnings.push('Bán lỗ');else if(profit<goal)warnings.push('Lãi dưới mục tiêu');
 if(feeShare>maxFee+1e-12)warnings.push('Tổng phí cao');
 if(fixedShare>maxFixed+1e-12)warnings.push('Phí cố định cao');
 return {status:profit<0?'loss':warnings.length?'warn':'ok',warnings,fee,net,profit,goal,v,feeShare,fixedShare,roi:profit/v,margin:profit/price,min};
}
function compare17(a,c,opts){
 const {cost,baseQty,basePrice,rate,budget,discount}=a;
 if(!Number.isFinite(cost)||cost<=0||!Number.isSafeInteger(baseQty)||baseQty<1||!Number.isSafeInteger(basePrice)||basePrice<1||!Number.isFinite(rate)||rate<0||rate>=1||!Number.isFinite(budget)||budget<=0||!Number.isFinite(discount)||discount<0||discount>=1)throw Error('Nhập vốn, số lượng gốc, giá Shopee, phí ngành, ngân sách và mức giảm hợp lệ.');
 const t=opts.step===9000?10000:opts.step,o=opts.step===9000?9000:0,round=(x,d)=>Math[d]((x-o)/t)*t+o,unit=basePrice/baseQty;
 const rows=[];
 for(const q of [1,2,5,10,20,50]){
   let seed=assess17({cost,qty:q,price:basePrice,rate},c,opts);
   if(seed.status==='missing')throw Error(seed.warnings.join(' · '));
   let p=null,reason='',min=seed.min;
   if(q===baseQty){p=basePrice;reason='Giá gốc (không làm tròn lại)'}
   else if(min===null)reason='Không tìm được giá sàn khả thi';
   else if(q<baseQty){
     const lower=Math.max(min,round(unit*q,'ceil'),round(1,'ceil'));
     const cap=round(Math.min(budget,basePrice-1),'floor');
     if(lower<=cap)p=lower;else reason='Không thể thấp hơn tổng giá gốc mà vẫn đạt lãi';
   }else{
     const cap=round(Math.min(budget,Math.ceil(unit*q)-1),'floor');
     const lower=Math.max(min,round(basePrice+1,'ceil'));
     const desired=round(unit*q*(1-discount),'floor');
     if(lower<=cap){p=Math.max(lower,Math.min(cap,desired));const cc={...c,rate};while(p<=cap&&p-fees17(p,cc)-cost*q-cc.extra<seed.goal)p+=t;if(p>cap){p=null;reason='Không đạt lãi tại giá tròn'}}else reason='Không thể giảm đơn giá mà vẫn đạt lãi';
   }
   if(p===null){rows.push({qty:q,price:null,min,reason,recommended:false});continue}
   const r=assess17({cost,qty:q,price:p,rate},c,opts),saving=1-p/q/unit;
   const eligible=r.status==='ok'&&p<=budget&&(q<=baseQty||saving+1e-10>=discount);
   if(p>budget)reason+=(reason?' · ':'')+'Vượt ngân sách';
   if(q>baseQty&&saving+1e-10<discount)reason+=(reason?' · ':'')+'Chưa đạt mức giảm mục tiêu';
   rows.push({qty:q,price:p,...r,saving,profitUnit:r.profit/q,eligible,reason,recommended:false});
 }
 const feasible=rows.filter(x=>x.eligible),scale=Math.max(1,...feasible.map(x=>x.profitUnit));
 feasible.forEach(x=>x.score=.45*x.profitUnit/scale+.35*Math.max(0,x.saving)+.20*(1-x.fixedShare));
 feasible.sort((a,b)=>b.score-a.score||a.price-b.price||a.qty-b.qty).slice(0,3).forEach((x,i)=>{x.recommended=true;x.rank=i+1});
 return rows;
}