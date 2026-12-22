type Item = { slug: string; name: string; categorySlug?: string | null };
const rules: [string,string,string,RegExp][] = [
  ["national","Đội tuyển","National teams",/doi-tuyen|tuyen-|viet-nam|argentina|scotland|brazil|mexico|bo-dao-nha|duc-den|italy|italia|tay-ban-nha|england|france|netherlands|messi-10-last-dance|aff-cup|world-cup|copa-america/],
  ["club","CLB","Clubs",/clb|as-roma|chivas-guadalajara|toluca|dortmund|bvb|psg|barcelona|arsenal|manchester|liverpool|li-vo-pun|atletico|madrid|chelsea|celtic|man-city|the-reds|bayern|juventus|milan|(?:^|-)mu-/],
  ["league","Giải đấu","Competitions",/giai-dau|(?:^|-)epl(?:-|$)|uefa|ucl|champions-league|premier-league|ligue-1|la-liga|world-cup|copa-america|aff-cup|v-league|(?:^|-)c1(?:-|$)/],
  ["epl","Premier League","Premier League",/premier-league|(?:^|-)epl(?:-|$)/],
  ["player","Player","Player",/player/],
  ["retro","Retro","Retro",/retro|2006-2007|2006-07/],
  ["hd","HD","HD",/(?:^|-)hd(?:-|$)/],
  ["print","Áo in thể thao","Sports prints",/ao-in-the-thao/],
  ["artwork","Mẫu vector lẻ","Single artwork",/nameset-toluca-2026-2027-special-a-vega-9-vector|real-madrid-champions-13-2018-vector/],
  ["vector","Vector","Vectors",/vector|svg/],
  ["patch","Patch","Patches",/patch|huy-hieu/],
  ["design","Mẫu thiết kế","Templates",/template|mockup|texture|pattern|dtf|bundle/],
];
export function groupKeys(item: Item) {
  const text = [item.slug,item.name].join("-").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/[^a-z0-9]+/g,"-");
  const keys = rules.filter(rule=>rule[3].test(text)).map(rule=>rule[0]);
  return keys.length ? keys : ["other"];
}
export function groupedCatalog<T extends Item>(items:T[], selected:string, vi:boolean) {
  const entries = items.map(item=>({item,keys:groupKeys(item)}));
  const tabs = [{key:"all",label:vi?"Tất cả":"All",count:items.length},
    ...[...rules,["other","Khác","Other"]].map(([key,local,en])=>({
      key:String(key),label:String(vi?local:en),count:entries.filter(e=>e.keys.includes(String(key))).length
    })).filter(tab=>tab.count)];
  const active = tabs.some(t=>t.key===selected) ? selected : "all";
  return {tabs,active,items:active==="all"?items:entries.filter(e=>e.keys.includes(active)).map(e=>e.item)};
}
