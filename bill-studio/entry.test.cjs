const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {JSDOM, ResourceLoader, VirtualConsole} = require('jsdom');
const {IDBFactory} = require('fake-indexeddb');

class AppFiles extends ResourceLoader {
  fetch(url) {
    const {origin,pathname} = new URL(url);
    if (origin !== 'https://bill.test' || !/^\/(v[0-9]+|sheets|entry)\.js$/.test(pathname)) return null;
    return Promise.resolve(fs.readFileSync(path.join(__dirname,pathname)));
  }
}
async function openApp(t, database = new IDBFactory(), settings={}) {
  const errors = [];
  const log = new VirtualConsole();
  log.on('jsdomError',e => errors.push(e.detail?.stack || e.message));
  log.on('error',e => errors.push(e?.stack || e));
  const page = new JSDOM(fs.readFileSync(path.join(__dirname,'index.html'),'utf8'), {
    url:'https://bill.test/', runScripts:'dangerously', resources:new AppFiles(), virtualConsole:log,
    beforeParse(w) {
      for(const [k,v] of Object.entries(settings))w.localStorage.setItem(k,v);
      Object.assign(w,{indexedDB:database,TextEncoder,TextDecoder,structuredClone,matchMedia:()=>({matches:false})});
      w.HTMLElement.prototype.scrollIntoView = function(){};
      w.HTMLDialogElement.prototype.showModal = function(){this.open=true};
      w.HTMLDialogElement.prototype.close = function(){this.open=false;this.dispatchEvent(new w.Event('close'))};
    }
  });
  const w = page.window, d = w.document, id = key => d.getElementById(key);
  t.after(async()=>{
    // Let stock and low-stock reads triggered by applyDraft finish before closing the document.
    await w.refreshStock();
    await w.refreshLow();
    w.close();
    assert.deepEqual(errors,[]);
  });
  await new Promise(resolve=>w.addEventListener('load',resolve,{once:true}));
  for (let i=0;i<100 && d.querySelector('main').inert;i++) await new Promise(resolve=>setTimeout(resolve,10));
  assert.deepEqual(errors,[]);
  assert.ok(id('entryAuto'));
  assert.match(id('saveStatus').textContent,/Đã lưu/);
  const line = (i=0) => {
    const tr = id('rows').children[i], get = selector => tr.querySelector(selector);
    return {tr,name:get('.bill-name-cell input'),cost:get('.cost-label input:not([hidden])'),
      price:get('.bill-price-cell input'),qty:get('[aria-label="Số lượng"]'),pick:get('input[type=checkbox]'),
      cny:get('.v211-switch button:last-child'), choices:[...tr.querySelectorAll('.entry-suggestions button')]};
  };
  function input(target,value) {
    target.value=String(value);
    target.dispatchEvent(new w.Event('input',{bubbles:true}));
  }
  function key(target,key='Enter') {
    target.focus();
    target.dispatchEvent(new w.KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
  }
  return {d,id,w,input,key,line,read:()=>w.snapshot().rows};
}

test('per-row pricing, k shorthand, auto update, manual price, totals and Enter navigation',async t=>{
  const {d,id,input,key,line,read}=await openApp(t);
  let a=line();
  assert.equal(id('entryAuto').checked,false);
  input(a.name,'Áo mẫu');key(a.name);
  assert.equal(d.activeElement,a.cost);
  input(a.cost,'120k');
  assert.equal(a.cost.value,'120.000');
  assert.equal(a.price.value,'');
  assert.deepEqual(line().choices.map(b=>b.lastElementChild.textContent),['180.000','240.000','360.000']);
  line().choices[1].click();
  assert.equal(a.price.value,'240.000');
  input(a.cost,'125k');
  assert.equal(a.price.value,'250.000');
  key(a.cost);assert.equal(d.activeElement,a.qty);
  input(a.qty,'2');assert.equal(id('grand').textContent,'500.000 đ');
  input(a.price,'270k');input(a.cost,'130k');
  assert.equal(a.price.value,'270.000');assert.equal(read()[0].priceFactor,undefined);
  assert.equal(id('v223Profit').textContent,'280.000 đ');
  assert.equal(d.querySelector('.entry-total strong').textContent,'540.000 đ');
  key(a.qty);assert.equal(d.activeElement,line(1).name);
  id('entryAuto').click();
  input(line(1).cost,'10250');assert.equal(line(1).price.value,'30.000');
  input(line().cost,'135k');assert.equal(line().price.value,'270.000');
  input(line().price,'0');input(line().cost,'150k');assert.equal(line().price.value,'0');
  assert.equal(id('entryFill').disabled,true);
});

test('converted CNY, decimal multiplier, draft reload, preserved formulas, undo and redo',async t=>{
  const db=new IDBFactory();
  const {id,line,w,input,read}=await openApp(t,db);
  input(id('entryFactor'),'custom');input(id('entryCustom'),'1,8');
  input(id('entryRound'),'none');id('entryAuto').click();
  line().cny.click();input(line().cost,'2,5');
  assert.equal(read()[0].cost,10250);
  assert.equal(line().price.value,'18.450');
  assert.equal(id('grand').textContent,'18.000 đ');
  line().choices[1].click();assert.equal(read()[0].price,20500);
  id('v213Undo').click();assert.equal(read()[0].price,18450);
  id('v213Redo').click();assert.equal(read()[0].price,20500);
  await w.saveCurrent();
  const again=await openApp(t,db);
  assert.equal(again.id('entryAuto').checked,false);
  assert.equal(again.read()[0].priceFactor,'2');
  assert.equal(again.line().price.value,'20.500');
  again.input(again.line().cost,'3');assert.equal(again.read()[0].price,24600);
});

test('fill only missing prices in scope, respect zero, combos, wholesale, confirmed bills and rounding guards',async t=>{
  const {w,id,input,line,read}=await openApp(t);
  const draft=w.snapshot();
  draft.rows=[{},{},{price:80000},{comboId:'C',comboName:'Combo'},{cost:null},{price:0,manualZero:true},{cost:100}].map((r,i)=>({...draft.rows[0],id:i+1,name:'Mẫu '+i,cost:10500,...r}));
  w.applyDraft(draft);
  line(1).pick.click();id('entryFill').click();
  assert.deepEqual(Array.from(read(),r=>r.price),[0,31000,80000,0,0,0,0]);
  id('clearSelection').click();id('entryFill').click();
  assert.deepEqual(Array.from(read(),r=>r.price),[31000,31000,80000,0,0,0,0]);
  assert.equal(line(3).choices.length,0);
  assert.match(id('entryNote').textContent,/không thể làm tròn/);
  input(id('entryFactor'),'custom');input(id('entryCustom'),'0,5');assert.ok(id('entryFill').disabled);
  input(id('entryCustom'),'1,5');input(id('entryRound'),'none');assert.ok(!id('entryFill').disabled);
  id('v20PriceMode').value='wholesale';id('v20PriceMode').onchange();
  assert.ok(id('entryAuto').disabled && id('entryFill').disabled);
  draft.fields.stockCommit='{}';w.applyDraft(draft);
  assert.ok(id('entryAuto').disabled && id('entryFill').disabled);
  assert.equal(line().choices.length,0);
  assert.equal(read()[0].price,0);
});

test('catalog edit and explicit customer and SKU selection keep manual prices',async t=>{
  const {d,w,id,line,input,key,read}=await openApp(t);
  w.eval("extras.customers=[{id:'A',name:'Hà Nội',phone:'0123456789'}];extras.products=[{id:'B',sku:'AO-01',name:'Áo đỏ',image:'',price:350000,cost:123000}]");
  const customer=id('customer');
  customer.focus();input(customer,'ha noi');
  assert.equal(id('customerRef').value,'');
  key(customer,'ArrowDown');key(customer);assert.equal(id('customerRef').value,'A');
  input(line().price,'299k');input(line().name,'ao-01');
  d.querySelector('#entryMatches button').click();
  assert.equal(read()[0].productId,'B');assert.equal(read()[0].price,299000);assert.equal(read()[0].cost,123000);
  id('productNew').click();input(id('pCost'),'10500');
  d.querySelectorAll('#productDialog .entry-suggestions button')[1].click();
  assert.equal(id('pPrice').value,'21.000');
});

test('landed cost includes freight and fees, keeps manual sales and supports recalculation', async t=>{
  const {w,id,line,input,read}=await openApp(t);
  input(line().name,'Áo');id('entryAuto').click();input(id('entryFactor'),'2');
  const fields={base:'10',unit:'CNY',rate:'4100',grams:'200',units:'2',domestic:'4'};
  const apply = async values => {
    const plan=w.BillV219.applyLanded(read(),[1],values);
    assert.ok(await w.billStudioApplyBulk218(plan));
  };
  await apply(fields);
  assert.equal(read()[0].cost,54200);
  assert.equal(read()[0].price,108000);
  await apply({...fields,rate:'4200'});
  assert.equal(read()[0].cost,55400);
  assert.equal(read()[0].price,110000);
  input(line().price,'135k');await apply({...fields,rate:'4250'});
  assert.equal(read()[0].price,135000);
  assert.equal(read()[0].landedCost.rate,4250);
  input(line().cost,'30k');assert.equal(read()[0].landedCost,undefined);
});

test('web server and offline cache include each entry asset with the same version',async t=>{
  const server=require('./server.cjs').server(null);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>server.close());
  const base='http://127.0.0.1:'+server.address().port+'/';
  const [page,sw]=await Promise.all(['','sw.js'].map(async path=>(await fetch(base+path)).text()));
  for (const file of ['entry.js','entry.css']) {
    const src=page.match(new RegExp('"(\\./'+file.replace('.','\\.')+'\\?v=\\d+)"'))[1];
    assert.ok(sw.includes("'"+src+"'"));
    const response=await fetch(new URL(src,base));
    assert.equal(response.status,200);
    assert.match(response.headers.get('content-type'),file.endsWith('js')?/javascript/:/css/);
    assert.equal(await response.text(),fs.readFileSync(path.join(__dirname,file),'utf8'));
  }
});

test('markup on cost is distinct from gross margin and preserves the chosen rounding',async t=>{
  const {id,line,input,read}=await openApp(t);
  input(id('entryFactor'),'markup');input(id('entryCustom'),'30');
  id('entryAuto').click();
  input(line().cost,'120k');
  assert.equal(read()[0].price,156000);
  assert.equal(read()[0].priceFactor,'1.3');
  input(line().cost,'1.200k');assert.equal(read()[0].price,1560000);
  input(line().cost,'12,5k');assert.equal(read()[0].price,16000);
});

test('checkout keeps contact and payment fields reachable, mobile jumps do not create a product',async t=>{
  const {d,id,line,input,key,read}=await openApp(t);
  const panel=id('checkout');
  for(const field of ['shop','customer','customerRef','date','code','paidAmount','note','grand','export','preview','stockConfirm']) {
    assert.ok(panel.contains(id(field)),field);
    assert.equal(d.querySelectorAll('#'+field).length,1);
  }
  id('mobilePayment').click();id('toLines').click();
  key(id('customer'));assert.equal(d.activeElement,line().name);
  input(line().price,'220k');input(id('paidAmount'),'50k');
  assert.equal(id('paymentBalance').textContent,'170.000 đ');
  assert.equal(read().length,1);
  assert.ok(id('customer').closest('section') && !id('paidAmount').closest('details'));
});

test('one-tap price applies to empty prices, follows the selected multiplier and preserves manual, zero, custom and confirmed prices',async t=>{
  const {w,d,id,input,line,read}=await openApp(t);
  const rule=n=>d.querySelector('[data-rule="'+n+'"]').click();
  input(line().cost,'120k'); rule('2');
  assert.equal(line().price.value,'240.000');
  id('addBottom').click();input(line(1).cost,'110k');input(line(1).price,'179k');
  id('addBottom').click();input(line(2).cost,'130k');input(line(2).price,'0');
  id('addBottom').click();input(line(3).cost,'80k');line(3).choices[0].click();
  rule('3');
  assert.deepEqual(Array.from(read(),r=>r.price),[360000,179000,0,120000]);
  const old=w.snapshot();w.applyDraft(old);
  assert.equal(id('entryAuto').checked,true);
  id('addBottom').click();input(line(4).cost,'60k');assert.equal(read()[4].price,180000);
  rule('manual');input(line(1).cost,'90k');assert.equal(read()[1].price,179000);
  old.fields.stockCommit='{}';w.applyDraft(old);rule('2');
  assert.deepEqual(Array.from(read(),r=>r.price),[360000,179000,0,120000]);
});

test('batch paste of 3 rows, explicit unit prices, subtotal, delivery, discount, preview cancel and undo',async t=>{
  const {d,id,input,read}=await openApp(t);
  d.querySelector('[data-rule="2"]').click();
  const data='Tên sản phẩm\tGiá vốn\tSL\tGiá bán\nÁo đỏ\t120k\t2\t\nPatch\t2,5¥\t3\t\nTên số\t40.000\t1\t99k';
  id('pasteOrder').click();input(id('pasteData'),data);
  assert.equal(id('pastePreview').children.length,3);
  assert.equal(read().length,1);id('pasteCancel').click();
  assert.equal(read()[0].cost,null);
  id('pasteOrder').click();input(id('pasteData'),data);
  id('pasteApply').click();
  assert.deepEqual(Array.from(read(),r=>[r.cost,r.price,r.qty]),[[120000,240000,2],[10250,20000,3],[40000,99000,1]]);
  assert.equal(id('subtotal').textContent,'639.000 đ');
  input(id('shipping'),'25k');input(id('discount'),'14000');
  assert.equal(id('grand').textContent,'650.000 đ');
  id('v213Undo').click();assert.equal(read().length,1);
  assert.equal(read()[0].cost,null);id('v213Redo').click();assert.equal(read().length,3);
});

test('multi-image workflow focuses next uncosted photo and pairs pasted costs without overwriting known costs or manual sales',async t=>{
  const {d,id,w,input,key,line,read}=await openApp(t);
  const record=w.snapshot();record.rows=[{}, {cost:18000,price:29000}, {price:71000}, {}].map((r,i)=>({...record.rows[0],id:i+1,image:'data:image/png;base64,AAAA',...r}));
  w.applyDraft(record);
  d.querySelector('[data-rule="1.5"]').click();
  input(line().cost,'120000');key(line().cost);assert.equal(d.activeElement,line(2).cost);
  const event=new w.Event('paste',{cancelable:true,bubbles:true});
  Object.defineProperty(event,'clipboardData',{value:{getData:()=> '52k\n60k'}});
  line(2).cost.dispatchEvent(event);assert.equal(event.defaultPrevented,true);
  assert.equal(id('pastePreview').children.length,2);
  id('pasteApply').click();
  assert.deepEqual(Array.from(read(),r=>r.cost),[120000,18000,52000,60000]);
  assert.deepEqual(Array.from(read(),r=>r.price),[180000,29000,71000,90000]);
  id('v213Undo').click();assert.equal(read()[2].cost,null);
  id('pasteOrder').click();input(id('pasteData'),'10\n20\n30');
  assert.ok(id('pasteApply').disabled);
  assert.match(id('pasteInfo').textContent,/chưa có vốn/);
});
test('quantity buttons, compact selection and invalid pasted amounts never create extra lines',async t=>{
  const {id,d,line,input,read}=await openApp(t);
  input(line().name,'Áo');input(line().price,'130k');
  d.querySelectorAll('.qty-step')[1].click();assert.equal(read()[0].qty,2);
  d.querySelector('.qty-step').click();assert.equal(read()[0].qty,1);
  id('chooseMany').click();line().pick.click();id('chooseMany').click();
  assert.equal(line().pick.checked,false);
  id('lineDetail').click();d.querySelector('.clone-one').click();assert.equal(read().length,2);
  id('pasteOrder').click();
  for(const value of ['Áo\t-10','Áo\t100k\t3.5','Áo\t100k\t0','Áo\tHết hàng','Áo\t100\t1\t1\t2']) {
    input(id('pasteData'),value);assert.ok(id('pasteApply').disabled,value);
    assert.equal(read().length,2);
  }
});

test('one-off pricing inside a paste preview does not reprice the bill or commit a cancelled choice',async t=>{
  const {d,id,input,w,read,line}=await openApp(t);
  const choose=value=>{
    id('pastePrice').value=value;
    id('pastePrice').dispatchEvent(new w.Event('change'));
  };
  input(line().cost,'99k');input(line().price,'135k');
  const data='Áo\t120k\t2\nIn số\t40k\t1\t59k';
  id('pasteOrder').click();input(id('pasteData'),data);
  assert.match(id('pasteInfo').textContent,/1 dòng chưa có giá/);
  choose('2');
  assert.match(id('pasteInfo').textContent,/539.000 đ/);
  choose('1.5');
  assert.match(id('pasteInfo').textContent,/419.000 đ/);
  id('pasteCancel').click();
  assert.equal(read().length,1);
  assert.equal(id('entryAuto').checked,false);
  id('pasteOrder').click();
  assert.equal(id('pastePrice').value,'');
  input(id('pasteData'),data);choose('2');id('pasteApply').click();
  assert.deepEqual(Array.from(read(),r=>r.price),[135000,240000,59000]);
  assert.equal(id('entryAuto').checked,false);
  assert.equal(id('grand').textContent,'674.000 đ');
  d.querySelector('[data-rule="3"]').click();
  id('pasteOrder').click();
  assert.equal(id('pastePrice').value,'3');
  choose('');
  input(id('pasteData'),'Sọc\t30k');id('pasteApply').click();
  assert.equal(read()[3].price,0);
  assert.equal(id('entryAuto').checked,true);
});

function change(w,node,value){node.value=String(value);node.dispatchEvent(new w.Event('change',{bubbles:true}))}
function sampleRules(id){
  id('useBands').click();id('sampleBands').click();id('saveBands').click();
  assert.equal(id('bandsDialog').open,false);
  assert.equal(id('useBands').getAttribute('aria-pressed'),'true');
}
test('user-defined thresholds are inclusive at the start, exclusive at the end and protect manual overrides',async t=>{
  const {id,d,w,input,line,read}=await openApp(t);
  input(line().cost,'120k');
  id('useBands').click();
  assert.ok(id('saveBands').disabled);
  const band=i=>id('bandTable').children[i];
  input(band(0).querySelector('.band-value'),'1,75');
  id('addBand').click();
  input(band(1).querySelector('.band-lower'),'100k');
  change(w,band(1).querySelector('.band-op'),'plus');
  input(band(1).querySelector('.band-value'),'80k');
  assert.equal(id('tryPrice').textContent,'200.000 đ');
  assert.equal(id('tryProfit').textContent,'80.000 đ');
  input(id('tryCost'),'99.999');
  assert.equal(id('tryPrice').textContent,'174.999 đ');
  assert.equal(read()[0].price,0);
  id('saveBands').click();
  assert.equal(read()[0].price,200000);
  assert.equal(line().price.value,'200.000');
  for(const [cost,price] of [[100000,180000],[99999,174999],[120000,200000]]){
    input(line().cost,cost);assert.equal(read()[0].price,price);
    assert.equal(id('subtotal').textContent,price.toLocaleString('vi-VN')+' đ');
    assert.equal(id('grand').textContent,(Math.floor(price/1000)*1000).toLocaleString('vi-VN')+' đ');
  }
  input(line().price,'179k');input(line().cost,'70k');
  assert.equal(read()[0].price,179000);
  id('editBands').click();id('sampleBands').click();id('saveBands').click();
  assert.equal(read()[0].price,179000);
  id('addBottom').click();input(line(1).cost,'10k');input(line(1).price,'0');input(line(1).cost,'80k');
  assert.equal(read()[1].price,0);
  const old=w.snapshot();w.applyDraft(old);
  id('addBottom').click();input(line(2).cost,'200k');assert.equal(read()[2].price,300000);
  d.querySelector('[data-rule="2"]').click();
  assert.deepEqual(Array.from(read(),r=>r.price),[179000,0,400000]);
  assert.equal(read()[2].bandLink,undefined);
});
test('invalid or cancelled bands never change a sale, explicit rounding goes up',async t=>{
  const {id,d,w,input,line,read}=await openApp(t);
  id('useBands').click();id('sampleBands').click();
  const start=d.querySelectorAll('.band-lower')[1];
  for(const v of ['0','-200','40k','abc']){
    input(start,v);assert.equal(id('saveBands').disabled,true);
  }
  input(start,'10k');assert.equal(id('saveBands').disabled,false);
  input(d.querySelector('.band-value'),'0.5');assert.ok(id('saveBands').disabled);
  id('cancelBands').click();input(line().cost,'120k');assert.equal(read()[0].price,0);
  id('useBands').click();id('sampleBands').click();change(w,id('bandRound'),'9000');id('saveBands').click();
  assert.equal(read()[0].price,209000);
  const draft=w.snapshot();
  draft.fields.stockCommit='{}';w.applyDraft(draft);
  assert.ok(id('editBands').disabled);assert.ok(id('useBands').disabled);
  assert.equal(read()[0].price,209000);
});
test('fast entry supports inline syntax, group overrides, pasted lists, CNY and custom prices',async t=>{
  const {id,d,w,input,key,line,read}=await openApp(t);
  id('useBands').click();id('sampleBands').click();id('addBandGroup').click();
  input(id('bandGroupName'),'Patch');input(id('bandKeywords'),'patch, huy hiệu');
  input(d.querySelector('.band-value'),'16k');
  id('saveBands').click();
  input(id('oneLine'),'Áo Bayern 120k 2c');key(id('oneLine'));
  assert.deepEqual(Array.from(read(),r=>[r.name,r.price,r.qty]),[['Áo Bayern',200000,2]]);
  id('addBottom').click();input(line(1).name,'Huy hiệu C1 15k 3c');key(line(1).name);
  assert.equal(read()[1].price,31000);assert.equal(read()[1].qty,3);
  input(line(1).name,'Logo C1');assert.equal(read()[1].price,45000);
  change(w,line(1).tr.querySelector('.row-group'),'Patch');assert.equal(read()[1].price,31000);
  id('pasteOrder').click();assert.equal(id('pastePrice').value,'bands');
  input(id('pasteData'),'Áo đỏ 120k 2c\nPatch C1 15k 3c\nTên số Kroos 35k 1c\nÁo xanh\t2,5¥\t1\t98k');
  assert.equal(id('pastePreview').children.length,4);
  id('pasteApply').click();
  assert.deepEqual(Array.from(read(),r=>r.price),[200000,31000,200000,31000,70000,98000]);
  assert.equal(read()[5].cost,10250);
  id('v213Undo').click();assert.equal(read().length,2);
});
test('thousands is opt-in, applies just once, and preserves VND, decimal CNY, quantities and manual prices',async t=>{
  const {id,input,line,read}=await openApp(t);
  sampleRules(id);
  id('thousandMode').click();
  line().cost.focus();
  for(const n of ['1','12','120']){input(line().cost,n);assert.equal(line().cost.value,n)}
  assert.equal(read()[0].price,200000);assert.equal(read()[0].cost,120000);
  line().price.focus();assert.equal(line().cost.value,'120.000');
  assert.equal(line().price.value,'200');input(line().price,'211,5');
  line().qty.focus();assert.equal(line().price.value,'211.500');
  input(line().qty,'3');assert.equal(read()[0].qty,3);
  input(line().cost,'130k');assert.equal(read()[0].price,211500);
  id('addBottom').click();line(1).cny.click();input(line(1).cost,'2,5');assert.equal(read()[1].cost,10250);
  assert.equal(read()[1].price,30750);
  id('thousandMode').click();input(line().cost,'120');assert.equal(read()[0].cost,120);
});
test('customer view and text include amounts paid but exclude cost and profit',async t=>{
  const {id,input,w,line}=await openApp(t);let copied='';
  Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async v=>{copied=v}}});
  sampleRules(id);input(line().name,'Áo Bayern');input(line().cost,'120k');input(line().qty,'2');
  input(id('paidAmount'),'50k');
  id('hideCosts').click();
  const counter=id('counterDisplay');
  assert.equal(counter.open,true);assert.match(counter.textContent,/400.000 đ/);
  assert.match(counter.textContent,/350.000 đ/);
  assert.doesNotMatch(counter.textContent,/120.000|[Vv]ốn|[Ll]ãi|160.000/);
  id('showCosts').click();assert.equal(counter.open,false);
  await id('copyText').onclick();
  assert.match(copied,/400.000 đ/);assert.match(copied,/350.000 đ/);
  assert.doesNotMatch(copied,/120.000|[Vv]ốn|[Ll]ãi|160.000/);
});
test('fixed quick prices, deletion shortcut, undo, missing images, unresolved formulas and bulk changes',async t=>{
  const {id,d,input,line,read,w}=await openApp(t);
  input(line().name,'Áo');input(line().cost,'120k');
  line().tr.querySelector('.more-prices button').click();
  assert.equal(read()[0].price,150000);
  input(line().cost,'130k');assert.equal(read()[0].price,160000);
  sampleRules(id);assert.equal(read()[0].price,160000);
  const alt=(f,code)=>f.dispatchEvent(new w.KeyboardEvent('keydown',{altKey:true,code,bubbles:true,cancelable:true}));
  alt(line().name,'KeyN');assert.equal(read().length,2);
  input(line(1).name,'Patch');input(line(1).cost,'15k');assert.equal(read()[1].price,45000);
  input(line(1).cost,'');assert.ok(read()[1].bandError);
  assert.equal(w.BillV216.unresolved(read()).length,1);
  input(line(1).cost,'20k');assert.equal(read()[1].price,60000);
  alt(line(1).cost,'KeyX');assert.equal(read().length,1);
  id('v213Undo').click();assert.equal(read().length,2);
  const p=read();p[1]={...p[1],cost:140000};
  await w.billStudioApplyBulk218({rows:p,changes:1});
  assert.equal(read()[1].price,220000);
  assert.equal(id('grand').textContent,'380.000 đ');
});
test('duplicate order receives a fresh ID, no old payments or stock write and shows customer history',async t=>{
  const {id,d,w,input,line,read}=await openApp(t);
  input(id('customer'),'Khách mẫu');input(line().name,'Tên số');input(line().cost,'30k');input(line().price,'70k');
  change(w,id('orderStatus'),'paid');input(id('paidAmount'),'70k');
  await w.saveCurrent();
  const first=w.snapshot();
  id('savedBills').value=first.id;id('copyOrder').click();
  for(let i=0;i<120&&(w.snapshot().id===first.id||!d.querySelector('.sale-history button'));i++)await new Promise(r=>setTimeout(r,10));
  const other=w.snapshot();
  assert.notEqual(first.id,other.id);assert.notEqual(first.fields.code,other.fields.code);
  assert.equal(other.fields.customer,'Khách mẫu');assert.equal(other.fields.orderStatus,'waiting');
  assert.equal(other.fields.stockCommit,'');assert.equal(other.fields.paidAmount,'');assert.equal(other.fields.paymentLedger,'');
  assert.equal(other.rows[0].price,70000);assert.equal(other.rows[0].cost,30000);
  assert.match(d.querySelector('.sale-history').textContent,/Khách này/);
  input(line().cost,'39k');assert.match(d.querySelector('.sale-history').textContent,/Vốn tăng/);
  input(line().price,'80k');d.querySelector('.sale-history button').click();assert.equal(read()[0].price,70000);
});

test('pasted column pairs 30 photos, keeps manual price, reuses settings after reload and tracks a crossing',async t=>{
  const db=new IDBFactory();
  const a=await openApp(t,db);
  sampleRules(a.id);
  const draft=a.w.snapshot();
  draft.rows=Array.from({length:30},(_,i)=>({...draft.rows[0],id:i+1,image:'data:image/png;base64,AAAA',price:i===19?333333:0}));
  a.w.applyDraft(draft);a.id('pasteOrder').click();
  a.input(a.id('pasteData'),Array.from({length:30},(_,i)=>(i+1)*10+'k').join('\n'));
  assert.equal(a.id('pastePreview').children.length,30);
  a.id('pasteApply').click();
  assert.deepEqual([0,1,2,8,9,18,19,20,29].map(i=>a.read()[i].price),[30000,60000,60000,180000,180000,270000,333333,310000,400000]);
  await a.w.saveCurrent();
  const storage=JSON.parse(JSON.stringify(a.w.localStorage));
  const b=await openApp(t,db,storage);
  assert.equal(b.id('useBands').getAttribute('aria-pressed'),'true');
  assert.equal(b.read().length,30);assert.equal(b.read()[19].price,333333);
  b.input(b.line(9).cost,'200k');assert.equal(b.read()[9].price,300000);
  b.id('addBottom').click();b.input(b.line(30).cost,'8k');assert.equal(b.read()[30].price,32000);
});

test('falling prices are flagged at each boundary without silently raising the sale',async t=>{
  const {id,input}=await openApp(t);
  id('useBands').click();assert.equal(id('bandsError').textContent,'');
  id('sampleBands').click();
  assert.match(id('bandWarning').textContent,/3 mốc/);
  assert.match(id('bandTable').textContent,/giá bán giảm từ 199.998 đ xuống 180.000 đ/);
  input(id('tryCost'),'100k');assert.equal(id('tryPrice').textContent,'180.000 đ');
  assert.equal(id('saveBands').disabled,false);
  id('cancelBands').click();
});

// Trace canvas commands in jsdom so the checkout and real PNG path use identical layout code.
function traceBill(w) {
  const calls=[],photos=[],sizes=new Map([['portrait',[540,720]],['wide',[900,300]],['square',[512,512]]]);
  w.loadImage=async src=>{
    if(!src)return null;
    const [width,height]=sizes.get(src)||[256,256];
    return {src,width,height};
  };
  const ctx={
    measureText(s){return {width:[...String(s)].length*parseFloat(this.font.split(' ')[1])*.54}},
    fillText(value,x,y){calls.push({value,x,y,align:this.textAlign})},
    drawImage(img,x,y,width,height){photos.push({src:img.src,x,y,width,height,smooth:this.imageSmoothingEnabled})},
    fillRect(){},beginPath(){},roundRect(){},fill(){}
  };
  w.HTMLCanvasElement.prototype.getContext=()=>ctx;
  w.HTMLCanvasElement.prototype.toBlob=function(done,type){done({width:this.width,height:this.height,type})};
  return {calls,photos};
}
test('single photo export distributes customer fields, preserves image ratio and never prints cost',async t=>{
  const {w,id}=await openApp(t);
  const {calls,photos}=traceBill(w);
  const d=w.snapshot();
  Object.assign(d.fields,{shop:'Shop',customer:'Khách mẫu · 0900 000 000',code:'DEMO',date:'2026-12-25',orderStatus:'waiting'});
  Object.assign(d.rows[0],{image:'portrait',cost:12345,price:33000,qty:5});
  w.applyDraft(d);
  const out=await w.makeBill();
  assert.deepEqual(out,{width:1200,height:1200,type:'image/png'});
  const m=['Khách mẫu','0900 000 000','25/12/2026','Chờ thanh toán'].map(value=>calls.find(x=>x.value===value));
  assert.ok(m.every((item,i)=>item&&item.y===m[0].y&&(!i||item.x>m[i-1].x)));
  assert.equal(photos.length,1);
  assert.ok(Math.abs(photos[0].width/photos[0].height-3/4)<1e-10);
  assert.ok(photos[0].height>500);
  assert.ok(photos[0].x+photos[0].width<calls.find(x=>x.value==='ĐƠN GIÁ').x);
  assert.ok(calls.some(x=>x.value==='165.000 đ'));
  assert.ok(calls.every(x=>x.y<out.height&&!/12.345|vốn|lãi/i.test(x.value)));
  id('zoomPreview').click();assert.equal(id('previewImage').getAttribute('aria-pressed'),'true');
  id('zoomPreview').click();assert.equal(id('previewImage').getAttribute('aria-pressed'),'false');
});
test('wide photo spans the receipt and payment QR remains square with separate transfer details',async t=>{
  const {w}=await openApp(t);
  const {calls,photos}=traceBill(w);
  const d=w.snapshot();
  Object.assign(d.fields,{orderStatus:'deposit',paymentQR:'square',paymentInfo:'Thông tin mẫu',qrMode:'manual',paidAmount:'20.000'});
  Object.assign(d.rows[0],{image:'wide',name:'Sản phẩm ngang',price:50000,qty:1});
  w.applyDraft(d);
  const out=await w.makeBill(),[image,qr]=photos;
  assert.ok(image.width>=1000);
  assert.equal(image.width/image.height,3);
  assert.ok(image.y+image.height<calls.find(x=>x.value==='Sản phẩm ngang').y);
  assert.equal(qr.src,'square');assert.equal(qr.width,qr.height);assert.equal(qr.smooth,false);
  assert.ok(qr.y+qr.height<out.height);
  assert.ok(calls.find(x=>x.value==='Thông tin mẫu').x>qr.x+qr.width);
  assert.ok(calls.some(x=>x.value==='30.000 đ'));
  photos.length=calls.length=0;
  d.fields.orderStatus='paid';w.applyDraft(d);await w.makeBill();
  assert.equal(photos.length,1);assert.ok(!calls.some(x=>x.value==='Thông tin mẫu'));
});
test('multiple rows adapt to mixed photographs, discounts, paid amounts, long names and 100-line orders',async t=>{
  const {w}=await openApp(t);
  const {calls,photos}=traceBill(w);
  const d=w.snapshot();
  Object.assign(d.fields,{shop:'Cửa hàng '.repeat(7),code:'DH'+'A'.repeat(65),orderStatus:'deposit',paidAmount:'100.000',discount:'15000',shipping:'25000',note:'Ghi chú mẫu'});
  d.rows=[{id:1,name:'Mẫu '.repeat(12),image:'portrait',price:33000,qty:5},{id:2,name:'Sản phẩm 2',image:'square',price:65000,qty:2},{id:3,name:'Mẫu ngang',image:'wide',price:30000,qty:1}];
  w.applyDraft(d);
  const out=await w.makeBill();
  assert.equal(photos.length,3);assert.ok(photos[0].height>130);
  assert.ok(photos[1].y>=photos[0].y+photos[0].height);
  for(const s of ['Tạm tính','325.000 đ','Vận chuyển','Giảm giá','335.000 đ','100.000 đ','235.000 đ','Ghi chú mẫu'])assert.ok(calls.some(c=>c.value===s),s);
  assert.ok(calls.every(c=>c.x>=0&&c.x<=out.width&&c.y>0&&c.y<out.height));
  photos.length=calls.length=0;
  const rr=Array.from({length:100},()=>({image:'portrait',name:'',price:33000,qty:1}));
  const sheet=w.document.createElement('canvas');
  await w.drawOrderBill(sheet,rr,d.fields,{qty:100,grand:3300000},{known:true,due:3300000,paid:0});
  assert.ok(sheet.height<=16000);assert.equal(photos.length,100);
  assert.ok(photos.every(p=>p.y+p.height<sheet.height&&p.width/p.height===.75));
  assert.ok(!calls.some(c=>c.value==='SẢN PHẨM'));
});

test('compact two-line header keeps multi-product bills in one PNG with the original row heights and amounts',async t=>{
  const {w}=await openApp(t);
  const {calls,photos}=traceBill(w),d=w.snapshot();
  Object.assign(d.fields,{shop:'ĐHL SPORTS',code:'DH25122600012345',customer:'Minh Anh · 0900 000 000',date:'2026-12-25',orderStatus:'waiting'});
  for(const count of [5,12,30]){
    calls.length=photos.length=0;
    d.rows=Array.from({length:count},(_,i)=>({id:i+1,image:'portrait',name:'',qty:2,price:33000,cost:12345}));
    w.applyDraft(d);
    const out=await w.makeBill();
    const rowHeight=count===5?242:208;
    assert.equal(out.type,'image/png');
    assert.equal(out.width,1200);
    assert.equal(out.height,154+68+rowHeight*count+88+164+54);
    const item=s=>calls.find(c=>c.value===s);
    const brand=['ĐHL SPORTS','BILL ĐƠN HÀNG','Mã đơn  DH25122600012345'].map(item);
    assert.ok(brand.every(c=>c&&Math.abs(c.y-brand[0].y)<8));
    const info=['Minh Anh','0900 000 000','25/12/2026','Chờ thanh toán'].map(item);
    assert.ok(info.every((c,i)=>c&&c.y===info[0].y&&(!i||c.x>info[i-1].x)));
    assert.ok(info[0].y>brand[0].y&&info[0].y<item('ẢNH SẢN PHẨM').y);
    assert.equal(photos.length,count);
    assert.ok(photos.every((p,i)=>p.height===rowHeight-28&&p.width/p.height===.75&&p.y===photos[0].y+i*rowHeight));
    assert.equal(calls.filter(c=>c.value==='66.000').length,count);
    assert.equal(calls.filter(c=>c.value==='TỔNG THANH TOÁN').length,1);
    assert.ok(item((count*66000).toLocaleString('vi-VN')+' đ'));
    assert.ok(!item('12.345'));
  }
});
test('long header fields wrap above products and empty customer or shop fields leave no dangling labels',async t=>{
  const {w}=await openApp(t);
  const {calls}=traceBill(w),d=w.snapshot();
  Object.assign(d.fields,{shop:'Cửa hàng ĐHL SPORTS '.repeat(3),code:'DH'+'7'.repeat(60),customer:'Đội bóng '.repeat(8)+'· 0900 000 000',date:'2026-12-25',orderStatus:'deposit',paidAmount:'50000'});
  d.rows=[1,2].map(id=>({id,name:'Mẫu '+id,qty:1,price:50000,image:'wide'}));
  w.applyDraft(d);await w.makeBill();
  const lookup=s=>calls.find(c=>c.value===s);
  assert.ok(lookup('0900 000 000').y>lookup('25/12/2026').y);
  assert.ok(lookup('0900 000 000').y<lookup('SẢN PHẨM').y);
  assert.equal(calls.filter(c=>/7{2}/.test(c.value)).map(c=>c.value).join('').replace(/[^7]/g,'').length,60);
  calls.length=0;
  Object.assign(d.fields,{shop:'',customer:'',code:''});
  w.applyDraft(d);await w.makeBill();
  assert.ok(!calls.some(c=>/Khách|Mã đơn|^·$/.test(c.value)));
  assert.equal(lookup('BILL ĐƠN HÀNG').x,lookup('Ngày').x);
  assert.ok(lookup('Đã cọc').x>lookup('Ngày').x);
});

const directoryFixtures=[
  {id:'one',name:'Đỗ Minh Anh',phone:'0900 111 222',note:'NỘI BỘ'},
  {id:'two',name:'Hà My',phone:'+84 900 333 444',note:''},
  {id:'three',name:'Hà My',phone:'0900 333 888',note:''},
];
async function seedDirectory(w){
  await w.eval("saveExtras({...extras,customers:"+JSON.stringify(directoryFixtures)+"})");
}
test('address book and checkout find Vietnamese names and phone fragments without silently linking a contact',async t=>{
  const {w,id,input,d,line}=await openApp(t);
  await seedDirectory(w);
  input(line().price,'60k');
  id('customer').focus();
  assert.equal(id('entryMatches').children.length,3);
  for(const word of ['do minh','111222','+84 900 111 222','anh 222']){
    input(id('customer'),word);
    assert.equal(id('entryMatches').children.length,1,word);
    assert.equal(id('customerRef').value,'');
    assert.match(id('entryMatches').textContent,/Đỗ Minh Anh/);
    assert.doesNotMatch(id('entryMatches').textContent,/NỘI BỘ/);
  }
  id('entryMatches').firstChild.click();
  assert.equal(id('customerRef').value,'one');
  assert.equal(id('chosenBuyer').hidden,false);
  id('pickCustomer').click();
  assert.equal(id('customerDialog').open,true);
  assert.equal(id('advancedWorkspace').hidden,true);
  input(id('customerSearch'),'ha my');
  assert.equal(d.querySelectorAll('.buyer-select').length,2);
  input(id('customerSearch'),'0900333444');
  assert.equal(d.querySelectorAll('.buyer-select').length,1);
  d.querySelector('.buyer-select').click();
  assert.equal(id('customerRef').value,'two');
  assert.equal(id('customerDialog').open,false);
  assert.ok(id('customerPanel').contains(id('customerBook')));
  id('unselectBuyer').click();
  assert.equal(id('customerRef').value,'');assert.equal(id('customer').value,'');
  assert.equal(id('grand').textContent,'60.000 đ');
});
test('paste, save and link a customer in checkout, reload the draft and keep private notes off the receipt',async t=>{
  const db=new IDBFactory(),{w,id,input,line}=await openApp(t,db);
  input(line().name,'Mẫu áo');input(line().price,'90k');
  const paste=new w.Event('paste',{bubbles:true,cancelable:true});
  Object.defineProperty(paste,'clipboardData',{value:{getData:()=>'Minh Anh\n0900 222 333',items:[]}});
  id('customer').dispatchEvent(paste);
  assert.equal(paste.defaultPrevented,true);
  assert.equal(id('customer').value,'Minh Anh · 0900 222 333');
  id('saveCustomerFromBill').click();
  assert.equal(id('cName').value,'Minh Anh');assert.equal(id('cPhone').value,'0900 222 333');
  input(id('cNote'),'Chỉ giao buổi chiều');
  await id('customerSave').onclick();
  assert.ok(id('customerRef').value);assert.equal(id('customerDialog').open,false);
  const {w:again,id:next}=await openApp(t,db);
  assert.equal(next('customerRef').value,id('customerRef').value);
  assert.equal(next('chosenBuyer').hidden,false);
  assert.equal(again.eval('extras.customers[0].note'),'Chỉ giao buổi chiều');
  const {calls}=traceBill(again);await again.makeBill();
  assert.ok(calls.some(c=>c.value==='Minh Anh'));
  assert.ok(calls.some(c=>c.value==='0900 222 333'));
  assert.ok(!calls.some(c=>/giao buổi chiều/.test(c.value)));
  next('saveCustomerFromBill').click();
  next('cName').value='Minh Anh mới';
  await next('customerOnly').onclick();
  assert.equal(next('customer').value,'Minh Anh · 0900 222 333');
  assert.equal(again.eval('extras.customers[0].name'),'Minh Anh mới');
  assert.equal(again.eval('extras.customers.length'),1);
});
test('duplicate numbers suggest existing customers, while cancelling and saving only leave the order unchanged',async t=>{
  const {w,id,d,input}=await openApp(t);
  await seedDirectory(w);
  input(id('customer'),'Mua tại quầy');
  id('saveCustomerFromBill').click();
  input(id('cPhone'),'+84 900 111 222');
  assert.ok(id('customerSave').disabled&&id('customerOnly').disabled);
  assert.match(id('bookDuplicate').textContent,/Đỗ Minh Anh/);
  await id('customerSave').onclick();assert.equal(w.eval('extras.customers.length'),3);
  id('customerClear').click();id('bookClose').click();
  assert.equal(id('customer').value,'Mua tại quầy');
  id('pickCustomer').click();id('bookAdd').click();
  input(id('cName'),'Khách mới');
  await id('customerOnly').onclick();
  assert.equal(w.eval('extras.customers.length'),4);
  assert.equal(id('customer').value,'Mua tại quầy');
  id('bookAdd').click();input(id('cName'),'Tên khác');input(id('cPhone'),'0900333444');
  d.querySelector('#bookDuplicate button').click();
  assert.equal(id('customerRef').value,'two');
  assert.equal(w.eval('extras.customers.length'),4);
});
test('customer profiles separate same-name buyers and keep old bills intact on delete',async t=>{
  const {w,id,d,input,line}=await openApp(t);
  await seedDirectory(w);
  input(id('customer'),'Hà My');
  input(line().name,'Mẫu 1');input(line().price,'120k');
  const previous=w.snapshot();
  await w.saveCurrent();
  const next=w.newDraft();next.fields.customer='Hà My · 0900 333 888';next.fields.customerRef='three';
  Object.assign(next.rows[0],{name:'Mẫu 2',price:80000,qty:1});
  await w.persist(next);w.applyDraft(next);
  id('pickCustomer').click();input(id('customerSearch'),'3888');
  await d.querySelector('.buyer-profile').onclick();
  assert.equal(id('customerHistory').children.length,1);
  assert.match(id('historyInfo').textContent,/80\.000 đ/);
  assert.doesNotMatch(id('historyInfo').textContent,/120\.000/);
  w.confirm=()=>false;await id('bookRemove').onclick();
  assert.equal(w.eval('extras.customers.length'),3);
  w.confirm=()=>true;await id('bookRemove').onclick();
  assert.equal(w.eval('extras.customers.length'),2);
  assert.equal(id('customer').value,next.fields.customer);
  assert.equal((await w.getRecord('bill:'+previous.id)).fields.customer,'Hà My');
});
test('the management tab retains the address book and debt controls, and bills sort recently used contacts first',async t=>{
  const {w,id,d,input,line}=await openApp(t);
  await seedDirectory(w);
  input(line().name,'Đơn mẫu');input(line().price,'36k');
  id('pickCustomer').click();input(id('customerSearch'),'3888');
  d.querySelector('.buyer-select').click();
  await w.saveCurrent();
  const next=w.newDraft();await w.persist(next);w.applyDraft(next);
  id('v220ToolsToggle').click();id('tools-tab-customers').click();
  assert.ok(id('tools-customers').contains(id('v21DebtList')));
  assert.ok(id('tools-customers').contains(id('customerList')));
  for(let i=0;i<50&&!d.querySelector('.buyer-select').textContent.includes('888');i++)await new Promise(r=>setTimeout(r,10));
  assert.match(d.querySelector('.buyer-select').textContent,/888/);
  id('bookSort').value='alpha';id('bookSort').onchange();
  assert.match(d.querySelector('.buyer-select').textContent,/Đỗ Minh Anh/);
  assert.equal(id('customer').value,'');
});
