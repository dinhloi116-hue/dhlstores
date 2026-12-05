const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');(async()=>{let html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),m=html.match(/data:image\/png;base64,([A-Za-z0-9+/=]+)/);if(!m)throw Error('Missing existing icon');let source=Buffer.from(m[1],'base64');for(let n of [192,512])await sharp(source).resize(n,n).png().toFile(path.join(__dirname,'icon-'+n+'.png'));})().catch(e=>{console.error(e);process.exit(1)});

const vm=require('node:vm'),assert=require('node:assert/strict');
(async()=>{const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for(const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
if(!html.includes('V1.7')&&!html.includes('V1.8'))return;
let core=html.slice(html.indexOf('function allocation(raw)'),html.indexOf('/* V1.7 inventory ledger'));
let excel=html.slice(html.indexOf('function xml(v)'),html.indexOf("$('excelAll').onclick"));
const c={TextEncoder,Blob,console};vm.createContext(c);
vm.runInContext(core+'\n'+excel+'\nthis.test={allocation,usedBy,planStock,rankDistance,workbook,crc32,sheet};',c);
let t=c.test,ps=[{id:'p',name:'Patch',stockBase:10}],b=[{id:'a',fields:{stockCommit:'{"p":3}'}},{id:'b',fields:{stockCommit:'{"p":2}'}}];
assert.equal(t.usedBy(b).get('p'),5);
assert.equal(t.planStock(ps,b,'a',{p:3}),'{"p":3}');
assert.equal(t.planStock(ps,b,'a',{p:8}),'{"p":8}');
assert.throws(()=>t.planStock(ps,b,'a',{p:9}),/Không đủ hàng/);
assert.throws(()=>t.planStock([{id:'p',name:'Patch',stockBase:null}],b,'a',{p:1}),/Chưa khai báo/);
assert.equal(t.planStock(ps,b,'a',{}),'{}');
assert.equal(t.usedBy([{id:'old',fields:{}}]).size,0);
assert.throws(()=>t.allocation('{"p":-1}'));
assert.equal(t.rankDistance([1,2],[1,2]),0);
assert.equal(t.rankDistance([0,0],[1,1]),1);
let blob=t.workbook([['Sản phẩm',[['Tên','Vốn'],['=1+1 & <abc>',123]]],['Đơn hàng',[['Mã']]],['Chi tiết đơn',[['SL',2]]],['Công nợ',[['Nợ',100]]]]);
let buf=Buffer.from(await blob.arrayBuffer()),entries={},offset=0;
while(buf.readUInt32LE(offset)===0x04034b50){let size=buf.readUInt32LE(offset+18),nl=buf.readUInt16LE(offset+26),xl=buf.readUInt16LE(offset+28),name=buf.subarray(offset+30,offset+30+nl).toString(),start=offset+30+nl+xl,body=buf.subarray(start,start+size);assert.equal(t.crc32(body),buf.readUInt32LE(offset+14));entries[name]=body.toString();offset=start+size;}
assert.equal(Object.keys(entries).length,8);
assert.equal(buf.readUInt32LE(offset),0x02014b50);
assert.equal(buf.readUInt32LE(buf.length-22),0x06054b50);
assert.equal(buf.readUInt16LE(buf.length-12),8);
assert.match(entries['xl/workbook.xml'],/Công nợ/);
assert.match(entries['xl/worksheets/sheet1.xml'],/t="inlineStr"/);
assert.match(entries['xl/worksheets/sheet1.xml'],/=1\+1 &amp; &lt;abc&gt;/);
assert.match(entries['xl/worksheets/sheet1.xml'],/<v>123<\/v>/);
assert.ok(!entries['xl/worksheets/sheet1.xml'].includes('<f>'));
console.log('V1.7 PASS: inline script syntax, 10 stock/image assertions, XLSX ZIP CRC and 9 workbook assertions.');
})().catch(e=>{console.error(e);process.exitCode=1});

for(const [pkg,file,target] of [['exceljs','dist/exceljs.min.js','exceljs.min.js'],['jsbarcode','dist/JsBarcode.all.min.js','jsbarcode.min.js'],['@zxing/library','umd/index.min.js','zxing.min.js']]){const root=path.dirname(require.resolve(pkg+'/package.json'));fs.copyFileSync(path.join(root,file),path.join(__dirname,target))}
(async()=>{let html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');if(!html.includes('V1.8 · Mobile'))return;let core=html.slice(html.indexOf('function validProductCode(v)'),html.indexOf('/* V1.8 product operations */'));let c={};vm.createContext(c);vm.runInContext(core+'\nthis.api={parseProductRows,planImport,restockList,findScan,codeOf};',c);let t=c.api,ps=[{id:'p-1',name:'Patch A',image:'old-image',sku:'A',price:30000,cost:5000,stockBase:20,low:5,target:15}],used=new Map([['p-1',12]]);let items=t.parseProductRows([['Tên sản phẩm','SKU','Giá vốn (đ)','Tồn hiện tại'],['Patch A','A','',3],['Patch B','B',0,5]]);assert.equal(items[0].cost,undefined);assert.equal(items[1].cost,0);assert.throws(()=>t.parseProductRows([['Tên','Tồn'],['x',-1]]));let plan=t.planImport([items[0]],ps,used,()=> 'new');assert.equal(plan.products[0].stockBase,15);assert.equal(plan.products[0].cost,5000);assert.equal(plan.products[0].image,'old-image');assert.equal(plan.products[0].id,'p-1');assert.equal(t.restockList(plan.products,used)[0].need,12);assert.equal(t.findScan(plan.products,'BS-P-1').id,'p-1');assert.equal(t.findScan(plan.products,'a').id,'p-1');assert.throws(()=>t.planImport([items[0],items[0]],ps,used,()=> 'new'));let add=t.planImport([{line:2,name:'B',sku:'B',price:10,cost:0,stock:0}],ps,used,()=> 'new');assert.equal(add.products[1].stockBase,0);assert.equal(add.products[1].cost,0);assert.equal(t.codeOf(add.products[1]),'BS-NEW');assert.equal(ps[0].stockBase,20);
let ExcelJS=require('exceljs'),wb=new ExcelJS.Workbook(),sh=wb.addWorksheet('Sản phẩm');sh.addRows([['Tên','Giá bán','Tồn'],['Test',15000,0]]);let binary=await wb.xlsx.writeBuffer(),read=new ExcelJS.Workbook();await read.xlsx.load(binary);assert.equal(read.worksheets[0].getCell('C2').value,0);let jsbarcode=require('jsbarcode'),obj={};jsbarcode(obj,'BS-P-1',{format:'CODE128'});assert.ok(obj.encodings?.length);let zx=require('@zxing/library');assert.equal(typeof zx.BrowserMultiFormatReader,'function');console.log('V1.8 PASS: 18 import, stock, code, Excel and scanner dependency assertions.');})().catch(e=>{console.error(e);process.exitCode=1});

/* Workspace regression: construct original DOM, mock dynamic panels and execute actual layout. */
(()=>{const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');if(!html.includes('id="workspace-layout"'))return;
const {JSDOM}=require('jsdom');const dom=new JSDOM(html,{runScripts:'outside-only'}),w=dom.window,d=w.document;
const scripts=[...d.querySelectorAll('script')].map(x=>x.textContent),app=scripts.find(s=>s.includes('const stockPanel='));
assert.ok(app);
const dynamic=app.slice(app.indexOf('const stockPanel='),app.indexOf('async function stockBills()'));
const advanced=app.slice(app.indexOf('const v18='),app.indexOf('const labelDialog='));
w.eval("const $=id=>document.getElementById(id);"+dynamic+advanced);
const sync=d.createElement('details');sync.innerHTML='<summary>Sync</summary><input id="syncCode">';d.querySelector('main').prepend(sync);
w.matchMedia=()=>({matches:false});w.HTMLElement.prototype.scrollIntoView=function(){};
const ids=['shop','customer','code','date','billTitle','rows','grand','shipping','discount','stockConfirm','stockCancel','stockState','productPanel','customerPanel','brandingPanel','reportPanel','v18File','v18Scan','v18LowList','excelAll','syncCode','backup','restore','mobileSave'];const old=Object.fromEntries(ids.map(id=>[id,d.getElementById(id)]));for(let id of ids)assert.ok(old[id],id);
old.shop.value='Test shop';old.billTitle.value='Bill nháp';w.eval(d.querySelector('#workspace-layout').textContent);
for(let id of ids)assert.equal(d.getElementById(id),old[id],'Node identity '+id);
assert.equal(old.shop.value,'Test shop');assert.equal(old.billTitle.value,'Bill nháp');
for(let id of ['shop','rows','grand','stockConfirm','stockCancel','stockState','billTitle'])assert.ok(old[id].closest('.bill-workspace'),id);
for(let id of ['productPanel','customerPanel','brandingPanel','reportPanel','v18File','v18Scan','v18LowList','excelAll','syncCode','backup','restore'])assert.ok(old[id].closest('.tools-workspace'),id);
assert.equal(d.querySelectorAll('.tools-nav [role=tab]').length,6);
assert.equal(d.querySelectorAll('.tools-group:not([hidden])').length,1);
assert.equal(d.querySelector('#tools-products').hidden,false);
d.getElementById('pickCustomer').click();assert.equal(d.querySelector('#tools-customers').hidden,false);
d.getElementById('quickLibrary').click();assert.equal(d.querySelector('#tools-products').hidden,false);
d.querySelector('#tools-tab-stock').click();assert.equal(d.querySelector('#tools-stock').hidden,false);
d.querySelector('#tools-tab-orders').click();assert.equal(d.querySelector('#tools-orders').hidden,false);
d.querySelector('#tools-tab-settings').click();assert.equal(d.querySelector('#tools-settings').hidden,false);
assert.ok(['1.8.1','1.8.2','1.8.3','1.8.4','1.8.5','1.9.0','1.9.1','2.0.0','2.1.0','2.1.1','2.1.2','2.1.3','2.1.4','2.1.5'].includes(d.body.dataset.uiVersion));if(d.body.dataset.uiVersion!=='1.8.1')assert.ok(d.querySelector('#stockFromBill').closest('.bill-workspace'));assert.equal(d.querySelectorAll('#rows').length,1);if(['1.8.5','1.9.0','1.9.1','2.0.0','2.1.0','2.1.1','2.1.2','2.1.3','2.1.4','2.1.5'].includes(d.body.dataset.uiVersion)){let ids=['openManagementSheet','sheetCodes','sheetCatalog','sheetPatch','sheetHistory','sheetOrders'];for(let id of ids){let a=d.getElementById(id);assert.ok(a);assert.equal(a.target,'_blank');assert.match(a.rel,/noopener/);assert.equal(new URL(a.href).hostname,'docs.google.com');}assert.equal(d.getElementById('openManagementSheet').href,d.getElementById('sheetCodes').href);assert.ok(d.getElementById('sheetCatalog').closest('#tools-settings'));console.log('V1.8.5 PASS: exact Sheet link, private account navigation and all five shortcuts.');}
dom.window.close();console.log('V1.8.1 PASS: original nodes and form values preserved; 2-column placement, six tabs, shortcut navigation, and stock actions verified in DOM.');
})();

/* V1.8.2 automatic product registration and tracked/untracked allocation */
(()=>{let html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');let marker='/* BILL_PRODUCTS_V182_START */',end='/* BILL_PRODUCTS_V182_END */';if(!html.includes(marker))return;
let core=html.slice(html.indexOf(marker),html.indexOf(end));let c={};vm.createContext(c);vm.runInContext(core+'\nthis.api={resolveBillProduct,prepareBillProducts,splitBillStock};',c);let t=c.api,norm=x=>String(x||'').trim().toLowerCase(),cost=x=>Number.isSafeInteger(x)&&x>=0?x:null,seq=0,id=()=> 'new-'+(++seq),row=(name,image,price,qty,cost,productId)=>({id:++seq,name,image,price,qty,cost,productId});let existing=[{id:'a',name:'Patch A',image:'a.jpg',price:10000,cost:4000,stockBase:25,sku:'A',low:5,target:20}];
let rr=[row('Patch A','a.jpg',9000,2,3000),row('Patch FA cup nhung','fa.jpg',30000,4,null),row('Patch FA cup nhung','fa.jpg',35000,3,6000)];let plan=t.prepareBillProducts(existing,rr,id,norm,cost);
assert.equal(plan.created,1);assert.equal(plan.products.length,2);assert.equal(plan.rows[0].productId,'a');assert.equal(plan.rows[1].productId,plan.rows[2].productId);assert.equal(plan.products[0].price,10000);assert.equal(plan.products[0].cost,4000);assert.equal(plan.products[0].stockBase,25);assert.equal(plan.products[1].stockBase,null);
let parts=t.splitBillStock(plan.products,plan.rows,norm);assert.equal(parts.tracked.a,2);assert.equal(parts.untracked[plan.rows[1].productId],7);
let again=t.prepareBillProducts(plan.products,plan.rows,id,norm,cost);assert.equal(again.created,0);assert.equal(again.products.length,2);
let edited=t.prepareBillProducts(existing,[row('Patch A','a.jpg',11000,1,null,'a')],id,norm,cost,true);assert.equal(edited.products[0].price,11000);assert.equal(edited.products[0].cost,4000);assert.equal(edited.products[0].stockBase,25);
assert.equal(t.prepareBillProducts(existing,[row('Patch A','different.jpg',12000,1,null)],id,norm,cost).created,1);
assert.equal(t.prepareBillProducts(existing,[row('Patch A','',12000,1,null)],id,norm,cost).created,0);
assert.throws(()=>t.splitBillStock(existing,[row('','',5000,1,null)],norm));
assert.equal(existing[0].price,10000);
console.log('V1.8.2 PASS: 19 automatic product registration, duplicate prevention, stock separation and original data assertions.');
})();

(()=>{let html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');let start='/* BILL_PROFIT_V183_START */',end='/* BILL_PROFIT_V183_END */';if(!html.includes(start))return;let ctx={};vm.createContext(ctx);vm.runInContext(html.slice(html.indexOf(start),html.indexOf(end))+'\nthis.api={lineProfit,billProfitSummary}',ctx);let t=ctx.api;
assert.equal(t.lineProfit(30000,5000,10),250000);assert.equal(t.lineProfit(5000,7000,2),-4000);assert.equal(t.lineProfit(7000,7000,2),0);assert.equal(t.lineProfit(7000,null,2),null);assert.equal(t.lineProfit(7000,0,2),14000);assert.equal(t.lineProfit(7000,null,0),0);assert.equal(t.lineProfit(7000,3000,-1),null);
assert.equal(t.billProfitSummary([{price:30000,cost:5000,qty:2},{price:5000,cost:7000,qty:2}],10000).net,36000);
assert.equal(t.billProfitSummary([{price:30000,cost:null,qty:1}],0).net,null);
assert.equal(t.billProfitSummary([{price:10000,cost:5000,qty:1}],6000).net,-1000);
const {JSDOM}=require('jsdom'),dom=new JSDOM(html,{runScripts:'outside-only'}),w=dom.window,d=w.document;
let app=[...d.querySelectorAll('script')].map(s=>s.textContent).find(s=>s.includes('function render(){')&&s.includes('function selectionUI()'));assert.ok(app);
let render=app.slice(app.indexOf('function render(){'),app.indexOf('function selectionUI()'));
let ui=html.slice(html.indexOf('function updateLineProfit(t)'),html.indexOf('function orderStats(d)'));
w.eval(html.slice(html.indexOf(start),html.indexOf(end))+'\n'+ui+'\n'+render+'\n'+
"var $=id=>document.getElementById(id),rows=[{id:1,name:'Long product name',image:'',price:30000,cost:5000,qty:2},{id:2,name:'Loss',image:'',price:5000,cost:7000,qty:2}],selected=new Set();var fmt=n=>String(n),money=n=>String(n)+' đ',num=s=>Number(s);function td(tr){let e=document.createElement('td');tr.append(e);return e}function el(tag,txt,cls){let n=document.createElement(tag);n.textContent=txt;n.className=cls||'';return n}function input(v,p,a,fn){let e=document.createElement('input');e.value=v;e.placeholder=p;e.setAttribute('aria-label',a);e.oninput=()=>fn(e);return e}function makeButton(label){let b=document.createElement('button');b.textContent=label;return b}function selectionUI(){}function update(){updateLineProfit({active:rows,discount:10000})}render();");
let a=d.querySelector('#rows tr');assert.equal(a.cells.length,8);assert.equal(a.cells[3].querySelector('input').getAttribute('aria-label'),'Đơn giá');assert.equal(a.cells[4].querySelector('input').getAttribute('aria-label'),'Giá vốn mỗi sản phẩm');assert.equal(d.querySelector('#line-profit-1').textContent,'Lãi +50000 đ');assert.equal(d.querySelector('#line-profit-2').textContent,'Lỗ −4000 đ');assert.equal(d.querySelector('#billProfitNet').textContent,'+36000 đ');
let price=a.cells[3].querySelector('input');price.value='4000';price.dispatchEvent(new w.Event('input'));assert.equal(d.querySelector('#line-profit-1').textContent,'Lỗ −2000 đ');
let cost=a.cells[4].querySelector('input');cost.value='';cost.dispatchEvent(new w.Event('input'));assert.equal(d.querySelector('#line-profit-1').textContent,'Chưa có vốn');assert.match(d.querySelector('#billProfitNet').textContent,/Thiếu vốn/);
assert.equal(d.querySelector('#name-1').value,'Long product name');dom.window.close();
console.log('V1.8.3 PASS: row profit, loss, unknown and zero cost, discount summary, adjacent input layout and live edits.');
})();

(()=>{const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');if(!html.includes('Giao diện 1.8.4'))return;let css=html.slice(html.indexOf('/* V1.8.4 balanced workspace */'),html.indexOf('</style>'));let widths=[...css.matchAll(/col:nth-child\((\d)\)\{width:(\d+)%!important\}/g)];assert.equal(widths.length,8);assert.equal(widths.reduce((n,x)=>n+Number(x[2]),0),100);assert.match(css,/grid-template-columns:minmax\(0,1fr\) clamp\(320px,29vw,440px\)/);assert.match(css,/@container \(max-width:750px\)/);assert.match(css,/stock-order-actions\{grid-column:1\/-1/);assert.match(css,/tools-nav\{display:grid;grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);assert.match(html,/stockActions\.append\(by\('stockConfirm'\),stockInputButton,by\('stockCancel'\),by\('stockState'\)\)/);console.log('V1.8.4 PASS: eight column widths sum to 100%, responsive workspace, aligned tool tabs and full-width stock actions.');})();

(()=>{const assert=require('node:assert/strict'),x=require('./sheets.js');
let patch=[['ẢNH','MÃ SKU'],['','P1','Patch A','',5000,30000],['','P2','Patch B','',null,null]];
let names=[['ẢNH','MÃ SKU'],['','N1','Player',7,'CLB','2026',10000,59000]];
let shirt=[['ẢNH','MÃ SKU'],['','A1','Áo A','',200000,null,null,null,null,120000]];
let head=Array(24).fill('');head[15]='TỒN KHO *';head[19]='SKU SHOPEE RIÊNG';
let variant=Array(24).fill(null);variant[1]='Patch A';variant[3]='Mẫu A';variant[10]=5000;variant[13]=35000;variant[15]=4;variant[19]='P1';
let data=x.catalogMap([patch,names,shirt,[head,variant]]);assert.equal(data.items.length,4);assert.equal(data.items.find(p=>p.sku==='P1').price,30000);assert.equal(data.variants.get('P1').stock,4);assert.equal(data.variants.get('P1').row,4);
let merged=x.mergeCatalog([{id:'old',sku:'P1',name:'Old',price:1,cost:2,image:'pic',stockBase:12}],data.items,()=> 'new'+Math.random());assert.equal(merged.products.find(p=>p.id==='old').cost,5000);assert.equal(merged.products.find(p=>p.id==='old').stockBase,12);assert.equal(merged.products.find(p=>p.id==='old').image,'pic');assert.equal(merged.skipped,1);
assert.equal(x.stockDecision({local:4,remote:4},3,4),'push');assert.equal(x.stockDecision({local:4,remote:4},4,8),'pull');assert.equal(x.stockDecision({local:4,remote:4},3,8),'conflict');assert.equal(x.stockDecision(null,3,8),'conflict');assert.equal(x.stockDecision(null,null,8),'skip');
let d={id:'id1',fields:{code:'BS-1',date:'2026-12-05',customer:'Test',shop:'ĐHL SPORTS',stockCommit:'{}',shipping:'0'},rows:[{id:1,productId:'old',name:'Patch',qty:2,price:30000,cost:5000}]};let row=x.historyParts(d,merged.products,{total:()=>60000,num:Number,cost:()=>({missing:0,cost:10000}),pay:()=>({known:true,paid:0}),status:()=> 'Chờ thanh toán'});
assert.equal(row[1],46361);assert.equal(row[9],60000);assert.equal(row[10],10000);assert.equal(row[16],'');assert.equal(JSON.parse(row[19]).lines[0].sku,'P1');assert.equal(x.safeHistorySlot([row],'BS-1','id1').row,5);assert.throws(()=>x.safeHistorySlot([row],'BS-1','other'));assert.throws(()=>x.safeHistorySlot([row],'BS-2','id1'));assert.equal(x.safeHistorySlot([row,[]],'BS-2','id2').row,6);
console.log('V1.9 PASS: source column mapping, SKU merge, stock conflict rules, order serialization and duplicate protection.');
})();

(()=>{let x=require('./sheets.js'),assert=require('node:assert/strict');let d={id:'bill-a',fields:{code:'A-01',stockCommit:'{}'}},q=x.enqueueOrder({},d,1000);assert.equal(q[d.id].state,'pending');assert.equal(x.queueSummary(q).pending,1);let first=q[d.id];q=x.settleOrder(q,first,'retry','network',2000);assert.equal(q[d.id].attempts,1);assert.equal(x.queueCandidates(q,false,2001).length,0);assert.equal(x.queueCandidates(q,true,2001).length,1);assert.equal(x.queueCandidates(q,false,100000).length,1);let prev=q[d.id];q=x.enqueueOrder(q,d,3000);assert.equal(x.settleOrder(q,prev,'done')[d.id].state,'pending');q=x.settleOrder(q,q[d.id],'done','',4000);assert.equal(x.queueSummary(q).done,1);q=x.enqueueOrder(q,{...d,fields:{...d.fields,stockCommit:''}},5000);assert.equal(x.queueSummary(q).review,1);assert.equal(x.queueCandidates(q,true).length,0);assert.equal(x.retryable('Google Sheets lỗi 429'),true);assert.equal(x.retryable('Mã đơn trùng'),false);assert.equal(x.retryable('Google Sheets lỗi 403'),false);assert.equal(Object.keys(x.enqueueOrder({}, {...d,fields:{stockCommit:''}})).length,0);console.log('V1.9.1 PASS: persistent outbox logic, retry delay, stale completion protection and cancellation review.');})();

(()=>{const a=require('node:assert/strict'),v=require('./v20.js'),s=require('./sheets.js');
const headers=(o)=>Object.assign(Array(13).fill(''),o),patch=headers({1:'MÃ SKU',4:'GIÁ VỐN',6:'SỈ 2–9 (GIẢM 10%)',9:'SỈ 10–24',10:'SỈ 25–49',11:'SỈ TỪ 50'}),ns=headers({1:'MÃ SKU',6:'GIÁ VỐN / BỘ',8:'GIÁ 2–9',9:'SỈ TỪ 10',10:'SỈ TỪ 25',11:'SỈ TỪ 50'}),shirt=headers({1:'MÃ SKU',4:'GIÁ LẺ',6:'GIÁ SỈ',9:'GIÁ VỐN'});
let book=v.priceBook([[patch,headers({1:'P1',4:5000,5:30000,6:27000,9:15000,10:10000,11:7500})],[ns,headers({1:'N1',6:10250,7:59000,8:53100,9:31000,10:21000,11:16000})],[shirt,headers({1:'A1',4:200000,6:149000,9:120000})]]);a.equal(book.items.length,3);a.equal(book.warnings.length,0);let p=book.items[0];for(let [q,n] of [[1,30000],[2,27000],[9,27000],[10,15000],[24,15000],[25,10000],[49,10000],[50,7500]])a.equal(v.priceAt(p,q).price,n);a.equal(v.priceAt(book.items[2],1).price,null);a.equal(v.priceAt(book.items[2],1,'shirt').price,149000);a.equal(v.priceAt({...p,cost:20000},25).price,null);a.equal(v.priceAt({...p,tiers:[null,15000,10000,7500]},2).price,null);a.equal(v.priceAt({...p,cost:null},2).price,null);
let ps=[{id:'p',sku:'P1',name:'Patch',image:''}],rr=[{id:1,productId:'p',name:'Patch',qty:6,price:30000,cost:5000},{id:2,productId:'p',name:'Patch',qty:4,price:30000,cost:5000}];a.deepEqual(v.planPrices(rr,ps,book.items,'tier').map(x=>x.price),[15000,15000]);a.equal(v.planPrices([{...rr[0],cost:40000}],ps,book.items,'tier')[0].price,null);
let d={id:'b1',fields:{shop:'ĐHL SPORTS',code:'B1',date:'2026-12-05',stockCommit:'{}',orderStatus:'deposit',paidAmount:'100.000',shipping:'20.000',discount:'10000',discountMode:'amount',actualShipping:'25.000',otherFees:'5.000'},rows:rr};let f=v.finances(d);a.equal(f.total,310000);a.equal(f.cost,50000);a.equal(f.expenses,30000);a.equal(f.net,230000);a.equal(f.due,210000);a.equal(v.finances({...d,fields:{...d.fields,actualShipping:''}}).net,null);a.equal(v.finances({...d,fields:{...d.fields,actualShipping:'0',otherFees:'0'}}).net,260000);a.equal(v.finances({...d,rows:[{...rr[0],cost:null}]}).net,null);
a.deepEqual(v.periodBounds('week','2026-12-05'),['2026-11-30','2026-12-06']);a.deepEqual(v.periodBounds('month','2026-12'),['2026-12-01','2026-12-31']);let report=v.dashboard([d,{...d,id:'draft',fields:{...d.fields,code:'DRAFT',stockCommit:''}}],ps,'week','2026-12-05','');a.equal(report.totals.count,1);a.equal(report.totals.drafts,1);a.equal(report.top[0].qty,10);a.equal(report.totals.net,230000);a.equal(v.dashboard([d,{...d,id:'copy'}],ps,'week','2026-12-05','').totals.duplicates,2);
let history=s.historyParts(d,ps,{total:()=>310000,num:x=>v.entered(x)||0,cost:()=>({missing:0,cost:50000}),pay:()=>({known:true,paid:100000}),status:()=> 'Đã cọc',finances:v.finances});a.equal(history[11],30000);a.equal(history[12],230000);a.equal(history[16],'');a.equal(JSON.parse(history[19]).billStudioExpenses.ship,25000);a.equal(s.historyParts({...d,fields:{...d.fields,otherFees:''}},ps,{total:()=>310000,num:x=>v.entered(x)||0,cost:()=>({missing:0,cost:50000}),pay:()=>({known:true,paid:100000}),status:()=> 'Đã cọc',finances:v.finances})[11],'');
console.log('V2.0 PASS: verified wholesale boundaries, SKU grouping, safe pricing, net profit, week/month filters, duplicate protection and expense serialization.');})();

(()=>{const a=require('node:assert/strict'),v=require('./v21.js'),v20=require('./v20.js'),s=require('./sheets.js');
let ps=[{id:'p1',sku:'PATCH1',name:'Patch',image:'img1',price:30000,cost:5000},{id:'p2',sku:'NAME1',name:'Tên số',image:'img2',price:60000,cost:10000}];
a.equal(v.imageMatches('img1',ps).match.id,'p1');a.equal(v.imageMatches('img3',ps).match,null);a.equal(v.imageMatches('img1',[...ps,{...ps[0],id:'p3'}]).ambiguous,true);a.equal(v.imageMatches('img1',[...ps,{...ps[0],id:'p3'}]).match,null);
const meta={id:'t1',at:'2026-12-05T08:00:00Z',method:'Chuyển khoản',note:''};
let first=v.addPayment('',20000,120000,30000,'payment',meta);a.equal(first.ledger.opening,20000);a.equal(first.paid,50000);
let next=v.addPayment(JSON.stringify(first.ledger),50000,120000,70000,'payment',{...meta,id:'t2'});a.equal(next.paid,120000);a.equal(next.ledger.events.length,2);a.throws(()=>v.addPayment(first.ledger,50000,120000,70001,'payment',{...meta,id:'t3'}));a.throws(()=>v.addPayment(first.ledger,49000,120000,1000,'payment',{...meta,id:'t3'}));a.throws(()=>v.addPayment(first.ledger,50000,120000,1000,'payment',meta));a.throws(()=>v.addPayment(first.ledger,40000,120000,-10000,'adjustment',{...meta,id:'t3'}));
let adjusted=v.addPayment(first.ledger,40000,120000,-10000,'adjustment',{...meta,id:'t3',note:'Hoàn lại 10k'});a.equal(adjusted.paid,40000);a.equal(v.parseLedger(JSON.stringify(adjusted.ledger)).events.length,2);a.throws(()=>v.parseLedger('{"version":1,"opening":1,"events":[{}]}'));
a.deepEqual(v.splitAmount(10,[1,1,1]),[4,3,3]);a.deepEqual(v.splitAmount(7,[0,0]),[4,3]);a.equal(v.splitAmount(123456789,[123456789,234567890,345678901]).reduce((n,x)=>n+x,0),123456789);
let c=[{id:'c1',name:'An',phone:'0901234567'},{id:'c2',name:'An',phone:'0907654321'}],d={id:'b1',fields:{shop:'ĐHL SPORTS',code:'B1',date:'2026-12-05',customer:'An · 0901234567',customerRef:'c1',stockCommit:'{}',orderStatus:'deposit',paidAmount:'50000',shipping:'20000',discount:'10001',discountMode:'amount',actualShipping:'25000',otherFees:'3001',paymentLedger:JSON.stringify(first.ledger)},rows:[{id:1,name:'Patch',qty:2,price:30000,cost:5000,productId:'p1',skuSnapshot:'PATCH1'},{id:2,name:'Tên số',qty:1,price:60000,cost:10000,productId:'p2'}]};
let result=v20.dashboard([d],ps,'all','','',false),groups=v.profitGroups(result.list,ps,c,[{sku:'PATCH1',source:'Patch & Badge'},{sku:'NAME1',source:'Nameset cầu thủ'}],v20);
for(let name of ['sku','group','customer']){a.equal(groups[name].reduce((n,x)=>n+x.net,0),result.totals.net);a.equal(groups[name].reduce((n,x)=>n+x.revenue,0),result.totals.revenue)}
a.equal(groups.sku.length,2);a.equal(groups.group.length,2);a.equal(groups.customer.length,1);
let debt=v.debtReport(result.list,c);a.equal(debt.customers[0].due,result.totals.due);a.equal(debt.bills[0].customerKey,'ID:c1');a.equal(debt.events.length,2);a.equal(debt.customers[0].review,0);
a.notEqual(v.customerKey({id:'x',fields:{customer:'An'}},c).key,v.customerKey({id:'y',fields:{customer:'An'}},c).key);
let miss={...d,fields:{...d.fields,otherFees:''}},mr=v20.dashboard([miss],ps,'all','','',false);a.equal(v.profitGroups(mr.list,ps,c,[],v20).sku.every(x=>!x.complete&&x.missing),true);
let helpers={total:()=>result.totals.total,num:x=>v20.entered(x)||0,cost:()=>({missing:0,cost:20000}),pay:()=>({known:true,paid:50000}),status:()=> 'Đã cọc',finances:v20.finances,parseLedger:v.parseLedger,ledgerTotal:v.ledgerTotal};let hist=s.historyParts(d,ps,helpers);a.equal(JSON.parse(hist[19]).billStudioPayments.events[0].delta,30000);a.equal(hist[15],50000);a.equal(hist[16],'');a.throws(()=>s.historyParts(d,ps,{...helpers,pay:()=>({known:true,paid:49000})}));
console.log('V2.1 PASS: unique image match, ambiguous match guard, ledger and reconciliation, debt identity, exact net allocation, Sheets serialization.');
})();

(()=>{const assert=require('node:assert/strict'),v=require('./v211.js');
for(let [raw,expected] of [['1',4100],['1.5',6150],['2,75',11275],['0',0],['0.001',4],['0.0005',2],['0.0002',1],['',null],['-1',null],['1.23456',null],['abc',null],['999999999',null]])assert.equal(v.cnyToVnd(raw),expected,raw);
assert.equal(v.safeCny('1,5',6150),'1.5');assert.equal(v.safeCny('1,5',6000),'');
let d={id:'id1',fields:{shop:'ĐHL SPORTS',code:'DH001',stockCommit:'{}'}};
assert.equal(v.archiveInfo(d).folder,'1Uzhw4IQghcOaUsNYRxgtLnzmkmlDEukn');assert.equal(v.archiveInfo(d).name,'Bill-DH001.png');assert.equal(v.archiveInfo({...d,fields:{...d.fields,stockCommit:''}}),null);assert.equal(v.archiveInfo({...d,fields:{...d.fields,shop:'Other shop'}}),null);assert.equal(v.archiveInfo({...d,fields:{...d.fields,code:''}}),null);
assert.equal(v.sameArchive({mimeType:'image/png',parents:[v.FOLDER],appProperties:{bsHash:'hash'}},'hash'),true);assert.equal(v.sameArchive({mimeType:'image/png',parents:['other'],appProperties:{bsHash:'hash'}},'hash'),false);
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),{JSDOM}=require('jsdom'),dom=new JSDOM('<label><input id="cost"></label>',{runScripts:'outside-only'}),w=dom.window,d2=w.document;w.BillV211=v;const ui=html.slice(html.indexOf('function toggleCurrency('),html.indexOf('const previousRender=render;'));w.eval('const api=window.BillV211,el=(tag,t,c)=>{let e=document.createElement(tag);if(t!==undefined)e.textContent=t;if(c)e.className=c;return e},fmt=n=>String(n),money=n=>String(n)+" đ";'+ui+';let cost=5000,raw="";let input=document.getElementById("cost");toggleCurrency(input.parentElement,input,()=>cost,(n,s)=>{cost=n;raw=s}, "",()=>raw="");window.read=()=>[cost,raw];');
d2.querySelectorAll('button')[1].click();let c=d2.querySelector('.v211-cny');c.value='2,5';c.dispatchEvent(new w.Event('input'));assert.deepEqual(Array.from(w.read()),[10250,'2.5']);assert.equal(d2.querySelector('.v211-converted').textContent,'10250 đ / SP · 4.100đ/¥');d2.querySelectorAll('button')[0].click();assert.equal(d2.getElementById('cost').value,'10250');dom.window.close();
console.log('V2.1.1 PASS: fixed CNY rate, decimal input, currency UI, archive folder and confirmed-order guards, duplicate archive check.');})();

(()=>{const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),a=require('node:assert/strict'),v=require('./v211.js');let start='/* BILL_BULK_V212_START */',end='/* BILL_BULK_V212_END */';if(!html.includes(start))return;const c={};vm.createContext(c);vm.runInContext(html.slice(html.indexOf(start),html.indexOf(end))+'\nthis.plan=bulkPlan;',c);const r=[{id:1,name:'A',price:30000,cost:5000,qty:2,image:'a',productId:'a'},{id:2,name:'B',price:40000,cost:6000,qty:3},{id:3,name:'C',price:10000,cost:1000,qty:1}];
let p=c.plan(r,[1,3],{price:'20.000',cost:'2,5',currency:'CNY',qty:'10'},v.cnyToVnd);a.equal(p.changes,2);a.equal(p.rows[0].price,20000);a.equal(p.rows[0].cost,10250);a.equal(p.rows[0].costCny,'2.5');a.equal(p.rows[2].qty,10);a.equal(p.rows[1],r[1]);a.equal(r[0].price,30000);a.equal(p.rows[0].image,'a');a.equal(p.rows[0].productId,'a');
p=c.plan(r,[1],{price:'',cost:'0',currency:'VND',qty:''},v.cnyToVnd);a.equal(p.rows[0].cost,0);a.equal(p.rows[0].qty,2);a.equal(p.rows[0].price,30000);a.equal(p.rows[0].costCny,'');
for(let f of [{price:'-1'},{qty:'1.5'},{cost:'x',currency:'CNY'},{qty:'1000000'},{}])a.throws(()=>c.plan(r,[1],f,v.cnyToVnd));
a.throws(()=>c.plan(r,[99],{price:'1'},v.cnyToVnd));a.throws(()=>c.plan(r,[1],{qty:'3'},v.cnyToVnd,true));a.equal(c.plan(r,[1],{price:'0'},v.cnyToVnd,true).rows[0].price,0);
a.match(html,/id="v212BulkEdit" disabled/);a.match(html,/window\.billStudioPauseAutoPricing\?\.\(\)/);
console.log('V2.1.2 PASS: bulk edit selected rows only, CNY/VND, empty and zero values, validation and confirmed stock guard.');})();

(()=>{const a=require('node:assert/strict'),v=require('./v213.js');let r=[{id:1,name:'A',price:30000,cost:5000,qty:2,image:'a',productId:'p1'},{id:2,name:'A',price:30000,cost:5000,qty:3,image:'a',productId:'p1'},{id:3,name:'A',price:40000,cost:5000,qty:1,image:'a',productId:'p1'},{id:4,name:'B',price:20000,cost:null,qty:2}];
let p=v.rowAction(r,[1,2,3],'merge',5);a.equal(p.count,1);a.equal(p.rows[0].qty,5);a.equal(p.rows[1],r[2]);a.equal(p.rows[2],r[3]);a.equal(r[0].qty,2);a.equal(p.rows.reduce((n,x)=>n+x.price*x.qty,0),r.reduce((n,x)=>n+x.price*x.qty,0));a.equal(v.rowAction(r,[1,3],'merge',5).count,0);a.equal(v.rowAction([{...r[0],qty:999999},r[1]],[1],'merge',5).count,0);a.throws(()=>v.rowAction([{...r[0],qty:999999},r[1]],[1,2],'merge',5));
p=v.rowAction(r,[2,4],'duplicate',5);a.deepEqual(p.selected,[5,6]);a.equal(p.rows.length,6);a.equal(p.rows[4].productId,'p1');a.equal(p.nextId,7);a.deepEqual(v.rowAction(r,[1,3],'delete',5).rows.map(x=>x.id),[2,4]);a.throws(()=>v.rowAction(r,[1],'delete',5,true));a.throws(()=>v.rowAction(r,[99],'delete',5));
a.equal(v.priceFormula(10000,'factor','2.5'),25000);a.equal(v.priceFormula(10000,'margin','30'),14286);a.equal(v.priceFormula(10000,'margin','30',1000),15000);a.equal(v.priceFormula(5000,'factor','1,25'),6250);a.equal(v.priceFormula(null,'factor','2'),null);a.throws(()=>v.priceFormula(1000,'margin','100'));a.throws(()=>v.priceFormula(1000,'factor','0.9'));a.throws(()=>v.priceFormula(1000,'factor','-1'));p=v.pricePlan(r,[1,4],'factor','3',1);a.equal(p.rows[0].price,15000);a.equal(p.rows[1],r[1]);a.deepEqual(p.skip,[4]);a.equal(p.change.length,1);
let h=v.history(2),f0=v.frame(r,[1],5),f1=v.frame(v.rowAction(r,[1],'delete',5).rows,[],5),f2=v.frame(v.rowAction(f1.rows,[2],'duplicate',5).rows,[5],6);h.reset(f0);a.equal(h.capture(f0),false);a.equal(h.capture(f1),true);a.equal(h.capture(f2),true);a.equal(h.step('undo',f2).rows.length,3);a.equal(h.step('redo',f1).rows.length,4);h.step('undo',f2);h.capture(v.frame(r,[3],6));a.equal(h.canRedo(),false);h.reset(f0);a.equal(h.canUndo(),false);
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');for(let id of ['v213Duplicate','v213Merge','v213Delete','v213Price','v213Undo','v213Redo'])a.ok(html.includes('id="'+id+'"'));console.log('V2.1.3 PASS: selected structural operations, identical-row merge and total conservation, exact markup/margin calculation, unknown-cost guard, bounded undo/redo.');
})();

(()=>{const a=require('node:assert/strict'),v=require('./v214.js'),p=require('./v213.js');let rr=[{id:1,name:'Patch',image:'a',price:30000,cost:5000,qty:3,productId:'p1',skuSnapshot:'P1'},{id:2,name:'Name',image:'b',price:60000,cost:10000,qty:2,productId:'p2',skuSnapshot:'P2'},{id:3,name:'Áo',price:200000,cost:120000,qty:1}];
let x=v.percentage(rr,[1,2],'down','10',1);a.equal(x.rows[0].price,27000);a.equal(x.rows[1].price,54000);a.equal(x.rows[2],rr[2]);a.equal(x.after.total,189000);a.equal(v.percentage(rr,[1],'up','2,5',100).rows[0].price,30800);a.equal(v.percentage(rr,[1],'down','100',1).loss,1);a.throws(()=>v.percentage(rr,[1],'down','101',1));
let c=v.comboPlan(rr,[1,2],'Combo A','200001','combo-a',4);a.equal(c.after.total,200001);a.equal(c.after.cost,35000);a.equal(c.after.qty,5);a.equal(c.after.profit,165001);a.equal(c.rows.find(r=>r.id===3),rr[2]);for(let sku of ['P1','P2'])a.equal(c.rows.filter(r=>r.skuSnapshot===sku).reduce((n,r)=>n+r.qty,0),rr.find(r=>r.skuSnapshot===sku).qty);a.equal(new Set(c.rows.map(r=>r.id)).size,c.rows.length);
a.equal(v.comboStats(c.rows)[0].total,200001);a.equal(v.comboStats(v.ungroup(c.rows,[1]).rows).length,0);a.throws(()=>v.comboPlan(c.rows,[1,2],'Other','','combo-b',8));a.equal(v.comboPlan(rr,[1,2],'A','','combo-b',4).after.total,210000);a.equal(v.comboPlan([{...rr[0],cost:null},rr[1]],[1,2],'A','','combo-c',4).after.profit,null);
a.equal(v.defaults().length,3);let saved=v.validatePreset({id:'custom',name:'Sỉ',mode:'margin',value:'30',round:1000},p.priceFormula);a.equal(saved.value,'30');a.equal(v.cleanPresets([saved,saved,{}],p.priceFormula).length,1);a.throws(()=>v.validatePreset({...saved,value:'100'},p.priceFormula));
let h=p.history();h.reset(p.frame(rr));h.capture(p.frame(c.rows));a.equal(h.step('undo',p.frame(c.rows)).rows.length,rr.length);
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');a.match(html,/id="v214Combo"/);a.match(html,/window\.BillV214\?\.comboMeta\(r\)/);a.match(html,/displayName=r=>r\.comboName/);console.log('V2.1.4 PASS: percentage rounding, exact combo amount and component stock/cost conservation, preset validation, undo and backup integration.');
})();

(()=>{const a=require('node:assert/strict'),v=require('./v215.js');a.equal(v.minPrice(20000,'30',0),28572);a.equal(v.prettyPrice(20000,'30',0,9000),29000);a.equal(v.prettyPrice(20000,'30',0,5000),35000);a.equal(v.prettyPrice(20000,'30',20000,9000),49000);a.equal(v.prettyPrice(20000,'30',0,9000,30000),39000);a.equal(v.prettyPrice(null,'30',0,9000),null);a.equal(v.marginInfo(29000,20000,'30').state,'ok');a.equal(v.marginInfo(25000,20000,'30').state,'low');a.equal(v.marginInfo(10000,20000,'30').state,'loss');a.equal(v.marginInfo(10000,null,'30').state,'unknown');a.throws(()=>v.prettyPrice(100,'100',0,9000));
let ps=[{id:'a',sku:'A',name:'Patch',price:30000,cost:7000,image:''},{id:'b',sku:'B',name:'Name',price:59000,cost:20000,image:''}],rr=[{id:1,name:'Patch',price:29000,cost:5000,qty:2,productId:'a',skuSnapshot:'A'},{id:2,name:'Name',price:49000,cost:15000,qty:1,productId:'b',skuSnapshot:'B'},{id:3,name:'Unknown',price:2000,cost:null,qty:1}];let p=v.prettyPlan(rr,[1,3],'30',0,5000,true);a.equal(p.rows[0].price,35000);a.equal(p.rows[1],rr[1]);a.deepEqual(p.skip,[3]);
let t=v.createTemplate(rr.slice(0,2),ps,(ps,r)=>ps.find(p=>p.id===r.productId),'Set','template1');let x=v.inspectTemplate(t,ps);a.equal(x.total,107000);a.equal(x.cost,34000);a.equal(x.profit,73000);let added=v.insertTemplate(t,ps,rr,4,'combo-1');a.equal(added.rows.length,5);a.equal(added.rows[3].cost,7000);a.equal(added.rows[3].qty,2);a.equal(added.rows[3].productId,'a');a.equal(added.rows[3].comboName,'Set');a.equal(rr[0].cost,5000);a.throws(()=>v.insertTemplate(t,ps.slice(0,1),rr,4,'c'));a.throws(()=>v.insertTemplate(t,[{...ps[0],cost:null},ps[1]],rr,4,'c'));a.throws(()=>v.insertTemplate(t,[{...ps[0],sku:'changed'},ps[1]],rr,4,'c'));
a.deepEqual(v.cleanTemplates(undefined),[]);a.equal(v.remapTemplates([t],new Map([['a','a2'],['b','b2']]),()=> 't2')[0].parts[0].productId,'a2');a.throws(()=>v.cleanTemplates([t,t]));
const h=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');a.match(h,/cleanTemplates\(x\.combos\)/);a.match(h,/remapTemplates\(incoming\.combos,productMap,uid\)/);a.match(h,/id="v215Pretty"/);a.match(h,/tr\.insertBefore\(td,tr\.lastElementChild\)/);console.log('V2.1.5 PASS: exact minimum-margin endings, margin status, selected rows, saved combo current cost and component identity, backup remap.');
})();
