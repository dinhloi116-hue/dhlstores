import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const app = read("public/app.js");
const part = (start,end) => app.slice(app.indexOf(start), app.indexOf(end));
function fixtures(en=false) {
  // The static site uses classic scripts. Load only the pure storefront and pricing functions.
  const api = Function("localStorage", [
    read("public/shop.js"),
    part("const $=", "$('lang').textContent"),
    part("function tiers(", "const tileCSS="),
    part("const nameA=", "function detail("),
    "return {basket,price,total,applyWholesale,shopSlides,coverShots,tierCaption,springState,shopBanner}"
  ].join("\n"))({lang:en?"en":"vi"});
  const shirts = JSON.parse(read("public/shirts.json")).reverse().map(p=>({...p,cat:1}));
  const [name] = JSON.parse(read("namesets.json"));
  const nameset = {...name,category:"name",cat:2,title:name.name,slug:name.id,
    models:name.options.map((title,i)=>({title,images:[name.gallery[i+1]]}))};
  const patch = {id:"PATCH-FIFA-CWC",slug:"PATCH-FIFA-CWC",cat:3,models:[{title:"FIFA",images:["fifa.webp"]}]};
  api.applyWholesale([...shirts,nameset,patch]);
  return {...api,shirts,nameset,patch};
}

test("Vietnam midnight rolls over to a greeting and then a regular storefront",()=>{
  const {springState}=fixtures();
  const cut=Date.parse("2027-02-05T17:00:00Z");
  assert.deepEqual(springState(cut-90061000).digits,["01","01","01","01"]);
  assert.deepEqual(springState(cut-1),{phase:"countdown",digits:["00","00","00","01"]});
  assert.equal(springState(cut).phase,"greeting");
  assert.equal(springState(cut+7*86400000).phase,"regular");
});
test("shirt collage and interleaved slides come from the catalog",()=>{
  const {shirts,shopSlides,coverShots,shopBanner}=fixtures();
  const slides=shopSlides(shirts);
  assert.ok(slides.length>=99);
  assert.notEqual(slides[0].p.slug, slides[1].p.slug);
  for(const i of [0,1]) {
    const shots=coverShots(i,slides);
    assert.equal(shots.length,3);
    assert.ok(shots.every(s=>slides.includes(s)));
    assert.match(shopBanner(i,"Retro",slides),/href="#retro"/);
  }
});
test("combined counts keep each wholesale group's own quantity breaks",()=>{
  const {shirts,patch,nameset,basket,total,price}=fixtures();
  const prices=p=>[1,2,9,10,19,20].map(n=>price(p,0,n));
  assert.deepEqual(prices(shirts[0]),[399000,359000,359000,319000,319000,319000]);
  assert.deepEqual(prices(shirts[1]),[369000,329000,329000,299000,299000,299000]);
  assert.deepEqual(prices(patch),[13000,9000,9000,9000,9000,7000]);
  assert.deepEqual(prices(nameset),[67000,45000,45000,45000,45000,34000]);
  basket.push({slug:shirts[0].slug,qty:1},{slug:nameset.slug,qty:3},{slug:patch.slug,qty:6});
  assert.equal(total(),10);
  assert.equal(price(shirts[0],0,total()),319000);
  assert.equal(price(patch,0,total()),9000);
});
test("preview uses the displayed model and quantity, in both languages",()=>{
  for (const en of [false,true]) {
    const {tierCaption,shopSlides,nameset,shirts}=fixtures(en);
    const shots=shopSlides([nameset]);
    const single=shots.find(s=>s.p.rateKeys[s.i]==="Số lẻ");
    assert.match(tierCaption(single),en?/20\+.*\$1\.04/:/20\+.*13\.000đ/);
    assert.match(tierCaption(shots[0]),en?/20\+.*\$2\.72/:/20\+.*34\.000đ/);
    assert.match(tierCaption(shopSlides(shirts)[0]),en?/10\+.*\$25\.52/:/10\+.*319\.000đ/);
  }
});
