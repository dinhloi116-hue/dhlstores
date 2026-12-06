function landed191(a){
 const {currency,unitPrice,quantity,fx,weight,freightRate,cnLocal,vnLocal}=a;
 if(!['CNY','VND'].includes(currency)||!Number.isFinite(unitPrice)||unitPrice<=0||!Number.isSafeInteger(quantity)||quantity<1||quantity>1000000||!Number.isFinite(vnLocal)||vnLocal<0) return {error:'Nhập giá mua, số lượng nhập và chi phí Việt Nam hợp lệ.'};
 if(currency==='CNY'&&(![fx,weight,freightRate,cnLocal].every(x=>Number.isFinite(x)&&x>=0)||fx<=0))return{error:'Nhập tỷ giá, khối lượng cả lô và chi phí Trung Quốc hợp lệ.'};
 const goods=unitPrice*(a.basis==='lot'?1:quantity)*(currency==='CNY'?fx:1),cn=currency==='CNY'?cnLocal*fx:0,freight=currency==='CNY'?weight*freightRate:0,total=goods+cn+freight+vnLocal;
 if(!Number.isFinite(total)||total>1e12||total<=0)return{error:'Tổng vốn vượt giới hạn hoặc không hợp lệ.'};
 const exact=total/quantity,rounded=Math.ceil(exact-1e-10);
 return {goods,cn,freight,vn:vnLocal,total,quantity,exact,rounded,goodsUnit:goods/quantity,cnUnit:cn/quantity,freightUnit:freight/quantity,vnUnit:vnLocal/quantity}
}
