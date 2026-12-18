import fs from 'node:fs';
const origin='https://si-dhlsports.miudecor0412.chatgpt.site';
const res=await fetch(origin);const html=await res.text();
console.log('SHOP',res.status,html.length,html.match(/<title>.*?<\/title>/)?.[0],JSON.stringify([...html.matchAll(/(?:src|href)=["']([^"']{1,130})["']/g)].map(x=>x[1]).slice(0,35)));
console.log('ASSETS',JSON.stringify([...new Set(html.match(/\/[a-z0-9_-]+\/[a-z0-9._-]+/gi))].filter(x=>!x.includes('base64')).slice(0,20)));
console.log('DATA',html.split('\n').filter(l=>/fetch\(|const products|let products|const PRODUCTS|function renderCatalog|function renderHome/.test(l)).map(l=>l.trim().slice(0,105)).slice(0,20).join(' | '));
if(!fs.existsSync('public/index.html'))throw Error('Waiting for storefront');
