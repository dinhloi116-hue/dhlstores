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
async function openApp(t, database = new IDBFactory()) {
  const errors = [];
  const log = new VirtualConsole();
  log.on('jsdomError',e => errors.push(e.detail?.stack || e.message));
  log.on('error',e => errors.push(e?.stack || e));
  const page = new JSDOM(fs.readFileSync(path.join(__dirname,'index.html'),'utf8'), {
    url:'https://bill.test/', runScripts:'dangerously', resources:new AppFiles(), virtualConsole:log,
    beforeParse(w) {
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

test('mobile customer section prioritizes entry and keeps existing payments visible',async t=>{
  const {d,id,line,input,key}=await openApp(t);
  const info=id('customer').closest('section'), toggle=info.querySelector('.entry-shortcuts button');
  assert.equal(toggle.getAttribute('aria-expanded'),'false');toggle.click();
  assert.ok(info.classList.contains('entry-expanded'));toggle.click();
  key(id('customer'));assert.equal(d.activeElement,line().name);
  input(id('paidAmount'),'50k');
  assert.ok(info.classList.contains('entry-payment-active'));
  assert.ok(toggle.hidden);
});
