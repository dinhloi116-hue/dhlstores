import { trainingSlug } from "../../../shared/departments";

type Item = { categorySlug?:string|null; name:string; slug:string; nameEn?:string|null };
type Team = [string,string,string,RegExp];
const teams:Team[] = [
  ["bayern","Bayern Munich","Bayern Munich",/bayern/],
  ["ac-milan","AC Milan","AC Milan",/ac-milan/],
  ["as-roma","AS Roma","AS Roma",/as-roma/],
  ["chivas","Chivas Guadalajara","Chivas Guadalajara",/chivas-guadalajara/],
  ["toluca","Toluca","Toluca",/toluca/],
  ["165","Dortmund","Dortmund",/bvb|dortmund/],
  ["359","Arsenal","Arsenal",/arsenal/],
  ["1068","Atlético Madrid","Atlético Madrid",/atletico-madrid/],
  ["83","Barcelona","Barcelona",/barcelona|barca/],
  ["256","Celtic","Celtic",/celtic/],
  ["363","Chelsea","Chelsea",/chelsea/],
  ["364","Liverpool","Liverpool",/liverpool|li-vo-pun/],
  ["382","Man City","Man City",/man(?:chester)?-city/],
  ["360","Man United","Man United",/man(?:chester)?-united|(?:^|-)mu-/],
  ["160","PSG","PSG",/psg|paris-saint-germain/],
  ["86","Real Madrid","Real Madrid",/real-madrid|clb-hoang-gia/],
  ["ar","Argentina","Argentina",/argentina|nameset-messi-10-last-dance-2026/],
  ["pt","Bồ Đào Nha","Portugal",/bo-dao-nha|portugal/],
  ["br","Brazil","Brazil",/brazil|brasil/],
  ["de","Đức","Germany",/tuyen-duc|duc-den|germany/],
  ["fr","Pháp","France",/(?:^|-)(?:phap|france)(?:-|$)/],
  ["mx","Mexico","Mexico",/mexico/],
  ["gb-sct","Scotland","Scotland",/scotland/],
  ["vn","Việt Nam","Vietnam",/viet-?nam/],
];
export function teamInfo(item:Item) {
  const text = [item.slug,item.name,item.nameEn].join("-").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/[^a-z0-9]+/g,"-");
  return teams.find(t=>t[3].test(text));
}
export function seasonOf(item:Item) {
  const text = [item.name,item.nameEn,item.slug].join(" ").toLowerCase();
  if (/2017[-–—/]2023/.test(text) && /premier[- ]league|\bepl\b/.test(text)) return "2017–2023";
  if (/2023[-–—/]2027/.test(text)) return "2023–2027";
  if (/2006[-–—/]0?7|2006[-–—/]2007/.test(text)) return "2006/07";
  if (/retro|cổ điển|2011[/-]12|2012[/-]13/.test(text)) return "Retro";
  if (/\b(?:20)?25\s*[-–—/]\s*(?:20)?26\b/.test(text)) return "2025/26";
  if (/\b(?:20)?26\s*[-–—/]\s*(?:20)?27\b/.test(text)) return "2026/27";
  return text.match(/\b20(?:[12][0-9])\b/)?.[0] || "";
}
function seasonsOf(item:Item) {
  if (item.categorySlug === trainingSlug) {
    // A single listing can carry several seasons. Keep it once in each applicable filter.
    const seasons = new Set<string>();
    for (const name of [item.name, item.nameEn ?? ""]) {
      for (const [,start,end] of name.matchAll(/\b(20\d{2})\s*[-–—/]\s*(?:20)?(\d{2})\b/g)) {
        if ((Number(start) + 1) % 100 === Number(end)) seasons.add(start + "/" + end);
      }
    }
    if (seasons.size) return [...seasons];
  }
  const year = seasonOf(item);
  return year ? [year] : [];
}
export function filterTeams<T extends Item>(items:T[], team:string, season:string) {
  const rows=items.map(item=>({item,id:teamInfo(item)?.[0],years:seasonsOf(item)}));
  const options=teams.filter(([id])=>rows.some(r=>r.id===id));
  const active=options.some(t=>t[0]===team)?team:"";
  const scoped=rows.filter(r=>!active||r.id===active);
  const seasons=Array.from(new Set(scoped.flatMap(r=>r.years))).sort((a,b)=>a==="Retro"?1:b==="Retro"?-1:b.localeCompare(a));
  const year=seasons.includes(season)?season:"";
  return {options,seasons,active,year,items:scoped.filter(r=>!year||r.years.includes(year)).map(r=>r.item)};
}
