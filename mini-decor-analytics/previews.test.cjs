'use strict';
const assert=require('node:assert/strict');
const http=require('node:http');
const {getSharp}=require('../shop-images.cjs');
const {route}=require('./catalog.cjs');
const {shops}=require('./shop-hosts.cjs');
const realFetch=global.fetch;
async function test(){
  const sharp=getSharp(false);
  const original=await sharp({create:{width:970,height:1024,channels:3,background:'#ebd6c2'}}).png().toBuffer();
  let n=0;
  const fn='a'.repeat(36)+'.png';
  process.env.STORE_CATALOG_READER='mock';
  global.fetch=async url=>{
    const [,,shop,op]=new URL(url).pathname.split('/');
    if(op==='catalog')return Response.json({shop,revision:1,policy:{},products:shop==='qt'?[{images:['media/qt/'+fn]}]:[]});
    n++;return new Response(original,{headers:{'content-type':'image/png'}});
  };
  const server=http.createServer((req,res)=>route(req,res,new URL(req.url,'http://localhost')));
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  try {
    const get=(shop,size,extra={})=>realFetch('http://127.0.0.1:'+server.address().port+'/store/'+shop+'/media/'+fn+size,{headers:{origin:shops.qt,...extra}});
    for(const size of [160,384,800]){
      const res=await get('qt','?w='+size);
      assert.equal(res.status,200);
      assert.equal(res.headers.get('content-type'),'image/webp');
      assert.equal(res.headers.get('access-control-allow-origin'),shops.qt);
      const data=Buffer.from(await res.arrayBuffer());
      assert(data.length<original.length);
      const info=await sharp(data).metadata();
      assert.equal(info.height,size);assert(info.width<size);
      assert.equal((await get('qt','?w='+size,{'if-none-match':res.headers.get('etag')})).status,304);
    }
    const hidden=await get('md','?w=384');
    assert.equal(hidden.status,404);assert.equal(hidden.headers.get('access-control-allow-origin'),null);
    for(const suffix of ['','?w=999','?w=__proto__'])assert.deepEqual(Buffer.from(await (await get('qt',suffix)).arrayBuffer()),original);
    assert.equal(n,1);
    console.log('Resizing, original preservation, shop isolation and 304 cache test OK');
  }finally{global.fetch=realFetch;server.close();server.closeAllConnections()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
