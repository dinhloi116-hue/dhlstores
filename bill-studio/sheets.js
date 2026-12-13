/* Bill Studio Google Sheets bridge v1.9 */
(()=>{
'use strict';
const ID='16kVv015uxkXipUISUbpiFApwsC-jLeMKKmglnSt0MgU',SCOPE='https://www.googleapis.com/auth/spreadsheets',BASE='https://sheets.googleapis.com/v4/spreadsheets/'+ID;
const HIST="'Lịch sử đơn'",VAR="'Phân loại & vốn Shopee'",KEY='sheets:v19',CLIENT='billStudioGoogleClient';
const direct=[['Patch & Badge',200,1,2,5,4,'MÃ SKU'],['Nameset cầu thủ',1000,1,2,7,6,'MÃ SKU'],['Áo bóng đá',500,1,2,4,9,'MÃ SKU']];
const sk=v=>String(v??'').trim().toUpperCase();
const nv=v=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?v:null;
const textv=v=>String(v??'').trim();
function catalogMap(sets){
 let out=new Map(),conflicts=new Set();
 function add(p){if(!p.sku||!p.name)return;let k=sk(p.sku),old=out.get(k);if(old&&(old.price!==p.price||old.cost!==p.cost||old.name!==p.name)){conflicts.add(k);return}if(!old)out.set(k,p)}
 for(let j=0;j<direct.length;j++){let [tab,,sku,name,price,cost,head]=direct[j],rows=sets[j]||[];if(sk(rows[0]?.[sku])!==head)throw Error('Tiêu đề nguồn đã đổi: '+tab);for(let r of rows.slice(1)){let title=tab==='Nameset cầu thủ'?[r[name],r[3],r[4],r[5]].map(textv).filter(Boolean).join(' · '):textv(r[name]);add({sku:textv(r[sku]),name:title,price:nv(r[price]),cost:nv(r[cost]),source:tab})}}
 let v=sets[3]||[];if(sk(v[0]?.[15])!=='TỒN KHO *'||sk(v[0]?.[19])!=='SKU SHOPEE RIÊNG')throw Error('Tiêu đề biến thể đã đổi');
 let variants=new Map(),duplicates=new Set();
 for(let i=1;i<v.length;i++){let r=v[i],sku=textv(r[19]||r[6]),k=sk(sku);if(!k)continue;if(variants.has(k)){duplicates.add(k);continue}let name=[r[1],r[3],r[5]].map(textv).filter(Boolean).join(' · ');variants.set(k,{sku,name,price:nv(r[13]),cost:nv(r[10]),stock:nv(r[15]),row:i+3,source:'Phân loại & vốn Shopee'});if(!out.has(k))out.set(k,{sku,name,price:nv(r[13]),cost:nv(r[10]),source:'Phân loại & vốn Shopee (giá Shopee)'})}
 for(let k of duplicates){variants.delete(k);conflicts.add(k)}for(let k of conflicts){out.delete(k);variants.delete(k)}
 return {items:[...out.values()].filter(p=>p.name),variants,conflicts:[...conflicts]};
}
function mergeCatalog(existing,items,makeId){let products=existing.map(x=>({...x})),added=0,changed=0,skipped=0;for(let p of items){let matches=products.filter(x=>sk(x.sku)===sk(p.sku));if(matches.length>1){skipped++;continue}if(!matches.length){let names=products.filter(x=>!x.sku&&textv(x.name).toLowerCase()===p.name.toLowerCase());if(names.length===1)matches=names;else if(names.length>1){skipped++;continue}}
 let x=matches[0];if(!x){if(p.price===null){skipped++;continue}products.push({id:makeId(),sku:p.sku,name:p.name,image:'',price:p.price,cost:p.cost,stockBase:null,low:null,target:null});added++;continue}
 let old=JSON.stringify(x);x.sku=p.sku;x.name=p.name;if(p.price!==null)x.price=p.price;if(p.cost!==null)x.cost=p.cost;if(old!==JSON.stringify(x))changed++;
 }return {products,added,changed,skipped}}
function stockDecision(base,local,remote){if(local===null||remote===null)return 'skip';if(local===remote)return 'same';if(!base)return 'conflict';let l=local!==base.local,r=remote!==base.remote;if(l&&!r)return 'push';if(r&&!l)return 'pull';return 'conflict'}
function serial(s){let t=Date.parse(String(s)+'T00:00:00Z');if(!Number.isFinite(t))throw Error('Ngày đơn không hợp lệ');return t/86400000+25569}
function historyParts(d,products,helpers){let f=d.fields||{},code=textv(f.code);if(!code||code.length>100)throw Error('Thiếu mã đơn');if(!f.stockCommit)throw Error('Chỉ đồng bộ bill đã xác nhận');let rr=d.rows.filter(r=>r.qty>0&&(r.name||r.image||r.price)),sub=rr.reduce((n,r)=>n+r.price*r.qty,0),total=helpers.total(d),ship=helpers.num(f.shipping),discount=sub+ship-total,cs=helpers.cost(rr),pay=helpers.pay(f,total);if(!pay.known)throw Error('Chưa xác định trạng thái thanh toán');
 let lines=rr.map(r=>{let p=products.find(x=>x.id===r.productId),c=nv(r.cost);return {sku:r.skuSnapshot||p?.sku||'',title:r.name,...(r.comboId&&r.comboName?{comboId:r.comboId,comboName:r.comboName}:{} ),...(r.landedCost?{landedCost:r.landedCost}:{}),size:'',priceTier:'Bill Studio',quantity:r.qty,unitPrice:r.price,lineTotal:r.price*r.qty,unitCost:c,lineCost:c===null?null:c*r.qty,lineProfit:c===null?null:(r.price-c)*r.qty,imageId:''}});
 let fin=helpers.finances?helpers.finances(d):null,ledger=helpers.parseLedger?helpers.parseLedger(f.paymentLedger):null;if(ledger&&helpers.ledgerTotal(ledger)!==pay.paid)throw Error('Lịch sử thu tiền chưa khớp số đã thu; đối soát bill trước khi gửi Sheet');let now=Date.now()/86400000+25569,detail=JSON.stringify({id:code,billStudioId:d.id,buyer:f.customer||'',phone:'',addr:'',note:f.note||'',shipping:ship,discount,goods:sub,total,paid:pay.paid,lines,shop:f.shop||'',...(ledger?{billStudioPayments:ledger}:{}),...(fin?.expenseKnown?{billStudioExpenses:{ship:fin.shipCost,other:fin.other,total:fin.expenses}}:{})});if(detail.length>45000)throw Error('Chi tiết đơn vượt giới hạn ô Sheet');
 let row=[code,serial(f.date),f.customer||'','',new Set(lines.map((x,i)=>x.sku||x.title||i)).size,rr.reduce((n,r)=>n+r.qty,0),sub,ship,discount,total,cs.missing?'':cs.cost,fin?.expenseKnown?fin.expenses:'',fin?.net??'',fin?.net!=null&&cs.cost>0?fin.net/cs.cost:'',helpers.status(f.orderStatus),pay.paid,'','','',detail,f.note||'',now,now,'Trực tiếp',cs.missing?'Thiếu vốn':'Bill Studio'];
 return row;
}
function owned(row,id){try{return JSON.parse(row?.[19]||'{}').billStudioId===id}catch{return false}}
function safeHistorySlot(rows,code,id){let matches=[];for(let i=0;i<rows.length;i++)if(textv(rows[i]?.[0])===code)matches.push(i);if(rows.some(r=>owned(r,id)&&textv(r[0])!==code))throw Error('Bill đã đồng bộ với mã khác; không tạo đơn trùng');if(matches.length>1)throw Error('Mã đơn trùng trên Sheet');if(matches.length){let i=matches[0];if(!owned(rows[i],id))throw Error('Mã đơn đã có từ nguồn khác; không ghi đè');return {row:i+5,existing:rows[i]}}
 let i=rows.findIndex(r=>!r.some((v,j)=>j!==16&&v!==null&&v!==undefined&&v!==''));if(i<0)i=rows.length;if(i+5>2100)throw Error('Lịch sử đã đầy phạm vi báo cáo 2100 dòng');return {row:i+5,existing:null}}
function signatureRow(r){return JSON.stringify([...(r||[]).slice(0,11),r?.[14]??'',r?.[15]??'',r?.[19]??'',r?.[20]??'',r?.[24]??''].map(v=>v??''))}
/* V1.9.1 durable outbox (only references to existing saved bills) */
function enqueueOrder(outbox,d,now=Date.now()){
 let old=outbox[d.id],code=textv(d.fields?.code);now=Math.max(now,(old?.stamp||0)+1);
 if(!d.fields?.stockCommit){if(!old)return outbox;return {...outbox,[d.id]:{...old,code,state:'review',error:'Đã hủy xác nhận; đối soát đơn trên Sheet trước khi sửa hoặc xóa',stamp:now}}}
 return {...outbox,[d.id]:{id:d.id,code,state:'pending',error:'',attempts:0,stamp:now}}
}
function queueSummary(outbox){let a=Object.values(outbox);return {pending:a.filter(x=>['pending','retry','error'].includes(x.state)).length,done:a.filter(x=>x.state==='done').length,review:a.filter(x=>x.state==='review').length}}
function queueCandidates(outbox,manual=false,now=Date.now()){return Object.values(outbox).filter(x=>x.state==='pending'||x.state==='retry'&&(manual||now>=Number(x.next||0))||manual&&x.state==='error').sort((a,b)=>a.stamp-b.stamp)}
function settleOrder(outbox,entry,state,error='',now=Date.now()){let current=outbox[entry.id];if(!current||current.stamp!==entry.stamp||current.state==='review')return outbox;let attempts=(entry.attempts||0)+(state==='retry'||state==='error'?1:0);return {...outbox,[entry.id]:{...current,state,error,attempts,next:state==='retry'?now+Math.min(300000,15000*2**Math.min(attempts,4)):0,last:now}}}
function retryable(message){return /(?:lỗi (?:429|5\d\d)|fetch|network|timeout|timed out|mạng|kết nối lại|hết hạn|abort)/i.test(String(message))}

if(typeof module==='object'&&module.exports){module.exports={catalogMap,mergeCatalog,stockDecision,historyParts,safeHistorySlot,signatureRow,enqueueOrder,queueSummary,queueCandidates,settleOrder,retryable};return}
const $g=id=>document.getElementById(id);const panel=document.createElement('section');panel.className='panel';panel.innerHTML='<h2>Đồng bộ Google Sheets</h2><p class="muted">Chỉ kết nối bảng ĐHL SPORTS. Google yêu cầu quyền Sheets; token giữ trong bộ nhớ, không lưu mật khẩu. Dùng một thiết bị để tránh ghi đồng thời.</p><label>OAuth Client ID<input id="gsClient" placeholder="...apps.googleusercontent.com"></label><div class="actions"><button class="btn primary" id="gsConnect">Kết nối Google</button><button class="btn" id="gsDisconnect">Ngắt kết nối</button></div><p id="gsStatus" role="status" class="muted">Chưa kết nối.</p><div class="actions"><button class="btn" id="gsCatalog">Lấy danh mục / giá vốn</button><button class="btn" id="gsOrder">Ghi bill đã xác nhận</button><button class="btn" id="gsStockInit">Lấy tồn từ Sheet (khởi tạo)</button><button class="btn" id="gsStock">Đồng bộ tồn hai chiều</button></div><label><input type="checkbox" id="gsAuto"> Tự ghi đơn sau khi xác nhận / lưu bill đã xác nhận</label><label><input type="checkbox" id="gsAutoStock"> Tự đồng bộ tồn sau khi xác nhận (chỉ SKU đã có mốc)</label><p class="muted">Đơn ghi theo mã, không ghi đè đơn từ hệ thống khác. Tồn chỉ đối chiếu SKU biến thể chính xác và ô tồn có số; xung đột được bỏ qua. Lãi thực nhận chưa xác minh để trống; báo cáo Sheet tự tính theo lịch sử.</p><div id="gsDetails" style="max-height:200px;overflow:auto" class="muted"></div>';
$g('tools-settings')?.prepend(panel);if(!panel.isConnected)return;panel.insertAdjacentHTML('afterbegin','<div class="gs-queue"><h3>Trạng thái đồng bộ đơn</h3><div id="gsQueueSummary" role="status">Đang đọc hàng đợi…</div><div class="actions"><button class="btn primary" id="gsRetry">Gửi các đơn đang chờ</button><button class="btn" id="gsFindUnsent">Tìm bill cũ chưa ghi</button></div><div id="gsQueueList" class="extra-list" style="max-height:240px"></div></div>');const headerBtn=document.createElement('button');headerBtn.type='button';headerBtn.className='btn';headerBtn.id='gsHeaderQueue';headerBtn.textContent='Đồng bộ Sheet';document.querySelector('header .actions')?.prepend(headerBtn);headerBtn.onclick=()=>{$g('tools-tab-settings')?.click();panel.scrollIntoView({block:'nearest',behavior:'smooth'})};
let token='',expires=0,running=false,config={stock:{},orders:{},auto:true,autoStock:false},load=Promise.resolve();let outbox={},outboxChain=Promise.resolve();const OUTBOX='sheets:outbox:v191';
const msg=s=>{$g('gsStatus').textContent=s};
const details=a=>{$g('gsDetails').replaceChildren(...a.slice(0,30).map(s=>{let p=document.createElement('div');p.textContent=s;return p}))};
async function configSave(){await commit([[KEY,config]])}
function renderQueue(){let q=queueSummary(outbox);$g('gsQueueSummary').textContent=q.pending+' chờ gửi · '+q.done+' đã gửi · '+q.review+' cần đối soát';headerBtn.textContent='Sheet'+(q.pending+q.review?' · '+(q.pending+q.review)+' cần xử lý':' · '+(token&&Date.now()<expires?'Đã kết nối':'Chưa kết nối'));let list=$g('gsQueueList');list.replaceChildren();for(let e of Object.values(outbox).sort((a,b)=>(a.state==='done')-(b.state==='done')||b.stamp-a.stamp).slice(0,40)){let row=document.createElement('div');row.className='extra-row';let info=document.createElement('div');info.className='details';let title=document.createElement('strong');title.textContent=e.code||'(Chưa mã đơn)';let note=document.createElement('div');note.className='muted';note.textContent=({pending:'Chờ gửi',retry:'Sẽ thử lại',done:'Đã ghi Sheet',error:'Lỗi cần xử lý',review:'Cần đối soát'})[e.state]+(e.error?' · '+e.error:'');info.append(title,note);row.append(info);list.append(row)}}
function mutateQueue(fn){let job=outboxChain.catch(()=>{}).then(async()=>{let latest=await getRecord(OUTBOX)||{};let next=fn(latest);await commit([[OUTBOX,next]]);outbox=next;renderQueue()});outboxChain=job;return job}
load=(async()=>{try{config={...config,...await getRecord(KEY)};outbox=await getRecord(OUTBOX)||{};renderQueue();$g('gsAuto').checked=!!config.auto;$g('gsAutoStock').checked=!!config.autoStock;$g('gsClient').value=localStorage.getItem(CLIENT)||''}catch(e){msg('Chưa đọc được cấu hình')}})();
function requireToken(){if(!token||Date.now()>=expires){token='';throw Error('Cần kết nối lại Google')}return token}
async function api(path='',method='GET',data){let t=requireToken();let r=await fetch(BASE+path,{method,headers:{Authorization:'Bearer '+t,...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined,cache:'no-store',signal:AbortSignal.timeout(30000)});if(r.status===401){token='';throw Error('Phiên Google hết hạn; kết nối lại')}if(!r.ok)throw Error('Google Sheets lỗi '+r.status+' — kiểm tra quyền, API và dữ liệu');return r.json()}
const valuePath=r=>'/values/'+encodeURIComponent(r);
async function vals(r,mode='UNFORMATTED_VALUE'){return (await api(valuePath(r)+'?valueRenderOption='+mode)).values||[]}
async function batchRead(ranges,mode='UNFORMATTED_VALUE'){let q=new URLSearchParams({valueRenderOption:mode});ranges.forEach(r=>q.append('ranges',r));return (await api('/values:batchGet?'+q)).valueRanges.map(x=>x.values||[])}
async function write(data){return api('/values:batchUpdate','POST',{valueInputOption:'RAW',data})}
async function sources(){let sets=await batchRead(direct.map(([n,max])=>"'"+n+"'!A3:M"+max).concat(VAR+'!A3:X340'));return {...catalogMap(sets),priceBook:window.BillV20?.priceBook(sets)}}
async function run(fn){if(running){msg('Đang đồng bộ, không chạy song song');return}running=true;try{await load;requireToken();if(!ready)throw Error('Kho chưa sẵn sàng');if(navigator.locks?.request){await navigator.locks.request('bill-studio-sheet-write',{ifAvailable:true},async lock=>{if(!lock){msg('Tab khác đang đồng bộ; thử lại sau');return}await outboxChain.catch(()=>{});config={...config,...await getRecord(KEY)};outbox=await getRecord(OUTBOX)||{};await fn()})}else await fn()}catch(e){msg(e.message)}finally{running=false;renderQueue()}}
async function importCatalog(){let src=await sources();await guarded(async()=>{let x=mergeCatalog(extras.products,src.items,uid);await saveExtras({...extras,products:x.products});if(src.priceBook&&window.billStudioV20SetPrices)await window.billStudioV20SetPrices(src.priceBook);msg('Danh mục: '+x.added+' mới · '+x.changed+' cập nhật · '+(x.skipped+src.conflicts.length)+' bỏ qua');details([...src.conflicts.map(k=>'SKU mâu thuẫn: '+k),...(src.priceBook?.warnings||[])])})}
function isShop(s){return ['DH L SPORTS','DHL SPORTS','ĐHL SPORTS'].includes(textv(s).toUpperCase())||textv(s).toUpperCase()==='ĐHLSPORTS'}
async function syncOrder(d){if(!d?.fields?.stockCommit)throw Error('Bill chưa xác nhận');let f=d.fields;let parts=splitBillStock(extras.products,d.rows.filter(r=>r.name||r.image||r.price||r.qty!==1),norm);if(JSON.stringify(Object.entries(allocation(f.stockCommit)).sort())!==JSON.stringify(Object.entries(parts.tracked).sort()))throw Error('Bill đã sửa số lượng; cập nhật xuất kho trước khi đồng bộ');if(!isShop(f.shop))throw Error('Chỉ đồng bộ đơn shop ĐHL SPORTS; kiểm tra tên shop');let header=(await vals(HIST+'!A4:Y4'))[0];if(header?.[0]!=='Mã đơn'||header?.[16]!=='Còn phải thu'||header?.[19]!=='Chi tiết SKU (bản lưu)')throw Error('Tiêu đề Lịch sử đơn đã đổi');
 let raw=await vals(HIST+'!A5:Y2100','FORMULA'),effective=await vals(HIST+'!A5:Y2100'),slot=safeHistorySlot(raw,textv(f.code),d.id),r=slot.row,previous=slot.existing,old=config.orders[d.id];
 let row=historyParts(d,extras.products,{total:recordTotal,num,cost:costStats,pay:paymentState,status:statusLabel,finances:window.BillV20?.finances,parseLedger:window.BillV21?.parseLedger,ledgerTotal:window.BillV21?.ledgerTotal});
 if(previous){if(signatureRow(previous)===signatureRow(row)){config.orders[d.id]={code:row[0],sig:signatureRow(previous)};await configSave();msg('Đơn đã đồng bộ: '+row[0]);return}if(!old||old.code!==row[0]||old.sig!==signatureRow(previous))throw Error('Đơn trên Sheet đã thay đổi hoặc được tạo từ thiết bị khác; không ghi đè');row[21]=previous[21]??row[21]}
 // Never touch array formula Q or receipt/export fields R:S. Update expenses only when explicitly entered, and never overwrite independent edits.
 let data=[{range:HIST+'!A'+r+':K'+r,values:[row.slice(0,11)]},{range:HIST+'!O'+r+':P'+r,values:[row.slice(14,16)]},{range:HIST+'!T'+r+':Y'+r,values:[row.slice(19,25)]}];
 if(row[11]!==''){let prior=null;try{prior=JSON.parse(previous?.[19]||'{}').billStudioExpenses}catch{};if(previous&&previous[11]!==null&&previous[11]!==undefined&&previous[11]!==''&&previous[11]!==row[11]&&previous[11]!==prior?.total)throw Error('Chi phí trên Sheet đã chỉnh tay; cần đối soát');let fields=[row[11],row[12],row[13]];for(let i=1;i<=2;i++){let v=previous?.[11+i];if(previous&&v!==undefined&&v!==null&&v!==''&&v!==fields[i]){let prevNet=prior&&typeof previous[10]==='number'?previous[9]-previous[10]-prior.total:null,expected=i===1?prevNet:prevNet!==null&&previous[10]>0?prevNet/previous[10]:null;if(v!==expected)throw Error('Lãi trên Sheet đã chỉnh tay; cần đối soát')}}data.push({range:HIST+'!L'+r+':N'+r,values:[fields]})}else if(previous){let prior=null;try{prior=JSON.parse(previous[19]||'{}').billStudioExpenses}catch{};if(prior)throw Error('Chi phí đã đồng bộ trước đây; nhập lại hoặc đối soát, không tự xóa')}
 // Q computes debt; leave unknown expenses blank.
 if(!previous&&effective[r-5]?.[0])throw Error('Dòng đích vừa có dữ liệu');
 await write(data);let check=(await vals(HIST+'!A'+r+':Y'+r,'FORMULA'))[0];if(!owned(check,d.id)||textv(check[0])!==row[0])throw Error('Chưa xác minh được dòng đã ghi');
 config.orders[d.id]={code:row[0],sig:signatureRow(check)};await configSave();msg('Đã ghi '+row[0]+' vào dòng '+r+' · Báo cáo tự cập nhật');
}
async function syncStock(initial,automatic=false){let src=await sources(),b=await stockBills(),used=usedBy(b),products=extras.products.map(p=>({...p})),log=[],changes=[],pulls=[],seen=new Set();
 let formulas=await vals(VAR+'!P4:P340','FORMULA');
 for(let p of products){let k=sk(p.sku),v=src.variants.get(k);if(!v||v.stock===null)continue;if(seen.has(k)||products.filter(x=>sk(x.sku)===k).length!==1){log.push(k+': SKU trùng');continue}seen.add(k);if(typeof formulas[v.row-4]?.[0]==='string'&&formulas[v.row-4][0].startsWith('=')){log.push(k+': tồn là công thức');continue}
 let sold=used.get(p.id)||0,local=p.stockBase==null?null:p.stockBase-sold,remote=v.stock,base=config.stock[k],action=initial?'pull':stockDecision(base,local,remote);
 if(automatic&&!base){log.push(k+': chưa có mốc đồng bộ');continue}if(local!==null&&local<0){log.push(k+': tồn âm, cần kiểm tra');continue}if(action==='conflict'){log.push(k+': xung đột (bill '+local+', Sheet '+remote+')');continue}if(action==='skip'){log.push(k+': chưa khai báo tồn');continue}
 if(action==='push'){changes.push({k,p,v,local,remote})}else if(action==='pull'){pulls.push({k,p,sold,remote})}else config.stock[k]={local,remote}
 }
 if(!changes.length&&!pulls.length){await configSave();msg('Không có tồn cần cập nhật · '+log.length+' cảnh báo');details(log);return}
 if(!automatic&&!confirm((initial?'Lấy tồn Sheet làm mốc: ':'Đồng bộ tồn: ')+pulls.length+' mẫu về Bill Studio, '+changes.length+' mẫu lên Sheet?'))return;
 // Read identities and stock again immediately before writing; reject changes since scan.
 if(changes.length){let live=await sources(),liveFormulas=await vals(VAR+'!P4:P340','FORMULA');for(let x of changes){let v=live.variants.get(x.k);if(!v||v.row!==x.v.row||v.stock!==x.remote||typeof liveFormulas[v.row-4]?.[0]==='string'&&liveFormulas[v.row-4][0].startsWith('='))throw Error('Tồn Sheet vừa thay đổi; thực hiện lại')}
 await write(changes.map(x=>({range:VAR+'!P'+x.v.row,values:[[x.local]]})));
 for(let x of changes)config.stock[x.k]={local:x.local,remote:x.local}}
 if(pulls.length){for(let x of pulls){x.p.stockBase=x.remote+x.sold;config.stock[x.k]={local:x.remote,remote:x.remote}}await saveExtras({...extras,products})}
 await configSave();msg('Đồng bộ tồn: '+pulls.length+' lấy về · '+changes.length+' ghi lên · '+log.length+' cảnh báo');details(log)
}
$g('gsConnect').onclick=()=>{let client=$g('gsClient').value.trim();if(!/^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(client)){msg('Nhập OAuth Client ID hợp lệ');return}if(!window.google?.accounts?.oauth2){msg('Thư viện Google chưa tải; thử tải lại trang online');return}try{localStorage.setItem(CLIENT,client);let c=google.accounts.oauth2.initTokenClient({client_id:client,scope:SCOPE,include_granted_scopes:false,callback:r=>{if(r.error||!r.access_token){msg('Không cấp quyền Google');return}token=r.access_token;expires=Date.now()+Math.max(0,Number(r.expires_in||3600)-60)*1000;msg('Đã cấp quyền; đang đọc danh mục');run(async()=>{await importCatalog();await drainQueue(false);renderQueue()})},error_callback:e=>msg('Không mở được cửa sổ Google: '+e.type)});c.requestAccessToken({prompt:'consent'})}catch(e){msg(e.message)}};
$g('gsDisconnect').onclick=()=>{token='';expires=0;msg('Đã ngắt phiên Google trên thiết bị');renderQueue()};
$g('gsAuto').onchange=async()=>{await load;config.auto=$g('gsAuto').checked;await configSave()};
$g('gsAutoStock').onchange=async()=>{await load;config.autoStock=$g('gsAutoStock').checked;await configSave()};
$g('gsCatalog').onclick=()=>run(importCatalog);
$g('gsOrder').onclick=async()=>{try{await load;if(!ready||busy)throw Error('Kho chưa sẵn sàng');await saveCurrent();let d=snapshot();if(!d.fields.stockCommit)throw Error('Xác nhận bill trước');if(!isShop(d.fields.shop))throw Error('Chỉ đồng bộ ĐHL SPORTS');await mutateQueue(q=>enqueueOrder(q,d));await run(()=>drainQueue(true))}catch(e){msg(e.message)}};
$g('gsStockInit').onclick=()=>run(async()=>{await guarded(async()=>{await saveCurrent();await syncStock(true)})});
$g('gsStock').onclick=()=>run(async()=>{await guarded(async()=>{await saveCurrent();await syncStock(false)})});

async function drainQueue(manual=false){
 let entries=queueCandidates(outbox,manual),done=0,failed=0;
 for(let entry of entries.slice(0,25)){
  if(busy||!ready)break;
  try{
   requireToken();let d=await getRecord('bill:'+entry.id);
   if(!d||!d.fields?.stockCommit||!isShop(d.fields.shop)){await mutateQueue(q=>settleOrder(q,entry,'review','Bill đã xóa, hủy xác nhận hoặc đổi shop'));continue}
   // A saved bill is the source; do not upload unsaved edits or a draft.
   await syncOrder(d);
   await mutateQueue(q=>settleOrder(q,entry,'done'));done++;
  }catch(e){let error=String(e.message||e),retry=retryable(error);await mutateQueue(q=>settleOrder(q,entry,retry?'retry':'error',error));failed++;if(!token||Date.now()>=expires||retry)break}
 }
 if(done||failed)msg('Đã xử lý '+done+' đơn · '+failed+' lỗi trong lượt này');renderQueue();
}
$g('gsRetry').onclick=()=>run(()=>drainQueue(true));
$g('gsFindUnsent').onclick=()=>run(async()=>{
 await saveCurrent();let bills=await stockBills(),candidates=bills.filter(d=>d.fields?.stockCommit&&isShop(d.fields.shop)&&!outbox[d.id]&&!config.orders[d.id]);
 if(!candidates.length){msg('Không tìm thấy bill cũ chưa ghi trong kho này');return}
 if(!confirm('Đưa '+candidates.length+' bill đã xác nhận vào hàng đợi để gửi lên Sheet? Các đơn sẽ tự gửi khi có kết nối.'))return;
 await mutateQueue(q=>candidates.reduce((a,d,i)=>enqueueOrder(a,d,Date.now()+i),q));msg('Đã đưa '+candidates.length+' đơn vào hàng đợi. Bấm Gửi để xử lý ngay.')
});
window.billStudioSheetsAfterSave=async d=>{try{await load;if(!d||!isShop(d.fields?.shop))return;
 if(!d.fields?.stockCommit){if(outbox[d.id]||config.orders[d.id])await mutateQueue(q=>enqueueOrder(q[d.id]?q:{...q,[d.id]:{id:d.id,code:d.fields.code,state:'done'}},d));return}
 if(!config.auto&&!config.autoStock)return;
 if(config.auto)await mutateQueue(q=>enqueueOrder(q,d));
 if(!token||Date.now()>=expires||!navigator.onLine){msg('Đã lưu bill và hàng đợi trên máy; gửi lại khi kết nối Google');return}
 await run(async()=>{if(config.auto)await drainQueue(false);if(config.autoStock&&queueSummary(outbox).pending===0&&queueSummary(outbox).review===0)await guarded(async()=>{await saveCurrent();await syncStock(false,true)})})
 }catch(e){msg('Không lưu được trạng thái đồng bộ: '+e.message)}
};
setInterval(()=>{if(token&&Date.now()<expires&&navigator.onLine&&ready&&!busy&&!running&&queueCandidates(outbox).length)run(()=>drainQueue(false));else renderQueue()},30000);
window.addEventListener('online',()=>{if(token&&Date.now()<expires)run(()=>drainQueue(false))});
})();
