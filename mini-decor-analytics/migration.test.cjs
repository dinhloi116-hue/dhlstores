'use strict';
const assert=require('node:assert/strict');
const http=require('node:http');
const {shops}=require('./shop-hosts.cjs');
const {route}=require('./catalog.cjs');
const qt=require('./qt-stats.cjs');
const request=global.fetch;
const img='1'.repeat(36)+'.jpg';
let count=0;
process.env.STORE_CATALOG_READER='local-test';
global.fetch=async(input,options)=>{
 const [,published,shop,what]=new URL(input).pathname.split('/');
 assert.equal(published,'published');
 if(what==='media'){count++;if(count===1)return new Response('',{status:503});return new Response(shop,{headers:{'content-type':'image/jpeg'}})}
 if(what==='check')return Response.json({valid:true,code:'TEST123',percent:12});
 return Response.json({shop,revision:1,products:[{images:['media/'+shop+'/'+img,'https://'+(shop==='qt'?'quynh-tho':'mini-decor')+'-bio.onrender.com/images/ex.jpg'] }],policy:{}});
};
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname.startsWith('/qt/')) return qt.handle(req,res,url);
 if(!(await route(req,res,url)))res.end();
});
server.listen(0,'127.0.0.1',async()=>{
 try{
 const root='http://127.0.0.1:'+server.address().port;
 for(let k of ['qt','md']){
   const url=root+'/store/'+k+'/';
   const origin=shops[k],other=shops[k==='qt'?'md':'qt'];
   const cat=await request(url+'catalog',{headers:{origin}});
   assert.equal(cat.headers.get('access-control-allow-origin'),origin);
   assert.equal((await cat.json()).products[0].images[1],origin+'/images/ex.jpg');
   const same=await request(url+'catalog?since=1',{headers:{origin}});
   assert.equal(same.status,204);assert.equal(await same.text(),'');
   assert.equal(same.headers.get('access-control-allow-origin'),origin);
   assert.equal(same.headers.get('cache-control'),'no-store');
   const changed=await request(url+'catalog?since=2',{headers:{origin}});
   assert.equal(changed.status,200);assert.equal((await changed.json()).revision,1);
   for(const [from,status] of [[origin,200],[other,405]]){
     const c=await request(url+'coupon',{method:'POST',headers:{origin:from,'content-type':'application/json'},body:JSON.stringify({code:'TEST123'})});
     assert.equal(c.status,status);if(status===200)assert.equal((await c.json()).percent,12);
   }
   for(let n=0;n<2;n++){
     const values=await Promise.all([1,2,3].map(async()=> (await request(url+'media/'+img)).text()));
     assert.deepEqual(values,[k,k,k]);
   }
 }
 assert.equal(count,3);
 const result=await request(root+'/qt/stats',{headers:{origin:shops.qt}});
 assert.equal((await result.json()).visitors,0);
 assert.equal(result.headers.get('access-control-allow-origin'),shops.qt);
 console.log('Shop origins, media isolation, retry, cache, built-in URLs, coupon and visitor tests OK');
 }finally{server.close();server.closeAllConnections()}
});