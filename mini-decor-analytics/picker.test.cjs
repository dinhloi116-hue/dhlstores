'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../mini-decor/chung/shop.js'),'utf8');
// Exercise the actual cart and picker functions with in-memory storage, without sending an order.
for(const shop of ['qt','md'])for(const lang of ['vi','en']){
  const store=new Map();
  const node=()=>({addEventListener(){},showModal(){},setAttribute(){},append(){},querySelectorAll:()=>[],querySelector:()=>({open:false})});
  const context={assert,URL,window:{},location:new URL('https://example.test/'),
    document:{addEventListener(){},currentScript:{dataset:{shop}},documentElement:{lang},createElement:node,body:node(),getElementById:()=>null,querySelectorAll:()=>[]},
    localStorage:{getItem:key=>store.get(key),setItem:(key,value)=>store.set(key,value)}};
  const checks=`
    mount=refresh=repaint=notify=revealSku=()=>{};
    assert(contactNumber().includes(qt?'865 463':'898 871'));
    assert(!contactNumber().includes('href='));
    const familyRows=family(first(qt?'den-hoa-lan':'GX-MOUSEPAD-V1'));
    const [a,b,c]=familyRows;
    start(a,'add');
    assert.equal(multi,true);
    assert.equal(items().length,0);
    assert.equal((choices().match(/class="sku-choice"/g)||[]).length,familyRows.length);
    assert(!choices().includes('data-multi'));
    pick(b);pick(c);pick(b);
    assert.equal(items().length,2);
    assert.equal(values[b.id],2);assert.equal(values[c.id],1);
    assert(!values[a.id]);
    assert.equal(sum(items()).rate,en?0:10);
    setQty(c.id,0);assert.equal(items().length,1);
    setQty(c.id,1);save();
    assert.equal(readCart()[b.id],2);assert.equal(readCart()[c.id],1);
    assert.equal(sheet.open,undefined);
    start(b,'buy',true);
    assert.equal(items().length,1);assert.equal(values[b.id],1);
    pick(a);assert.equal(items().length,2);
    start(a,'add');pick(a);pick(b);
    assert.equal(billedLines().reduce((n,row)=>n+row.qty,0),5);
    save(true);
    assert.equal(mode,'cart');assert.equal(multi,false);
    assert.equal(values[b.id],3);
    ignored.add(b.id);
    assert.equal(items().length,2);
    ignored.clear();
    if(qt){
      const custom=list.find(customMix),red=stemColors()[0];
      start(red,'add');pick(custom);pick(red);assert(missingMix());
      setMix(100);assert(!missingMix());
      assert.equal(values[red.id],1);
      assert(items().some(x=>x.mix&&x.mix[0]===100));
      save();
      assert(Object.keys(readCart()).some(id=>id.startsWith(custom.id+'-mix-')));
    }else{
      const one=first('MD009');
      add(one);assert.equal(readCart()[one.id],1);
      one.stock=1;add(one);assert.equal(readCart()[one.id],1);
      one.stock=0;start(one,'buy');assert.equal(items().length,0);
    }
  `;
  vm.runInNewContext(source.replace('bridge();window.commonStoreMounted=true;',checks),context);
  console.log(shop,lang,'multi-SKU, cart, stock and pricing passed');
}
