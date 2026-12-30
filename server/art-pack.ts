import { unzipSync, zipSync } from "fflate";
import sharp from "sharp";

export function designName(stem:string) {
  return stem.replace(/_dhlstores\.com$/i,"").replace(/^M?\d+[ _-]+/i,"")
    .replace(/^(?:WC\d{4}|VN2627|Bundesliga|EURO\d{4})_/i,"").replaceAll("_"," ").trim().slice(0,110);
}
// In a folder-based pack every top-level directory must represent exactly one design.
// Flatten only exact folder/filename matches and never write paths from a ZIP to disk.
function folderAsset(name:string) {
  const match=/^([^/\\]+)\/([^/\\]+)\.(svg|pdf|eps|png|webp|jpe?g)$/i.exec(name);
  return match && match[1]===match[2] && !/^[. ]|[. ]$/.test(match[1]) && match[1].length<=100 ? match[1] : undefined;
}
export function splitArtwork(zip:Uint8Array) {
  let sum=0, count=0;
  const names=new Set<string>();
  const entries=unzipSync(zip,{filter(e) {
    if(e.name.endsWith("/") || e.name==="README.txt") return false;
    const name=e.name.normalize("NFC").toLowerCase();
    if(names.has(name)||/[\x00-\x1f]/.test(name)||(!folderAsset(e.name) && (/[/\\]/.test(name) || !/^m?\d{1,4}[- _].+\.(?:svg|eps|pdf|png|jpe?g|webp)$/i.test(name))))
      throw Error("ZIP cần các hình đánh số hoặc mỗi hình một thư mục cùng tên. Không dùng tệp trùng hay tài liệu nội bộ.");
    names.add(name);
    if(++count>750 || e.originalSize>24000000 || (sum+=e.originalSize)>110000000) throw Error("ZIP quá lớn.");
    return true;
  }});
  const designs=new Map<number,{stem:string;files:Record<string,Uint8Array>;ext:Set<string>}>();
  const folders=[...new Set(Object.keys(entries).map(folderAsset).filter((s):s is string=>!!s))].sort();
  if(folders.length && Object.keys(entries).some(n=>!folderAsset(n))) throw Error("Không trộn file rời và thư mục.");
  for (const [path,bytes] of Object.entries(entries)) {
    const folder=folderAsset(path);
    const name=folder ? String(folders.indexOf(folder)+1).padStart(2,"0")+"_"+path.slice(folder.length+1) : path;
    const stem=name.slice(0,name.lastIndexOf(".")), ext=name.slice(name.lastIndexOf(".")+1).toLowerCase();
    const n=Number(/^M?(\d+)/i.exec(stem)?.[1]);
    const group=designs.get(n)??{stem,files:{},ext:new Set<string>()};
    if(!n || stem!==group.stem || !bytes.length || group.ext.has(ext)) throw Error("Số thứ tự hoặc định dạng trùng giữa hai mẫu.");
    group.ext.add(ext);
    group.files[name]=bytes;
    designs.set(n,group);
  }
  if(!designs.size || designs.size>250)throw Error("Kiểm tra số lượng hình.");
  return [...designs].sort(([a],[b])=>a-b).map(([index,group])=>{
    const {stem,files,ext}=group;
    const source=Object.keys(files).find(f=>/\.(png|jpe?g|webp)$/i.test(f)) || Object.keys(files).find(f=>/\.svg$/i.test(f));
    if(!source) throw Error("Thiếu SVG hoặc ảnh xem trước cho hình "+index);
    if(/\.svg$/i.test(source)) validateVector(files[source]);
    return {index, name:designName(stem), formats:[...ext].sort().join(", "), image:files[source],
      zip:zipSync(files,{level:5})};
  });
}

function validateVector(source:Uint8Array) {
  const svg=Buffer.from(source).toString("utf8");
  if(!/<svg\b/i.test(svg)||/<(?:script|image|foreignObject|!DOCTYPE)|@import|(?:href\s*=\s*["']|url\(\s*["']?)(?!#)/i.test(svg))
    throw Error("SVG có nội dung ngoài phạm vi hình vector.");
}

// Keep the wordmark independent of system fonts. Its two tones work on light
// and dark artwork. Only the public rendition receives the overlay.
export const previewSize=1440;
const watermark=Buffer.from(`<svg width="1440" height="1440" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
  <defs><path id="dhl" fill="none" stroke-linejoin="round" d="
    M0 0V40H10C36 40 36 0 10 0Z M42 0V40M42 20H68M68 0V40 M84 0V40H109
    M161 5C153 -4 136 0 136 10S162 19 162 30S143 44 135 35
    M173 0H203M188 0V40 M227 0C207 0 207 40 227 40S247 0 227 0Z
    M256 40V0H270C288 0 288 21 270 21H256M268 21L283 40
    M323 0H297V40H323M297 20H320 M362 5C354 -4 337 0 337 10S363 19 363 30S344 44 336 35"/>
    <g id="mark" transform="translate(-182 -20)">
      <use xlink:href="#dhl" stroke="#fff" stroke-opacity=".42" stroke-width="11"/>
      <use xlink:href="#dhl" stroke="#0c2036" stroke-opacity=".37" stroke-width="7"/>
    </g>
  </defs>
  <g transform="translate(720 720) rotate(-22)">
    <use xlink:href="#mark" transform="scale(1.55)"/>
    <use xlink:href="#mark" transform="translate(-215 -383)"/>
    <use xlink:href="#mark" transform="translate(215 383)"/>
  </g>
</svg>`);

export async function designThumbnail(source:Uint8Array) {
  const options={limitInputPixels:60_000_000};
  const meta=await sharp(source,options).metadata();
  const longest=Math.max(meta.width,meta.height);
  if(!longest || !["svg","png","jpeg","webp"].includes(meta.format)) throw Error("Thiếu hình gốc.");
  // Render vectors at the target density before resizing. Never enlarge a tiny thumbnail.
  const vector=meta.format==="svg";
  if(vector) validateVector(source);
  if(!vector && longest<960) throw Error("Ảnh gốc dưới 960 px. Hãy dùng SVG hoặc ảnh lớn hơn.");
  const size=vector?previewSize:Math.min(previewSize,longest);
  let density=72;
  if(vector && longest<size) {
    // libvips can scale SVG physical units twice. Probe only the header so a
    // 70 mm crest never gets decoded to a multi-thousand-pixel intermediate.
    const sample=await sharp(source,{...options,density:144}).metadata();
    const scale=Math.max(sample.width,sample.height)/longest;
    const factor=scale>3?Math.sqrt(size/longest):size/longest;
    density=Math.min(100000,Math.ceil(72*factor*1.03));
  }
  const stamp=size===previewSize?watermark:await sharp(watermark).resize(size).png().toBuffer();
  // On six-up production sheets show one native-size detail above the
  // complete strip. The original PNG and its transparent margins stay intact.
  if(meta.format==="png" && meta.width===6555 && [319,945].includes(meta.height) && meta.hasAlpha) {
    const sourceImage=sharp(source,options);
    const gap=await sourceImage.clone().extract({left:945,top:0,width:177,height:meta.height}).extractChannel(3).raw().toBuffer();
    if(!gap.some(Boolean)) {
      const detail=await sourceImage.clone().extract({left:0,top:0,width:945,height:meta.height}).png().toBuffer();
      const sheet=await sourceImage.resize(1320).png().toBuffer();
      return sharp({create:{width:size,height:size,channels:3,background:"#dfe3e9"}})
        .composite([{input:detail,left:247,top:590-Math.floor(meta.height/2)},
          {input:sheet,left:60,top:1180},{input:stamp}])
        .webp({lossless:true,effort:3}).toBuffer();
    }
  }
  return sharp(source,{...options,density}).resize(size,size,{fit:"contain",background:"#dfe3e9"})
    .flatten({background:"#dfe3e9"}).composite([{input:stamp}])
    .webp({lossless:true,effort:3}).toBuffer();
}
