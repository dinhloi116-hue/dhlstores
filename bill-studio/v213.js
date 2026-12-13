/* Bill Studio V2.1.3: selected rows, margin pricing, bounded row history */
(function(root){
'use strict';
const MAX=999999999999,MAXQ=999999;
const clone=rr=>rr.map(r=>({...r}));
function selectedRows(rr,ids){let set=new Set(ids),chosen=rr.filter(r=>set.has(r.id));if(!set.size||chosen.length!==set.size)throw Error('Chọn lại các dòng cần thao tác');return {set,chosen}}
function meaningful(r){return !!(String(r.name||'').trim()||r.image||r.productId||r.price||r.cost!=null||r.qty!==1)}
function mergeKey(r){return JSON.stringify(Object.keys(r).filter(k=>k!=='id'&&k!=='qty').sort().map(k=>[k,r[k]]))}
function rowAction(rr,ids,action,nextId,confirmed=false){
 if(confirmed)throw Error('Hủy xác nhận / hoàn tồn trước khi thay đổi các dòng hàng');let {set,chosen}=selectedRows(rr,ids);let n=Math.max(Number(nextId)||1,1,...rr.map(r=>r.id+1));
 if(action==='delete')return {rows:rr.filter(r=>!set.has(r.id)),selected:[],nextId:n,count:chosen.length};
 if(action==='duplicate'){if(chosen.some(r=>!meaningful(r)))throw Error('Bỏ chọn dòng trống trước khi nhân bản');let added=chosen.map(r=>({...r,id:n++}));return {rows:[...rr,...added],selected:added.map(r=>r.id),nextId:n,count:added.length}}
 if(action!=='merge')throw Error('Thao tác không hợp lệ');
 let groups=new Map(),replace=new Map(),remove=new Set();for(let r of chosen){if(!meaningful(r))continue;let k=mergeKey(r),g=groups.get(k)||[];g.push(r);groups.set(k,g)}
 for(let g of groups.values()){if(g.length<2)continue;let q=g.reduce((s,r)=>s+r.qty,0);if(!Number.isSafeInteger(q)||q<0||q>MAXQ)throw Error('Số lượng sau gộp vượt giới hạn');replace.set(g[0].id,{...g[0],qty:q});for(let r of g.slice(1))remove.add(r.id)}
 return {rows:rr.filter(r=>!remove.has(r.id)).map(r=>replace.get(r.id)||r),selected:chosen.filter(r=>!remove.has(r.id)).map(r=>r.id),nextId:n,count:remove.size}
}
function decimal(raw){let s=String(raw??'').trim();if(!/^\d{1,6}(?:[.,]\d{1,4})?$/.test(s))throw Error('Nhập hệ số hoặc tỷ lệ hợp lệ (tối đa 4 số lẻ)');let [a,b='']=s.replace(',','.').split('.'),den=10n**BigInt(b.length);return {n:BigInt(a)*den+BigInt(b||0),den}}
function priceFormula(cost,mode,value,round=1){if(!Number.isSafeInteger(cost)||cost<=0||cost>MAX)return null;let {n,den}=decimal(value),top,bottom;if(mode==='factor'){if(n<den)throw Error('Hệ số phải từ 1 trở lên');top=BigInt(cost)*n;bottom=den}else if(mode==='margin'){if(n>=100n*den)throw Error('Tỷ suất lãi gộp phải dưới 100%');top=BigInt(cost)*100n*den;bottom=100n*den-n}else throw Error('Công thức không hợp lệ');if(![1,100,1000,-1000].includes(round)||round===-1000&&mode!=='factor')throw Error('Mốc làm tròn không hợp lệ');let step=BigInt(Math.abs(round)),q=round===-1000?top/(bottom*step)*step:(top+bottom*step-1n)/(bottom*step)*step;if(round===-1000&&q<BigInt(cost))return null;if(q>BigInt(MAX))throw Error('Giá bán vượt giới hạn');return Number(q)}
function pricePlan(rr,ids,mode,value,round){let {set,chosen}=selectedRows(rr,ids);decimal(value);priceFormula(1,mode,value,round);let skip=[],change=[];let next=rr.map(r=>{if(!set.has(r.id))return r;let price=priceFormula(r.cost,mode,value,round);if(price===null){skip.push(r.id);return r}if(price!==r.price)change.push({id:r.id,before:r.price,after:price});return price===r.price?r:{...r,price}});return {rows:next,skip,change,count:chosen.length}}
function frame(rr,ids=[],nextId=1){return {rows:clone(rr),selected:[...ids],nextId}}
function frameKey(f){return JSON.stringify(f.rows)}
function history(limit=30){let undo=[],redo=[],last=null;function reset(f){undo=[];redo=[];last=f}function capture(f){if(!last){reset(f);return false}if(frameKey(last)===frameKey(f)){last=f;return false}undo.push(last);if(undo.length>limit)undo.shift();redo=[];last=f;return true}function step(dir,current){let from=dir==='undo'?undo:redo,to=dir==='undo'?redo:undo;if(!from.length)return null;let f=from.pop();to.push(current);if(to.length>limit)to.shift();last=f;return f}return {reset,capture,step,canUndo:()=>undo.length>0,canRedo:()=>redo.length>0}}
const api={rowAction,priceFormula,pricePlan,frame,frameKey,history};
if(typeof module==='object'&&module.exports)module.exports=api;else root.BillV213=api;
})(globalThis);
