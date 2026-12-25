'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync}=require('node:child_process');
const dir=path.join(__dirname,'.shop-image-tools');
function getSharp(build) {
  if (build && (process.env.RENDER || process.env.RENDER_SERVICE_ID)) {
    fs.mkdirSync(dir,{recursive:true});
    // The two static builds and the API skip automatic dependency installation.
    // Install only at build time in a directory outside both public trees.
    execFileSync('npm',['install','--prefix',dir,'--no-audit','--no-fund','--ignore-scripts',
      '--no-save','--package-lock=false','--include=optional','sharp@0.34.5'],
      {timeout:100000,stdio:'inherit',env:{PATH:process.env.PATH,HOME:process.env.HOME,
        npm_config_fetch_retries:'1'}});
  }
  const sharp=require(fs.existsSync(path.join(dir,'node_modules/sharp'))?path.join(dir,'node_modules/sharp'):'sharp');
  sharp.concurrency(1);sharp.cache({memory:12,files:0,items:40});
  return sharp;
}
const qualities={160:74,384:78,800:82};
async function resize(sharp,bytes,width) {
  if(!Object.hasOwn(qualities,width))return;
  const source=sharp(bytes,{limitInputPixels:36000000,failOn:'error'});
  const info=await source.metadata();
  if((info.pages||1)>1||!info.width||!info.height)return;
  const result=await source.rotate().resize({width,height:width,fit:'inside',withoutEnlargement:true})
    .webp({quality:qualities[width],effort:2}).toBuffer();
  return result.length<bytes.length ? result : undefined;
}
module.exports={getSharp,resize,qualities};
