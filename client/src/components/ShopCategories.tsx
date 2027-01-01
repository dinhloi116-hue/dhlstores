import { Link } from "wouter";
import { digitalBrowseGroups } from "@shared/digital-collections";
import { ChevronRight } from "lucide-react";
import { categoryHref, categoryLinks, type ShopCategory } from "@shared/shop-categories";
import { catalogName } from "@/lib/catalogLocale";

export function ShopCategories({categories,section,vi,skipTiles=false,selected,heading=false}:{
  categories?:ShopCategory[]; section:"physical"|"digital"; vi:boolean; skipTiles?:boolean; selected?:number; heading?:boolean;
}) {
  const links=categoryLinks(categories,section,skipTiles);
  if(!links.length)return null;
  const title=section==="digital"?(vi?"Sản phẩm digital":"Digital products"):(vi?"Sản phẩm vật lý":"Physical products");
  return <>
    {heading && <h2 className="directory-title">{title}</h2>}
    <ul className="shop-category-list" data-section={section}
    aria-label={section==="digital"?(vi?"Danh mục digital":"Digital categories"):(vi?"Danh mục vật lý":"Physical categories")}>
    {section==="digital" ? digitalBrowseGroups.map(group=><li key={group.key}>
      <Link data-category={group.key} href={group.href}><span>{vi?group.vi:group.en}</span><ChevronRight size={14} aria-hidden="true"/></Link>
    </li>) : links.map(c=><li key={c.id}>
      <Link data-category={c.slug} href={categoryHref(c)} aria-current={selected===c.id?"page":undefined}>
        <span>{catalogName(c,vi?"vi":"en")}</span><ChevronRight size={14} aria-hidden="true"/>
      </Link>
    </li>)}
    </ul>
  </>;
}
