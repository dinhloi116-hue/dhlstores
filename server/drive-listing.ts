import { z } from "zod";
import { nanoid } from "nanoid";
import { storagePut } from "./storage";
import { validProductSku } from "../shared/catalog-sku";

const driveId=z.string().regex(/^[a-zA-Z0-9_-]{10,120}$/);
const entry=z.object({id:driveId,name:z.string().trim().min(1).max(255)});
const pack=z.object({
  format:z.literal("dhl-drive-1"), folderId:driveId,
  download:entry.extend({size:z.number().int().positive().optional()}),
  images:z.array(entry).min(1).max(21), listing:z.string().max(100000),
});
export const driveInput=z.object({
  folderUrl:z.string().trim().max(1024), fileUrl:z.string().trim().max(1024),
  prepared:pack.optional(),
});
type Item=z.infer<typeof entry>;
export type DriveInput=z.infer<typeof driveInput>;

export function driveItemId(link:string,kind:"folders"|"file") {
  try {
    const u=new URL(link);
    if (u.origin!=="https://drive.google.com" || u.username || u.password) return;
    const id=u.pathname==="/open" || (kind==="file" && u.pathname==="/uc") ? u.searchParams.get("id") :
      (kind==="folders"?/^\/drive\/(?:u\/\d+\/)?folders\/([\w-]+)\/?$/:/^\/file\/d\/([\w-]+)(?:\/(?:view|preview|edit))?\/?$/).exec(u.pathname)?.[1];
    return driveId.safeParse(id).data;
  } catch { return; }
}

function fold(text:string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/đ/g,"d");
}
const clean=(value:string)=>value.replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g," ").trim();

// Parse only public, visible file/folder anchors in the Drive folder listing.
export function publicEntries(html:string) {
  const entries=new Map<string,Item&{folder:boolean}>();
  for (const match of html.matchAll(/<a\b[^>]*?\bhref=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const link=match[1].replace(/&amp;/g,"&");
    const folder=link.includes("/folders/");
    const id=driveItemId(link,folder?"folders":"file");
    const name=clean(match[2].match(/<[^>]*class=["'][^"']*flip-entry-title[^"']*["'][^>]*>([\s\S]*?)<\//i)?.[1] || match[2]);
    if(id && name && name.length<=255) entries.set(id,{id,name,folder});
  }
  return Array.from(entries.values());
}

export async function readPublic(url:string,limit:number,content:RegExp) {
  // Hosts and paths are constructed here. Never request a URL supplied by the client.
  const signal=AbortSignal.timeout(12000);
  for (let hop=0;hop<4;hop++) {
    const u=new URL(url);
    if (u.protocol!=="https:" || u.port || u.username || u.password ||
      !/^(?:drive\.google\.com|drive\.usercontent\.google\.com|lh[0-9]+\.googleusercontent\.com)$/.test(u.hostname)) break;
    const response=await fetch(u.href,{signal,redirect:"manual"});
    if (response.status>=300 && response.status<400) {
      await response.body?.cancel();
      const next=response.headers.get("location");
      if(!next) break;
      url=new URL(next,u).href;
      continue;
    }
    const mime=response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() || "";
    if(!response.ok || !content.test(mime) || Number(response.headers.get("content-length"))>limit || !response.body) {
      await response.body?.cancel();
      break;
    }
    const reader=response.body.getReader(),chunks:Buffer[]=[];
    let size=0;
    while (true) {
      const block=await reader.read();
      if(block.done) break;
      size+=block.value.length;
      if(size>limit) {await reader.cancel();throw new Error("Tệp Drive quá lớn.");}
      chunks.push(Buffer.from(block.value));
    }
    if(size) return {data:Buffer.concat(chunks),mime};
    break;
  }
  throw new Error("Không đọc được dữ liệu chia sẻ từ Drive.");
}
const previewImage=(file:Item)=>/\.(png|jpe?g|webp)$/i.test(file.name);
async function listFolder(id:string) {
  const html=await readPublic("https://drive.google.com/embeddedfolderview?id="+id,2_000_000,/^text\/html$/);
  const rows=publicEntries(html.data.toString("utf8"));
  if(!rows.length) throw new Error("Drive chưa trả danh sách ảnh.");
  return rows;
}

async function fromPublicFolder(folderId:string,fileId:string):Promise<z.infer<typeof pack>> {
  let rows;
  try {rows=await listFolder(folderId);}
  catch {throw new Error("Không đọc được danh sách Drive. Dùng tệp nhập của Dot, không cần mở thêm quyền cho thư mục.");}
  const download=rows.find(row=>row.id===fileId&&!row.folder);
  if(!download) throw new Error("Không thấy tệp tải trong thư mục đã chọn. Kiểm tra lại thứ tự hai link hoặc dùng tệp nhập của Dot.");
  const photoDirs=rows.filter(row=>row.folder && /^(anh dang ban|anh san pham|preview|previews|gallery|listing images)$/.test(fold(row.name)));
  if(photoDirs.length>1) throw new Error("Có nhiều thư mục ảnh bán. Dùng tệp nhập của Dot để chỉ rõ ảnh.");
  let images;
  try {
    images=photoDirs.length ? (await listFolder(photoDirs[0].id)).filter(row=>!row.folder&&previewImage(row)) :
      rows.filter(row=>!row.folder&&previewImage(row)&&/(?:^|[\s_-])(cover|preview|mockup|bia|anh dang ban)(?:[._\s-]|$)/.test(fold(row.name)));
  } catch {throw new Error("Chưa đọc được thư mục ảnh. Hãy dùng tệp nhập của Dot.");}
  const notes=rows.filter(row=>!row.folder && /^(thong[ _-]tin[ _-]dang[ _-]ban|listing|san[ _-]pham).*\.txt$/i.test(fold(row.name)));
  let listing="";
  if(notes.length===1) {
    const src="https://drive.usercontent.google.com/download?export=download&id="+notes[0].id;
    try {listing=(await readPublic(src,100000,/^(?:text\/plain|application\/octet-stream)$/)).data.toString("utf8");}
    catch { /* The preview explicitly asks for missing fields. */ }
  }
  return {format:"dhl-drive-1",folderId,images,download,listing};
}

type Category={id:number;type:string;slug:string;isActive?:boolean};
export async function drivePreview(input:DriveInput,categories:Category[]) {
  const folderId=driveItemId(input.folderUrl,"folders"),fileId=driveItemId(input.fileUrl,"file");
  if(!folderId || !fileId || folderId===fileId) throw new Error("Cần link thư mục Drive và link tệp tải riêng biệt.");
  const source=input.prepared || await fromPublicFolder(folderId,fileId);
  if (source.folderId!==folderId || source.download.id!==fileId || !/\.(zip|rar|7z|pdf|eps|svg|ttf|otf|ai|cdr|psd|png|webp)$/i.test(source.download.name))
    throw new Error("Tệp giao cho khách không khớp hoặc không đúng định dạng.");
  const images=source.images;
  if(!images.length || images.length>21 || new Set(images.map(i=>i.id)).size!==images.length ||
      images.some(i=>i.id===fileId || i.id===folderId || !previewImage(i)))
    throw new Error("Chọn 1–21 ảnh PNG, JPG hoặc WebP khác nhau từ thư mục Ảnh đăng bán, tách khỏi file giao khách.");
  const gallery=[...images].sort((a,b)=>a.name.localeCompare(b.name,"vi",{numeric:true})).map(i=>"https://lh3.googleusercontent.com/d/"+i.id+"=w1600");
  const notes=source.listing.replace(/\r/g,"").normalize("NFC");
  const sections=notes.split(/^\s*\d{2}\s*\/[^\n]*\n/gm);
  const vi=sections.length>=2?sections[1]:notes;
  const en=sections[2]||"";
  const field=(body:string,heading:RegExp)=>body.match(heading)?.[1]?.trim()||"";
  const name=field(vi,/^Tên sản phẩm(?: H1)?\s*[:\-]?\s*\n([^\n]+)/im) || source.download.name.replace(/\.[^.]+$/,"").replace(/_/g," ");
  const nameEn=field(en,/^Product name\s*:?\s*\n([^\n]+)/im);
  const slug=field(vi,/^Slug(?: đề xuất)?\s*:?\s*\n([a-z0-9-]+)$/im) || fold(name).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const code=notes.match(/\bDHL-[A-Za-z0-9-]+/i)?.[0]?.toUpperCase()||field(notes,/^SKU[ \t:]+([\w-]+)$/im).toUpperCase();
  const sku=validProductSku(code)?code:"";
  const price=field(vi,/^Giá[^\n]*\n[ \t]*([\d., ]+)[ \t]*(?:đ|₫|VND)\s*$/im).replace(/\D/g,"");
  const priceUsd=field(en,/^(?:US\$|USD\s*|\$)\s*(\d+(?:[.,]\d{1,2})?)\s*$/im).replace(",",".");
  const hint=fold(field(vi,/^Danh mục(?: đề xuất)?\s*:?\s*\n([^\n]+)/im)+" "+name);
  const slugHint=/patch|badge|huy hieu/.test(hint)?"patch-badge":/font/.test(hint)?"font-chu-the-thao":
    /nameset|name set|ten so/.test(hint)?"ten-so-ao-bong-da":/vector|svg/.test(hint)?"vector-svg":undefined;
  const category=categories.find(c=>c.slug===slugHint&&c.type==="digital"&&c.isActive!==false);
  const description=field(vi,/^Mô tả sản phẩm\s*:?\s*\n([\s\S]+)/im);
  const descriptionEn=field(en,/^Product description\s*:?\s*\n([\s\S]+)/im);
  const visible=[name,nameEn,slug,description,descriptionEn,sku].join(" ");
  if(/https?:\/\/|www\.|drive\.google\.com/i.test(visible)||[folderId,fileId].some(id=>visible.includes(id)))
    throw new Error("Nội dung công khai chứa đường dẫn hoặc mã Drive. Hãy bỏ đường dẫn trước khi nhập.");
  if (description.length>5000||descriptionEn.length>5000||name.length>255||nameEn.length>255) throw new Error("Rút gọn tiêu đề hoặc mô tả trước khi nhập.");
  const ext=source.download.name.split(".").pop()!.toUpperCase();
  const formats=Array.from(new Set((description+" "+descriptionEn).match(/\b(?:SVG|EPS|PDF|TTF|OTF|CDR|AI|PSD|PNG)\b/g)||[]));
  return {name,nameEn,slug,sku,price,priceUsd,categoryId:category?.id||0,description,descriptionEn,
    image:gallery[0],gallery,fileUrl:"https://drive.google.com/file/d/"+fileId+"/view",
    fileSize:source.download.size?(source.download.size/1048576).toFixed(2)+" MB":"",
    specs:[ext,...formats].join(" · "),specsEn:[ext,...formats].join(" · "),
    isActive:false as const,downloadName:source.download.name};
}

// Limit the number of full image buffers across simultaneous imports on the same instance.
const slots: Array<() => void> = [];
let freeSlots = 2;
async function copyPhoto(url: string) {
  if (freeSlots) freeSlots--;
  else await new Promise<void>(resolve => slots.push(resolve));
  try {
    const {data,mime}=await readPublic(url,10*1024*1024,/^image\/(?:png|webp|jpeg)$/);
    const key="catalog/drive/"+nanoid(20)+"."+(mime==="image/jpeg"?"jpg":mime.slice(6));
    return (await storagePut(key,data,mime)).url;
  } finally {
    const next = slots.shift();
    if (next) next();
    else freeSlots++;
  }
}

// Store only presentation images. Keep the original Drive folder out of the public catalog.
export async function copyDriveGallery(urls:string[]) {
  const replacements=new Map<string,string>();
  const queue=Array.from(new Set(urls)).filter(url=>/^https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]{10,120}=w1600$/.test(url));
  async function copy() {
    while(queue.length) {
      const url=queue.shift()!;
      replacements.set(url,await copyPhoto(url));
    }
  }
  try {await Promise.all([copy(),copy()]);}
  catch {
    queue.length=0;
    throw new Error("Chưa lưu được đủ ảnh vào kho web. Không đăng sản phẩm. Kiểm tra quyền xem ảnh hoặc tải ảnh lên thủ công.");
  }
  return urls.map(url=>replacements.get(url)??url);
}
