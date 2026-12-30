import { unzipSync, zipSync } from "fflate";
import { colourFile, edition } from "../shared/file-editions";
import { stems } from "./sku-stems";

export function requiredFiles(parent:string,sku:string,base:string) {
  const vector=(name:string)=>[".svg",".pdf",".eps"].map(ext=>name+ext);
  if(colourFile(parent))return [...vector(sku),sku+"-EN.ttf",sku+"-VI.ttf"];
  if(parent==="GERMANY-2627-LEGENDS")return [...vector(sku),...vector(sku+"-NoLogo")];
  if(parent==="DHL-P-690001" || parent==="DHL-P-870001" || parent==="DHL-U17-QAT-2026" || parent==="DHL-LIGUE1-MCD")
    return [...vector(base),base+".png"];
  if(parent==="DHL-VL1-2627-THEPXANHNAMDINH")
    return [...vector(base),base===sku?sku+"-VI.ttf":"Thep-Xanh-Nam-Dinh-VLeague1-2026-27-VI_dhlstores.com.ttf"];
  if(parent==="DHL-DIGITAL-HW-CUTE-20" || parent==="LG-VOL01" || parent==="DESTELLOS-VOL01")return [base+".png"];
  if(parent==="DHL-DIGI-COPA2024-CAMPEON-01")return [base+".svg",base+".png",base+".cdr"];
  return vector(base);
}
function header(name:string,data:Uint8Array) {
  const head=Buffer.from(data.subarray(0,2048));
  switch(name.split(".").at(-1)){
    case "ttf":return head.readUInt32BE(0)===0x10000;
    case "svg":return /<svg[\s>]/i.test(head.toString("utf8"));
    case "pdf":return head.toString("ascii",0,5)==="%PDF-";
    case "eps":return head.includes("%!PS-Adobe");
    case "cdr":return head.toString("ascii",0,4)==="RIFF" && head.toString("ascii",8,11)==="CDR";
    case "png":return head.toString("hex",0,8)==="89504e470d0a1a0a";
    default:return false;
  }
}

// Repack only the exact allowed entries. Exclude paths, duplicate names,
// unsupported files, other editions, extra compressed payloads and previews.
export function checkedArchive(input:Uint8Array,parent:string,sku:string) {
  const known=edition(parent);
  const belongs=known?known.variants.some(v=>v.sku===sku):sku.startsWith(parent+"-");
  if(!/^[A-Z0-9-]+$/.test(sku) || !belongs || input.length>18_000_000)
    throw Error("Kiểm tra mã SKU và dung lượng ZIP tối đa 18 MB.");
  const options=[sku,stems[sku]].filter(Boolean).map(base=>requiredFiles(parent,sku,base));
  const sizes=new Map<string,number>();
  let total=0;
  try {
    const files=unzipSync(input,{filter:e=>{
      if(!options.some(set=>set.includes(e.name)) || sizes.has(e.name) || e.originalSize<20 ||
        e.originalSize>24_000_000 || (total+=e.originalSize)>60_000_000)throw Error();
      sizes.set(e.name,e.originalSize);
      return true;
    }});
    if(!options.some(set=>set.length===sizes.size && set.every(n=>sizes.has(n))) ||
      Object.entries(files).some(([n,b])=>b.length!==sizes.get(n) || !header(n,b)))throw Error();
    const bytes=zipSync(files,{level:3});
    if(bytes.length>24_000_000)throw Error();
    return {bytes,names:Object.keys(files)};
  } catch {
    throw Error("ZIP phải chứa riêng "+sku+" và đủ các tệp gốc hoặc tệp đặt tên như sau. "+options[0].join(" · "));
  }
}
