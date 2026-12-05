/* Bill Studio V2.1.1: fixed CNY rate and confirmed PNG archiving */
(function(root){
'use strict';
const RATE=4100,FOLDER='1Uzhw4IQghcOaUsNYRxgtLnzmkmlDEukn';
function cnyToVnd(raw){let s=String(raw??'').trim();if(!/^\d{1,9}(?:[.,]\d{1,4})?$/.test(s))return null;let [whole,frac='']=s.replace(',','.').split('.'),den=10n**BigInt(frac.length),n=BigInt(whole)*den+BigInt(frac||0),v=(n*BigInt(RATE)+den/2n)/den;return v<=999999999999n?Number(v):null}
function safeCny(raw,cost){return raw!==undefined&&raw!==null&&String(raw).trim()!==''&&cnyToVnd(raw)!==null&&cnyToVnd(raw)===cost?String(raw).trim().replace(',','.'):''}
function archiveInfo(d){let f=d?.fields||{},shop=String(f.shop||'').trim().normalize('NFC').toUpperCase().replace(/\s+/g,' '),code=String(f.code||'').trim();if(!['ĐHL SPORTS','DHL SPORTS','ĐHLSPORTS','DHLSPORTS'].includes(shop)||!f.stockCommit||!d?.id||!code)return null;let safe=code.replace(/[^A-Za-z0-9_-]/g,'-').slice(0,100);if(!safe||!/[A-Za-z0-9]/.test(safe))return null;return {billId:String(d.id),code,name:'Bill-'+safe+'.png',folder:FOLDER}}
function sameArchive(file,hash){return file?.mimeType==='image/png'&&file?.parents?.includes(FOLDER)&&file?.appProperties?.bsHash===hash&&!file?.trashed}
const api={RATE,FOLDER,cnyToVnd,safeCny,archiveInfo,sameArchive};
if(typeof module==='object'&&module.exports){module.exports=api;return}root.BillV211=api;
})(globalThis);
