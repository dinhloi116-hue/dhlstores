import { trainingSlug, volleyballSlug, basketballSlug, amacFootballSlug } from "./departments";

export const kitCategories = new Set(["quan-ao-bong-da", "quan-ao-bong-da-hd", "ao-player-clb", "ao-player-doi-tuyen-quoc-gia", "player-dai-tay-retro", amacFootballSlug]);
export function isKit(p: { type: string; categorySlug?: string | null; slug: string }) {
  // Legacy clipart listing was assigned to the club jersey category.
  return p.type === "physical" && (kitCategories.has(p.categorySlug ?? "") || /^(?:quan-)?ao-bong-da(?:-|$)/.test(p.categorySlug||"")) && p.slug !== "kho-clipart-cau-thu-bong-da-huy-hieu-2d";
}

export type Item = { type: string; slug: string; categoryId?: number; categorySlug?: string | null };
// Identify physical jackets and training gear even when an older listing
// was filed under football shirts. Never infer this from a size chart.
export function isTrainingWear(item: {categorySlug?:string|null; slug?:string; name?:string|null; nameEn?:string|null}) {
  if (item.categorySlug === trainingSlug) return true;
  return [item.categorySlug, item.slug, item.name, item.nameEn].some(value =>
    !!value && /^(?:ao khoac|bo ao khoac|bo tap|bo do tap|do tap|ao tap|quan ao tap|bo quan ao tap|training (?:sets?|kits?|wear|suits?|tops?)|tracksuits?|jackets?|windbreakers?)(?: |$)/.test(sizeWords(value)));
}
// Volleyball kits have the same manufacturer size guides but retain their
// existing color-and-size retail selector rather than football print options.
export function isVolleyballApparel(product: Item) {
  return product.type === "physical" && product.categorySlug !== "si" &&
    ([volleyballSlug, "ao-bong-chuyen"].includes(product.categorySlug || "") ||
      /(?:^|-)bo-bong-chuyen(?:-|$)/.test(product.slug));
}
export function isBasketballApparel(product: Item) {
  return product.type==="physical" && product.categorySlug===basketballSlug;
}
export function isApparel(product: Item) {
  return product.type === "physical" && product.categorySlug !== "si" &&
    (isKit(product) || isVolleyballApparel(product) || isBasketballApparel(product) || isTrainingWear(product) || product.categorySlug?.startsWith("trang-phuc-") === true || product.categoryId === 11070079 ||
      ["shop-ao-in", "do-thanh-ly"].includes(product.categorySlug || ""));
}

// Labels are stored with units, e.g. chest circumference and flat chest width are different measurements.
export type SizeChart = {
  id: string;
  label: string;
  aliases: string[];
  columns: string[];
  rows: string[][];
  note: string;
};
export const defaultCharts: SizeChart[] = [
  {
    id:"player", label:"Player", aliases:["Cầu thủ","Player version"],
    columns:["Size","Dài áo (cm)","Ngang ngực (cm)","Rộng vai (cm)","Chiều cao (cm)","Cân nặng (kg)"],
    rows:[
      ["S","70","46","41","160–165","50–60"],
      ["M","72","48","42","165–170","60–70"],
      ["L","74","50","43","170–175","70–75"],
      ["XL","76","52","44.5","175–180","75–80"],
      ["XXL","78","54","46","180–185","80–85"],
    ],
    note:"Dáng ôm. Nếu thích mặc rộng hoặc ở giữa hai size, nên chọn lớn hơn một size. Sai số đo thủ công 1–2 cm.",
  },{
    id:"fan", label:"Fan", aliases:["Người hâm mộ","Fan version","Supporter"],
    columns:["Size","Ngực (cm)","Eo (cm)","Dài áo (cm)","Vai (cm)","Cân nặng (kg)","Chiều cao (cm)"],
    rows:[
      ["S","102","100","72","42","<60","160–175"],
      ["M","106","103","75","44","<70","175–180"],
      ["L","109","106","77","46","<80","180–185"],
      ["XL","113","110","80","48","<85","185–190"],
      ["XXL","116","114","82","50","<90","190–195"],
      ["XXXL","122","119","85","52","<100","195–200"],
    ],
    note:"Đo thủ công, có thể sai số 1–2 cm. Nếu phân vân về size, hãy nhắn shop để được tư vấn.",
  },{
    id:"hd", label:"HD", aliases:["HĐ"],
    columns:["Size","Chiều cao mẫu (cm)","Cân nặng mẫu (kg)"],
    rows:[
      ["S","145–155","40–50"],
      ["M","157–165","50–60"],
      ["L","165–173","60–65"],
      ["XL","170–175","65–70"],
      ["XXL","175–185","70–80"],
    ],
    note:"Size quốc tế theo chiều cao và cân nặng mẫu của hãng HD.",
  },
];
export function sizeKey(value:string) {
  return value.trim().toUpperCase().replace(/^X{2,6}L$/, x => (x.length-1)+"XL");
}
export function sizeWords(value:string) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d")
    .replace(/[^a-z0-9]+/g," ").trim();
}
export function keywords(chart:SizeChart) {
  return Array.from(new Set([chart.label,...chart.aliases].map(sizeWords).filter(Boolean)));
}
export function chartMatches(value:string, charts:SizeChart[]) {
  const text=" "+sizeWords(value)+" ";
  return charts.filter(c=>keywords(c).some(k=>text.includes(" "+k+" ")));
}

export type ShirtTitle = {name:string;nameEn?:string|null;categorySlug?:string|null};
export const isBrand=(c:SizeChart)=>c.id!=="fan" && c.id!=="player";
// Match complete words in each language separately. "HD Pro" supersedes
// "HD" inside that phrase, but two different brands still need review.
export function titleMatches(item:ShirtTitle,charts:SizeChart[]) {
  const matches=new Set<SizeChart>();
  for(const name of [item.name,item.nameEn]) {
    if(!name) continue;
    const normalized=" "+sizeWords(name)+" ";
    const spans:{start:number;end:number;chart:SizeChart}[]=[];
    for(const chart of charts) for(const key of keywords(chart)) {
      const phrase=" "+key+" ";
      for(let start=normalized.indexOf(phrase);start!==-1;start=normalized.indexOf(phrase,start+1))
        spans.push({start,end:start+phrase.length,chart});
    }
    for(const hit of spans) if(!spans.some(other=>other!==hit && isBrand(other.chart) &&
      other.start<=hit.start && other.end>=hit.end && (other.start<hit.start || other.end>hit.end)))
      matches.add(hit.chart);
  }
  return Array.from(matches);
}
export function resolveChart(item: ShirtTitle, charts: SizeChart[], selected?:string) {
  if (selected && selected !== "auto") return charts.find(c=>c.id===selected);
  const found=titleMatches(item,charts);
  const brands=found.filter(isBrand);
  // A named manufacturer's chart takes priority over a generic fit.
  if (brands.length) return brands.length === 1 ? brands[0] : undefined;
  if (found.length) return found.length === 1 ? found[0] : undefined;
  const id=item.categorySlug === "quan-ao-bong-da-hd" ? "hd"
    : ["ao-player-clb","ao-player-doi-tuyen-quoc-gia"].includes(item.categorySlug||"") ? "player" : /\bsize\b/.test(sizeWords(item.name)) ? "fan" : "";
  return charts.find(c=>c.id===id);
}

export function titleWithChart(value:string, chart:SizeChart, en=false) {
  if (!value.trim() || chartMatches(value,[chart]).length) return value.trim();
  const suffix = isBrand(chart) ? chart.label : en ? chart.label+" Version" : "Phiên bản "+chart.label;
  return value.trim()+" · "+suffix;
}
export function chartForSave(item:ShirtTitle, charts:SizeChart[], selected?:string) {
  const chart=resolveChart(item,charts,selected);
  if (!chart) throw new Error("Chưa rõ phiên bản hoặc hãng. Chọn bảng size cho áo trước khi lưu.");
  const found=titleMatches(item,charts);
  if (found.some(c=>c.id!==chart.id && (isBrand(c)||!isBrand(chart)))) {
    throw new Error("Tên áo và bảng size khác phiên bản hoặc hãng. Sửa tên hoặc chọn lại bảng size.");
  }
  const name=titleWithChart(item.name,chart);
  const nameEn=item.nameEn ? titleWithChart(item.nameEn,chart,true) : undefined;
  if (Math.max(name.length,nameEn?.length||0)>255) throw new Error("Tên áo kèm phiên bản vượt quá 255 ký tự.");
  return {name,nameEn,sizeChartId:chart.id};
}

export type KitPlan = { models:string[]; sizes:string[]; printPrice:number; stock:number };
export function kitVariantCount(plan: KitPlan, allowPrint: boolean) {
  return Math.max(1, plan.models.length) * plan.sizes.length * (allowPrint ? 2 : 1);
}
export function kitVariants(plan:KitPlan, chart:SizeChart, base:number, allowPrint = true) {
  const models=plan.models.length?plan.models:[""];
  const sizes=plan.sizes.map(sizeKey);
  if (!Number.isInteger(base)||base<=0) throw new Error("Nhập giá bán hợp lệ.");
  if (allowPrint && (!Number.isInteger(plan.printPrice)||plan.printPrice<base))
    throw new Error("Nhập giá không in và giá có in hợp lệ.");
  if (new Set(sizes).size!==sizes.length || !sizes.length ||
      sizes.some(z=>!chart.rows.some(row=>sizeKey(row[0])===z))) throw new Error("Chọn size trong bảng, không lặp lại.");
  if (new Set(models.map(sizeWords)).size!==models.length || plan.models.some(m=>!sizeWords(m)||/[;\n]/.test(m)))
    throw new Error("Kiểm tra tên mẫu bị trống hoặc trùng.");
  const styles = allowPrint ? ["Không in","Có in"] : [""];
  return models.flatMap(model=>styles.flatMap((style,i)=>plan.sizes.map(size=>({
    size, stock:plan.stock, priceAdjustment:String(i?plan.printPrice-base:0),
    attributes:[model&&"Mẫu: "+model,style&&"Kiểu in: "+style,"Size: "+size].filter(Boolean).join("\n"),
  }))));
}

export const pendingCG: SizeChart = { id:"cg",label:"CG",aliases:[],columns:["Size","Chiều cao (cm)","Cân nặng (kg)"],rows:[],note:"" };
// AMAC uses an age, not a height, for XS. Preserve its original size
// boundaries and allow owner edits to override the supplied measurements.
export const amacChart: SizeChart = {
  id:"brand-amac", label:"AMAC", aliases:[],
  columns:["Size","Chiều cao (cm)","Cân nặng (kg)","Ngang ngực (cm)","Dài áo (cm)","Tay áo (cm)"],
  rows:[
    ["XS","<15 tuổi","36–40","45","67","32"],
    ["S","155–160","40–50","47","68","33"],
    ["M","161–167","50–60","49","70","34"],
    ["L","168–170","60–68","51","72","35"],
    ["XL","171–175","68–75","53","74","36"],
    ["2XL",">175","75–80","55","75","37"],
    ["3XL",">175","80–85","57","76.5","38"],
    ["4XL",">175","85–90","59","78","39"],
    ["5XL",">175","90–95","61","78.5","40"],
    ["6XL",">175","96–100","63","79.5","41"],
  ],
  note:"Size XS dành cho người dưới 15 tuổi theo bảng AMAC. Ngang ngực là chiều rộng áo khi trải phẳng.",
};
export function chartLibrary(saved:SizeChart[] = []) {
  const charts=new Map([...defaultCharts,pendingCG].map(c=>[c.id,c]));
  if(!saved.some(c=>keywords(c).includes("amac"))) charts.set(amacChart.id,amacChart);
  for (const chart of saved) charts.set(chart.id,chart);
  return Array.from(charts.values());
}
export function legacyChart(item:ShirtTitle & {specs?:string|null;slug?:string;description?:string},charts:SizeChart[]) {
  const title=resolveChart(item, charts);
  if (title) return title;
  if (titleMatches(item,charts).length) return undefined;
  const details=resolveChart({name:[item.slug,item.specs,item.description?.slice(0,130)].filter(Boolean).join(" ")},charts);
  return details ?? charts.find(c=>c.id==="fan");
}
export function newBrand(label:string, aliases:string[]):SizeChart {
  const key=sizeWords(label).replaceAll(" ","-");
  if(key.length<2 || key.length>48) throw Error("Tên hãng cần ít nhất 2 chữ hoặc số.");
  return {id:"brand-"+key,label:label.trim(),aliases:aliases.map(a=>a.trim()).filter(Boolean),
    columns:["Size","Chiều cao (cm)","Cân nặng (kg)"],rows:[],note:""};
}
export function checkChart(chart:SizeChart, charts:SizeChart[], createBrand=false) {
  const same=charts.find(c=>c.id===chart.id);
  if (createBrand && (same || chart.id!==newBrand(chart.label,[]).id || chart.rows.length))
    throw new Error("Hãng đã có trong kho. Hãy mở bảng size đã lưu.");
  if (same && chart.label!==same.label && (!isBrand(same) || !keywords(chart).includes(sizeWords(same.label))))
    throw new Error("Giữ tên hãng cũ trong từ khóa để các áo cũ tiếp tục nhận đúng bảng.");
  if(chart.aliases.length>20) throw new Error("Mỗi bảng có tối đa 20 từ khóa bổ sung.");
  const keys=keywords(chart);
  if (!sizeWords(chart.label) || keys.some(k=>["size","ao","ao bong da","bong da","shirt","jersey","phien ban","kich co"].includes(k)) ||
    chart.aliases.some(a=>!sizeWords(a)) || charts.some(c=>c.id!==chart.id && keywords(c).some(k=>keys.includes(k))))
    throw new Error("Tên bảng hoặc từ khóa trùng, trống hoặc quá chung.");
  if(isBrand(chart) && chart.id.startsWith("brand-") && keys.some(k=>k.length<2 ||
      ["ao dau","clb","doi tuyen","football","sports","sport","club","kit","version","home","away","retro"].includes(k)))
    throw new Error("Dùng tên hãng hoặc tên viết tắt riêng, ít nhất hai ký tự.");
  if(createBrand) return;
  if (chart.columns[0]!=="Size" || chart.columns.length<2 || chart.columns.some(c=>!c.trim()) ||
      !chart.rows.length || chart.rows.some(row=>row.length!==chart.columns.length || row.some(cell=>!cell.trim()) || /[;\n]/.test(row[0])) ||
      new Set(chart.rows.map(r=>sizeKey(r[0]))).size!==chart.rows.length)
    throw new Error("Điền đủ số đo và kiểm tra các dòng size bị trùng.");
}

export function withBrandAlias(next:SizeChart, previous?:SizeChart):SizeChart {
  if (!previous || previous.id!==next.id || !isBrand(previous) || keywords(next).includes(sizeWords(previous.label))) return next;
  return {...next,aliases:[...next.aliases,previous.label]};
}

// Excel and Sheets copy a rectangular selection as tab-separated fields.
export function pastedSizes(raw:string, horizontal:boolean) {
  const data=raw.replace(/\r\n?/g,"\n").replace(/\n+$/,"").split("\n").map(line=>line.split("\t").map(v=>v.trim()));
  if (data.length<2 || data.length>25 || data[0].length<2 || data[0].length>25 ||
      data.some(r=>r.length!==data[0].length || r.slice(1).some(v=>!v)))
    throw Error("Dán cả tiêu đề và các ô số đo, không để trống hoặc lệch cột.");
  if (!["","size","kich co","co"].includes(sizeWords(data[0][0]))) throw Error("Ô đầu tiên cần ghi Size hoặc để trống.");
  const [columns,...rows]=horizontal ? data[0].map((_,j)=>data.map(row=>row[j])) : data;
  columns[0]="Size";
  if (rows.length>24 || columns.length>10) throw Error("Tối đa 24 size và 10 cột. Kiểm tra chiều của bảng.");
  if (columns.some(c=>!c || c.length>48) || rows.some(r=>r.some(v=>!v || v.length>40)) ||
      new Set(rows.map(r=>sizeKey(r[0]))).size!==rows.length) throw Error("Kiểm tra size trùng, ô trống hoặc nội dung quá dài.");
  return {columns,rows};
}
