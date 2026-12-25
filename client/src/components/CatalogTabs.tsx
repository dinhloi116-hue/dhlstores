import { CatalogImage } from "@/components/CatalogImage";
import { useState } from "react";
import { groupedCatalog } from "@/lib/catalogGroups";
import { filterTeams } from "@/lib/teamFilters";

const chip = "inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-3 text-sm font-bold text-slate-700 hover:border-sky-500 aria-pressed:border-slate-950 aria-pressed:bg-slate-950 aria-pressed:text-white";
const empty = {key:"all",team:"",season:""};
export function useCatalogTabs<T extends {slug:string;name:string;categorySlug?:string|null}>(items:T[],scope:string,vi:boolean) {
  const [choice,setChoice] = useState({scope,...empty});
  const current = choice.scope===scope ? choice : empty;
  const group = groupedCatalog(items,current.key,vi);
  const result = filterTeams(group.items,current.team,current.season);
  const reset = () => setChoice({scope,...empty});
  const all=vi?"Tất cả":"All";
  const tabs = <nav aria-label={vi?"Nhóm sản phẩm":"Product groups"} className="mb-4 space-y-3">
    <div className="flex flex-wrap gap-2">
      {group.tabs.filter(t=>t.key!=="retro" || items.some(i=>i.categorySlug==="font-chu-the-thao")).map(t=><button type="button" key={t.key} aria-pressed={group.active===t.key}
        onClick={()=>setChoice({scope,...empty,key:t.key})} className={chip}>
        {t.label}<span className="rounded-full bg-sky-100 px-1.5 text-xs leading-5 text-sky-950">{t.count}</span>
      </button>)}
    </div>
    {!!result.options.length && <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap" aria-label={vi?"Chọn đội":"Pick a team"} role="group">
      <button className={chip+" shrink-0 rounded-xl"} aria-pressed={!result.active} onClick={()=>setChoice({scope,key:group.active,season:result.year,team:""})}>{vi?"Tất cả đội":"All teams"}</button>
      {result.options.map(([id,local,en])=><button type="button" key={id} aria-pressed={id===result.active}
        className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:border-sky-400 aria-pressed:border-sky-600 aria-pressed:bg-sky-50 aria-pressed:ring-1 aria-pressed:ring-inset aria-pressed:ring-sky-600"
        onClick={()=>{
          const team=id===result.active?"":id;
          const season=filterTeams(group.items,team,result.year).year;
          setChoice({scope,key:group.active,team,season});
        }}>
        {id==="fr"?<span aria-hidden="true" className="h-5 w-[30px] shrink-0 rounded-sm ring-1 ring-slate-200" style={{background:"linear-gradient(to right,#002654 33.33%,white 33.33% 66.67%,#ed2939 66.67%)"}}/>:id==="as-roma"?<span aria-hidden="true" className="grid size-[30px] place-items-center rounded-full bg-red-950 text-[9px] font-black text-amber-300">ASR</span>:id==="chivas"?<span aria-hidden="true" className="grid size-[30px] place-items-center rounded-full border-2 border-red-700 bg-white text-[11px] font-black text-indigo-950">GDL</span>:id==="bayern"?<span className="grid size-[30px] place-items-center rounded-full bg-red-700 text-xs font-black text-white">FCB</span>:<CatalogImage size={160} src={id==="ac-milan"?"/teams/ac-milan.png":id==="toluca"?"/teams/toluca.svg":`/teams/${id}.webp`} width="30" height="30" className="size-[30px] object-contain" alt=""/>}{vi?local:en}
      </button>)}
    </div>}
    {!!result.seasons.length && <div role="group" aria-label={vi?"Mùa giải":"Season"} className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-bold text-slate-600">{vi?"Mùa giải":"Season"}</span>
      {["",...result.seasons].map(year=><button type="button" key={year} className={chip} aria-pressed={year===result.year}
        onClick={()=>setChoice({scope,key:group.active,team:result.active,season:year})}>{year||all}</button>)}
    </div>}
    {(result.active||result.year||group.active!=="all") && <button type="button" onClick={reset} className="text-sm font-semibold text-sky-800 underline">{vi?"Xóa bộ lọc":"Clear filters"} ({result.items.length})</button>}
  </nav>;
  return {tabs,items:result.items};
}
