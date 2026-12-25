// Quantities are always per SKU, never per collection. USD estimates use cents.
export function limit(stock) {
  if (stock?.status === 'out_of_stock') return 0;
  const n=stock?.availableUpTo5;
  if(stock?.status==='in_stock'&&!stock.preorder&&Number.isInteger(n)&&n>=0&&n<5)return n;
  return 1000;
}
export function quote(items, coupon=null, international=false, now=Date.now()) {
  const count=items.reduce((sum,p)=>sum+p.qty,0);
  const subtotal=items.reduce((sum,p)=>sum+p.qty*p.price,0);
  const regular=count>=3&&!international?10:0;
  const offered=!international&&coupon?.valid&&(!coupon.expiresAt||now<coupon.expiresAt)?coupon.percent:0;
  const rate=Math.max(regular,offered);
  const discount=Math.round(subtotal*rate/100);
  const shipping=international?null:count&&subtotal<=50000?20000:0;
  return {count,subtotal,shipping,rate,discount,total:subtotal-discount+(shipping||0),code:offered>regular?coupon.code:''};
}
export function selection(products, quantities, excluded, unit) {
  return products.filter(p=>quantities[p.id]>0&&!excluded.has(p.id)).map(p=>({...p,qty:quantities[p.id],price:unit(p)}));
}
export function validLines(items, max) {
  return items.length>0 && items.every(p=>Number.isSafeInteger(p.qty)&&p.qty>0&&p.qty<=max(p.id));
}
export function orderData(items,id,time) {
  return {id,date:new Date(time+7*3600000).toISOString().slice(0,10),
    items:items.map(p=>({sku:p.id,qty:p.qty,price:p.price,shippingVersion:2}))};
}
