import { useState } from "react";
import { groupedCatalog } from "@/lib/catalogGroups";

export function useCatalogTabs<T extends {slug:string;name:string;categorySlug?:string|null}>(items:T[],scope:string,vi:boolean) {
  const [choice,setChoice] = useState({scope,key:"all"});
  const group = groupedCatalog(items,choice.scope===scope?choice.key:"all",vi);
  const tabs = <nav aria-label={vi?"Nhóm sản phẩm":"Product groups"} className="mb-4 flex flex-wrap gap-2">
    {group.tabs.map(t=><button type="button" key={t.key} aria-pressed={group.active===t.key}
      onClick={()=>setChoice({scope,key:t.key})}
      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 text-sm font-bold text-slate-700 hover:border-sky-500 aria-pressed:border-slate-950 aria-pressed:bg-slate-950 aria-pressed:text-white">
      {t.label}<span className="rounded-full bg-sky-100 px-1.5 text-xs leading-5 text-sky-950">{t.count}</span>
    </button>)}
  </nav>;
  return {tabs,items:group.items};
}
