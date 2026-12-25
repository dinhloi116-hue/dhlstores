'use strict';
const fs=require('node:fs'),path=require('node:path');
const {getSharp,resize,qualities}=require('./shop-images.cjs');
module.exports=async folder=>{
  const sharp=getSharp(true), dir=folder==='mini-decor'?'images':'assets';
  const root=path.join(folder,dir);
  const skip=[],totals={160:0,384:0,800:0};
  const files=fs.readdirSync(root).filter(n=>/^[\w.-]+\.(?:jpe?g|png|webp)$/i.test(n));
  if(!files.length)throw Error('Missing image assets');
  const inputCount=files.length;
  let original=0;
  for(const width of Object.keys(qualities))fs.mkdirSync(path.join(folder,'thumb-v1',width,dir),{recursive:true});
  async function run(){
    while(files.length){
      const name=files.pop(),src='/'+dir+'/'+name;
      const bytes=fs.readFileSync(path.join(root,name));original+=bytes.length;
      for(const w of Object.keys(qualities)){
        let out;
        try{out=await resize(sharp,bytes,+w)}catch{}
        if(!out){skip.push(w+src);totals[w]+=bytes.length;continue}
        totals[w]+=out.length;
        fs.writeFileSync(path.join(folder,'thumb-v1',w,dir,name+'.webp'),out);
      }
    }
  }
  await Promise.all([run(),run()]);
  const missing=new Set(skip);
  const runtime=fs.readFileSync(path.join(__dirname,'photo-client.js'),'utf8')
    .replace('/*UNSIZED*/[]',JSON.stringify(skip.sort()));
  const tag='<script>'+runtime+'</script>';
  function pages(dir){
    for(const e of fs.readdirSync(dir,{withFileTypes:true})){
      const file=path.join(dir,e.name);
      if(e.isDirectory()){if(e.name!=='thumb-v1')pages(file);continue}
      if(!e.isFile()||!e.name.endsWith('.html'))continue;
      const html=fs.readFileSync(file,'utf8');
      const out=html.replace(/<head\b[^>]*>(?:\s*<meta\s+charset=[^>]*>)?/i,m=>m+tag)
        .replace(/<img\b[^>]*>/gi,m=>m.replace(/(\ssrc=["'])(\/images\/[\w.-]+\.(?:jpe?g|png|webp))(["'])/i,
          (_,a,raw,b)=>{
            const w=/galleryMain|fetchpriority=["']high/i.test(m)?800:/width=["']110/i.test(m)?160:384;
            if(missing.has(w+raw))return a+raw+b;
            return ' data-full-src="'+raw+'"'+a+'/thumb-v1/'+w+raw+'.webp'+b;
          }));
      if(html!==out)fs.writeFileSync(file,out);
    }
  }
  pages(folder);
  console.log('static-image-bytes',folder,JSON.stringify({files:inputCount,original,previews:totals,keptOriginal:skip.length}));
};
