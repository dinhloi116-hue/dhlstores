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
  const context={assert,URL,crypto:require('node:crypto').webcrypto,window:{},location:new URL('https://example.test/'),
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
    // The exact SKU is first on entry. Subsequent selections must not move the list under the finger.
    const picked=qt?b:first('MD003');
    start(picked,'buy',true);
    const firstShown=()=>skuPanel(focusItem).match(/class="sku-choice" data-item="([^"]+)"/)[1];
    assert.equal(firstShown(),picked.id);
    pick(family(picked).find(x=>x.id!==picked.id));
    assert.equal(firstShown(),picked.id);
    assert.equal(items().length,2);
    assert(row(picked,true).includes(esc(picked.title)));
    assert(row(picked,true).includes(esc(short(picked))));
    assert(cardCaption('A long handmade gift with ribbons and many other details for occasions').length<=42);

    const sample=(id,price,model='Red')=>({id,price,stock:5,model,title:'Product '+id,
      name:'Product '+id+' · '+model,sku:id,shortName:model,parent:id,qty:1});
    const base=sample('priced',49000),ask=sample('ask',null),extra=sample('extra',qt?9000:29000);
    const alt={...sample('color',extra.price,'Blue'),parent:extra.parent};
    const activePolicy={shipping:qt?25000:20000,freeAbove:50000,discountFrom:3,discountPercent:10};
    source={policy:activePolicy,products:[],hidden:['hidden']};
    list.splice(0,list.length,base,ask,extra,alt,sample('hidden',3000),{...sample('zero',2000),stock:0});
    mode='cart';multi=false;ignored.clear();values={priced:1,ask:1};coupon=null;
    const split=splitOrder(billedLines());
    assert.equal(split.priced.length,1);assert.equal(split.ask.length,1);
    assert(askMessage(split.ask).message.includes('Product ask · Red'));
    assert(!askMessage(split.ask).message.includes('priced'));
    assert.equal(sum(split.priced).count,1);
    assert.equal(sum(split.priced).rate,0);
    sheet.querySelector=()=>({value:''});
    const pricedOnly=order();
    assert.equal(pricedOnly.rows.length,1);
    assert.equal(pricedOnly.rows[0].id,'priced');
    assert(!pricedOnly.message.includes('Product ask'));
    assert.equal(pricedOnly.q.count,1);
    const cartMarkup=cartRows();
    assert(cartMarkup.includes('Product priced')&&cartMarkup.includes('Product ask'));
    const deal=()=>shippingChoice(split.priced,sum(split.priced),'color');
    if(en){
      assert.equal(deal(),undefined);
    }else{
      assert.equal(deal().item.id,'color');
      assert.equal(deal().variants.length,2);
      assert.equal(deal().after.shipping,0);
      assert.equal(deal().after.total,qt?58000:78000);
      assert.equal(deal().saving,qt?16000:-9000);
      assert.equal(shippingChoice([base],sum([{...base,price:51000}])),undefined);
      assert.equal(shippingChoice([base],sum([base]),'hidden').item.id,'extra');
      alt.stock=0;assert.equal(deal().item.id,'extra');
      extra.stock=0;assert.equal(deal(),undefined);
      alt.stock=extra.stock=5;
      coupon={valid:true,percent:15,code:'TEST'};
      assert.equal(deal().after.total,Math.round((49000+extra.price)*.85));
      coupon=null;
      const stale={dataset:{offer:'color',cost:String(extra.price),total:'1'}};
      applyAddOn(stale);assert(!values.color);
      stale.dataset.total=String(deal().after.total);
      applyAddOn(stale);
      assert.equal(readCart().color,1);assert.equal(readCart().ask,1);
      assert.equal(sum(splitOrder(billedLines()).priced).total,qt?58000:78000);
      applyAddOn(stale);assert.equal(readCart().color,1);
    }
    values={ask:2};
    assert.equal(splitOrder(billedLines()).priced.length,0);
    assert(order().message.includes('Product ask · Red × 2'));

  `;
  vm.runInNewContext(source.replace('bridge();window.commonStoreMounted=true;',checks),context);
  console.log(shop,lang,'multi-SKU, cart, stock and pricing passed');
}
