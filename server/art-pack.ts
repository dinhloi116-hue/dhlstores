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
    if(/\.svg$/i.test(source)){
      const svg=Buffer.from(files[source]).toString("utf8");
      if(!/<svg\b/i.test(svg)||/<(?:script|image|foreignObject|!DOCTYPE)|@import|(?:href\s*=\s*["']|url\(\s*["']?)(?!#)/i.test(svg))
        throw Error("SVG có nội dung ngoài phạm vi hình vector.");
    }
    return {index, name:designName(stem), formats:[...ext].sort().join(", "), image:files[source],
      zip:zipSync(files,{level:5})};
  });
}

export async function designThumbnail(source:Uint8Array) {
  const base=await sharp(source,{limitInputPixels:60_000_000}).resize(208,180,{fit:"contain",background:"#dfe3e9"})
    .flatten({background:"#dfe3e9"}).png().toBuffer();
  const stamp=Buffer.from('<svg width="208" height="180" xmlns="http://www.w3.org/2000/svg"><path d="M0 125 L208 55" stroke="#fff" stroke-opacity=".27" stroke-width="18"/><text x="104" y="94" transform="rotate(-18 104 94)" fill="#0e293b" fill-opacity=".5" font-size="12" text-anchor="middle" font-family="sans-serif">DHL STORES</text></svg>');
  return sharp(base).composite([{input:stamp}]).webp({quality:82}).toBuffer();
}
