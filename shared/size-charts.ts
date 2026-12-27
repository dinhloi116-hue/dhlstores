import { trainingSlug } from "./departments";

export const kitCategories = new Set(["quan-ao-bong-da", "quan-ao-bong-da-hd", "ao-player-clb", "ao-player-doi-tuyen-quoc-gia", "player-dai-tay-retro"]);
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
export function isApparel(product: Item) {
  return product.type === "physical" && product.categorySlug !== "si" &&
    (isKit(product) || isTrainingWear(product) || product.categoryId === 11070079 ||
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
const isBrand=(c:SizeChart)=>c.id!=="fan" && c.id!=="player";
export function resolveChart(item: ShirtTitle, charts: SizeChart[], selected?:string) {
  if (selected && selected !== "auto") return charts.find(c=>c.id===selected);
  const found=chartMatches([item.name,item.nameEn].filter(Boolean).join(" "),charts);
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
  const found=chartMatches([item.name,item.nameEn].filter(Boolean).join(" "),charts);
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
  if (kitVariantCount(plan,allowPrint)>100) throw new Error("Trên 100 SKU, hãy nhập bằng Excel.");
  const styles = allowPrint ? ["Không in","Có in"] : [""];
  return models.flatMap(model=>styles.flatMap((style,i)=>plan.sizes.map(size=>({
    size, stock:plan.stock, priceAdjustment:String(i?plan.printPrice-base:0),
    attributes:[model&&"Mẫu: "+model,style&&"Kiểu in: "+style,"Size: "+size].filter(Boolean).join("\n"),
  }))));
}

export const pendingCG: SizeChart = { id:"cg",label:"CG",aliases:[],columns:["Size","Chiều cao (cm)","Cân nặng (kg)"],rows:[],note:"" };
export function chartLibrary(saved:SizeChart[] = []) {
  const charts=new Map([...defaultCharts,pendingCG].map(c=>[c.id,c]));
  for (const chart of saved) charts.set(chart.id,chart);
  return Array.from(charts.values());
}
export function legacyChart(item:ShirtTitle & {specs?:string|null;slug?:string;description?:string},charts:SizeChart[]) {
  const title=resolveChart(item, charts);
  if (title) return title;
  if (chartMatches([item.name,item.nameEn].join(" "),charts).length) return undefined;
  const details=resolveChart({name:[item.slug,item.specs,item.description?.slice(0,130)].filter(Boolean).join(" ")},charts);
  return details ?? charts.find(c=>c.id==="fan");
}
export function checkChart(chart:SizeChart, charts:SizeChart[]) {
  const same=charts.find(c=>c.id===chart.id);
  if (same && chart.label!==same.label) throw new Error("Giữ nguyên tên bảng đang sử dụng.");
  const keys=keywords(chart);
  if (!sizeWords(chart.label) || keys.some(k=>["size","ao","ao bong da","bong da","shirt","jersey","phien ban","kich co"].includes(k)) ||
    chart.aliases.some(a=>!sizeWords(a)) || charts.some(c=>c.id!==chart.id && keywords(c).some(k=>keys.includes(k))))
    throw new Error("Tên bảng hoặc từ khóa trùng, trống hoặc quá chung.");
  if (chart.columns[0]!=="Size" || chart.columns.length<2 || chart.columns.some(c=>!c.trim()) ||
      !chart.rows.length || chart.rows.some(row=>row.length!==chart.columns.length || row.some(cell=>!cell.trim()) || /[;\n]/.test(row[0])) ||
      new Set(chart.rows.map(r=>sizeKey(r[0]))).size!==chart.rows.length)
    throw new Error("Điền đủ số đo và kiểm tra các dòng size bị trùng.");
}
