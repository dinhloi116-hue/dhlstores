import { designCategoryHref, isDesignCategory, jacketSlug, navigationDepartments, trainingSlug, type Department } from "./departments";

export type ShopCategory = {id:number; slug:string; type:"all"|"digital"|"physical"; name:string; nameEn?:string|null; isActive?:boolean};
const physicalShortcuts:Partial<Record<Department,string>>={
  football:"quan-ao-bong-da", training:trainingSlug, jackets:jacketSlug,
  nameset:"nameset-chong-nhiem", patch:"patch-tay", print:"shop-ao-in", sale:"do-thanh-ly"
};

export function publicDepartments(categories?:ShopCategory[]) {
  if(!categories)return navigationDepartments;
  const open=categories.filter(c=>c.isActive!==false);
  return navigationDepartments.filter(d=>{
    if(d.key==="design")return open.some(c=>isDesignCategory(c.slug));
    if(d.key==="digital")return open.some(c=>c.type==="digital");
    if(d.key==="football")return open.some(c=>!isDesignCategory(c.slug) &&
      (/^(?:quan-)?ao-bong-da(?:-|$)/.test(c.slug)||/^(?:ao-player-|player-dai-tay-retro)/.test(c.slug)));
    if(d.id)return open.some(c=>c.id===d.id);
    return open.some(c=>c.slug===physicalShortcuts[d.key]);
  });
}

export function tileCategory(categories:ShopCategory[]|undefined,key:Department) {
  const d=navigationDepartments.find(entry=>entry.key===key);
  if(!d || d.key==="fonts" || (!d.id&&!physicalShortcuts[d.key]))return undefined;
  return categories?.find(c=>c.isActive!==false && (d.id?c.id===d.id:c.slug===physicalShortcuts[d.key]));
}

export function categoryHref(c:ShopCategory) {
  if(isDesignCategory(c.slug))return designCategoryHref(c.slug);
  if(c.slug==="do-thanh-ly")return "/product/thanh-ly";
  const type=c.type==="all"?"":"type="+c.type+"&";
  return "/products?"+type+"categoryId="+c.id;
}

// Keep the real, public list separate from the curated image shortcuts.
// An empty category or a new one without photography still gets a link.
export function categoryLinks(categories:ShopCategory[]|undefined,section:"physical"|"digital",skipTiles=false) {
  const shown=new Set(skipTiles?publicDepartments(categories).map(d=>tileCategory(categories,d.key)?.id):[]);
  return (categories||[]).filter(c=>c.isActive!==false && c.slug!=="si" &&
    (section==="digital"?c.type==="digital":c.type!=="digital") &&
    !shown.has(c.id));
}
