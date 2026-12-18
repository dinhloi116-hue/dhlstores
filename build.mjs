import fs from 'node:fs';
const origin='https://si-dhlsports.miudecor0412.chatgpt.site';
const html=await (await fetch(origin)).text();
const raw=html.split('const products=')[1];
let products;
for(let i=raw.indexOf(']');i>=0;i=raw.indexOf(']',i+1)){if(![';',',','\n'].includes(raw[i+1]))continue;try{products=JSON.parse(raw.slice(0,i+1));break}catch{}}
if(!products)throw Error('Missing catalog')
console.log('INFO',products.length,Object.keys(products[0]).join(),JSON.stringify(products[0],(k,v)=>typeof v=='string'?v.slice(0,85):Array.isArray(v)?v.slice(0,1):v).slice(0,1500))
console.log('LIST',products.map(p=>p.id))
fs.writeFileSync('public/legacy.json',JSON.stringify(products));
const paths=new Set([...html.matchAll(/\/patch-image\/[\w-]+\/\d+/g)].map(x=>x[0]));
console.log('IMGS',paths.size,JSON.stringify(products.map(x=>[x.image,x.options.length,x.tiers,x.rates]).slice(0,3)).slice(0,1150));
console.log('FUNCS',html.split('\n').filter(l=>/patch-image|function .*([iI]mage|[cC]art|[pP]rice|[oO]rder|[cC]atalog|[hH]ome)|id="catalog"/.test(l)).map(x=>x.trim().slice(0,90)).join('|').slice(0,2400));
if(!fs.existsSync('public/index.html'))throw Error('Waiting for photos')