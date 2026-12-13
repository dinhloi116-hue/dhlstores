/* Bill Studio V2.1.6: persistent row pricing formulas */
(function(root){
'use strict';
const MAX=999999999999,valid=v=>Number.isSafeInteger(v)&&v>=0&&v<=MAX;
const modes=['down1000','none','100','1000','5000','9000'];
function factor(raw){let s=String(raw??'').trim().replace(',','.');if(!/^\d{1,4}(?:\.\d{1,4})?$/.test(s))throw Error('Hệ số từ 1 đến 9999,9999, tối đa 4 chữ số lẻ');let [a,b='']=s.split('.'),den=10n**BigInt(b.length),n=BigInt(a)*den+BigInt(b||0);if(n<den)throw Error('Hệ số phải từ 1 trở lên');return {n,den,value:String(Number(s))}}
function calculate(cost,raw,round){let f=factor(raw);if(!modes.includes(round))throw Error('Cách làm tròn không hợp lệ');if(!valid(cost))return null;let n=BigInt(cost)*f.n,d=f.den,p;
 if(round==='down1000'){p=n/(d*1000n)*1000n;if(p<BigInt(cost))throw Error('Làm tròn xuống thấp hơn vốn; chọn cách làm tròn khác')}else if(round==='5000'||round==='9000'){let end=BigInt(round),step=10000n;let target=(n+d-1n)/d;p=target<=end?end:((target-end+step-1n)/step)*step+end}
 else{let step=round==='none'?1n:BigInt(round);p=(n+d*step-1n)/(d*step)*step}
 if(p>BigInt(MAX))throw Error('Giá vượt giới hạn');return Number(p)}
function clear(r){delete r.priceFactor;delete r.priceRound;delete r.priceFormulaLast;return r}
function metadata(r){try{if(!r.priceFactor||!modes.includes(r.priceRound)||!valid(r.priceFormulaLast)||r.price!==r.priceFormulaLast||r.comboId)return {};return {priceFactor:factor(r.priceFactor).value,priceRound:r.priceRound,priceFormulaLast:r.priceFormulaLast}}catch{return {}}}
function attach(r,raw,round){let f=factor(raw),p=calculate(r.cost,f.value,round);if(r.comboId)throw Error('Combo dùng giá đã phân bổ; hãy bỏ nhóm trước khi đặt công thức');if(p===null)throw Error('Nhập giá vốn trước');return {...r,price:p,priceFactor:f.value,priceRound:round,priceFormulaLast:p}}
function recalc(r,confirmed=false){if(confirmed||!r.priceFactor)return {changed:false,warning:''};if(!metadata(r).priceFactor){clear(r);return {changed:true,warning:''}}try{let p=calculate(r.cost,r.priceFactor,r.priceRound);if(p===null)return {changed:false,warning:'Thiếu giá vốn — giữ giá gần nhất'};if(p===r.price)return {changed:false,warning:''};r.price=p;r.priceFormulaLast=p;return {changed:true,warning:''}}catch(e){return {changed:false,warning:e.message}}}
function unresolved(rows){return rows.filter(r=>r.qty>0&&metadata(r).priceFactor&&(()=>{try{return calculate(r.cost,r.priceFactor,r.priceRound)!==r.price}catch{return true}})())}
const api={factor,calculate,clear,metadata,attach,recalc,unresolved};
if(typeof module==='object'&&module.exports)module.exports=api;else root.BillV216=api;
})(globalThis);
