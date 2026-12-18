import fs from 'node:fs';
const origin='https://si-dhlsports.miudecor0412.chatgpt.site';
const html=await (await fetch(origin)).text();
const raw=html.split('const products=')[1];
let products;
for(let i=raw.indexOf(']');i>=0;i=raw.indexOf(']',i+1)){if(![';',',','\n'].includes(raw[i+1]))continue;try{products=JSON.parse(raw.slice(0,i+1));break}catch{}}
if(!products)throw Error('Missing catalog')
for(const name of ['const variantImage=', 'const price=', 'function catalog(){','const variantPath=']) console.log('CODE',html.slice(html.indexOf(name),html.indexOf(name)+1150).replace(/\s+/g,' '));
console.log('FIELDS',JSON.stringify(products.map(p=>[p.id,p.image.slice(0,70),p.options?.length,p.rateKeys?.[0]])));
if(!fs.existsSync('public/index.html'))throw Error('Awaiting storefront')