function rank16(a,c){
 const {cost,baseQty,basePrice,roi,floor,budget,quantities,minDiscount,maxFixed,profile,step}=a;
 if(![cost,basePrice,roi,floor,budget,minDiscount,maxFixed].every(x=>Number.isFinite(x)&&x>=0)||cost<=0||!Number.isSafeInteger(baseQty)||baseQty<1||!Number.isSafeInteger(basePrice)||basePrice<1||budget<=0||minDiscount>=1||maxFixed>1||![9000,1000,500,100,1].includes(step)||!Array.isArray(quantities)||!['balanced','profit','value'].includes(profile))throw Error('Nhập vốn, giá gốc, ngành, ngân sách và mốc hợp lệ.');
 const rates=['rate','voucher','transaction','nttd','vat','pit','ads'], fixed=c.piship+c.infra, pct=rates.reduce((s,k)=>s+c[k],0);
 if([...rates,'piship','infra','extra','shipping'].some(k=>!Number.isFinite(c[k])||c[k]<0)||pct>=1)throw Error('Cấu hình phí không hợp lệ.');
 const calc=(p,v)=>{let fees=fixed+Math.round((p+c.shipping)*c.transaction)+['rate','voucher','nttd','vat','pit','ads'].reduce((s,k)=>s+Math.round(p*c[k]),0);return {fees,profit:p-v-c.extra-fees}};
 const t=step===9000?10000:step,o=step===9000?9000:0,round=(x,d)=>Math[d]((x-o)/t)*t+o;
 const qs=[...new Set(quantities)].filter(q=>Number.isSafeInteger(q)&&q>baseQty&&q<=1000000).sort((a,b)=>a-b).slice(0,100);
 const candidates=[];let base=calc(basePrice,cost*baseQty);
 for(let q of qs){
   const v=cost*q,goal=Math.max(v*roi,floor),baseUnit=basePrice/baseQty;
   const cap=round(Math.min(budget,Math.ceil(baseUnit*q)-1,Math.floor(baseUnit*q*(1-minDiscount))), 'floor');
   const ideal=(v+goal+c.extra+fixed+c.shipping*c.transaction)/(1-pct);
   if(!Number.isFinite(ideal)||ideal>1e12)continue;
   const start=Math.max(round(basePrice+1,'ceil'),round(Math.max(0,ideal-8/(1-pct)),'ceil'),round(1,'ceil'),maxFixed===0?(fixed===0?0:Infinity):round(fixed/maxFixed,'ceil'));
   if(start>cap)continue;
   let first=null;for(let i=0;i<50000&&start+i*t<=cap;i++){let p=start+i*t;if(calc(p,v).profit>=goal){first=p;break}}
   if(first===null)continue;
   const choices=[first,cap,...[.25,.5,.75].map(f=>round(first+(cap-first)*f,'floor'))];
   for(let p of new Set(choices)){let r=calc(p,v),reduction=1-p/q/baseUnit,share=fixed/p;if(p<=basePrice||p>budget||p>cap||r.profit+1e-8<goal||reduction<=0||reduction+1e-10<minDiscount||share>maxFixed+1e-10)continue;candidates.push({qty:q,price:p,cost:v,profit:r.profit,fees:r.fees,reduction,fixedShare:share,profitUnit:r.profit/q,roi:r.profit/v,margin:r.profit/p})}
 }
 const weights={balanced:[.45,.35,.20],profit:[.65,.20,.15],value:[.25,.55,.20]}[profile],scale=Math.max(1,...candidates.map(x=>x.profitUnit));
 for(let x of candidates)x.score=weights[0]*x.profitUnit/scale+weights[1]*x.reduction+weights[2]*(1-x.fixedShare);
 candidates.sort((a,b)=>b.score-a.score||b.profitUnit-a.profitUnit||a.price-b.price||a.qty-b.qty);
 const seen=new Set;return {base,rows:candidates.filter(x=>!seen.has(x.qty)&&(seen.add(x.qty),true)).slice(0,12),tested:candidates.length};
}
