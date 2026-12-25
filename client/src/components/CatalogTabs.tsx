import { CatalogImage } from "@/components/CatalogImage";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { ArrowUpDown, ChevronLeft, ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet";
import { groupedCatalog } from "@/lib/catalogGroups";
import { filterTeams } from "@/lib/teamFilters";

const chip = "facet-choice";
const empty = {key:"all",team:"",season:""};
export function useCatalogTabs<T extends {slug:string;name:string;categorySlug?:string|null}>(items:T[],scope:string,vi:boolean) {
  const [choice,setChoice] = useState({scope,...empty});
  const current = choice.scope===scope ? choice : empty;
  const group = groupedCatalog(items,current.key,vi);
  const result = filterTeams(group.items,current.team,current.season);
  const reset = () => setChoice({scope,...empty});
  const all=vi?"Tất cả":"All";
  const teamLabel = vi?"Đội bóng":"Team";
  const teamButtons=<>
    <button type="button" className={chip} aria-pressed={!result.active}
      onClick={()=>setChoice({scope,key:group.active,season:result.year,team:""})}>{vi?"Tất cả đội":"All teams"}</button>
      {result.options.map(([id,local,en])=><button type="button" key={id} aria-pressed={id===result.active}
        className="facet-choice"
        onClick={()=>{
          const team=id===result.active?"":id;
          const season=filterTeams(group.items,team,result.year).year;
          setChoice({scope,key:group.active,team,season});
        }}>
        {id==="fr"?<span aria-hidden="true" className="h-5 w-[30px] shrink-0 rounded-sm ring-1 ring-slate-200" style={{background:"linear-gradient(to right,#002654 33.33%,white 33.33% 66.67%,#ed2939 66.67%)"}}/>:id==="as-roma"?<span aria-hidden="true" className="grid size-[30px] place-items-center rounded-full bg-red-950 text-[9px] font-black text-amber-300">ASR</span>:id==="chivas"?<span aria-hidden="true" className="grid size-[30px] place-items-center rounded-full border-2 border-red-700 bg-white text-[11px] font-black text-indigo-950">GDL</span>:id==="bayern"?<span className="grid size-[30px] place-items-center rounded-full bg-red-700 text-xs font-black text-white">FCB</span>:<CatalogImage size={160} src={id==="ac-milan"?"/teams/ac-milan.png":id==="toluca"?"/teams/toluca.svg":`/teams/${id}.webp`} width="30" height="30" className="size-[30px] object-contain" alt=""/>}{vi?local:en}
      </button>)}
  </>;
  const selectedTeam = result.options.find(([id])=>id===result.active);
  const selected = [group.active!=="all" && group.tabs.find(t=>t.key===group.active)?.label,
    selectedTeam?.[vi?1:2],result.year].filter((s):s is string=>!!s);
  const quickTeams = result.options.length>1 &&
    <TeamStrip key={scope} vi={vi} active={result.active}>{teamButtons}</TeamStrip>;
  const tabs = <>
    {group.tabs.length>1 && <fieldset>
      <legend>{vi?"Nhóm sản phẩm":"Collections"}</legend>
      <div className="facet-choices">{group.tabs.map(t=><button type="button" key={t.key} aria-pressed={group.active===t.key}
        onClick={()=>setChoice({scope,...empty,key:t.key})} className={chip}>
        {t.label}<span>{t.count}</span>
      </button>)}</div>
    </fieldset>}
    {!!result.options.length && <fieldset>
      <legend>{teamLabel}</legend><div className="facet-choices team-list">{teamButtons}</div>
    </fieldset>}
    {!!result.seasons.length && <fieldset>
      <legend>{vi?"Mùa giải":"Season"}</legend><div className="facet-choices">
      {["",...result.seasons].map(year=><button type="button" key={year} className={chip} aria-pressed={year===result.year}
        onClick={()=>setChoice({scope,key:group.active,team:result.active,season:year})}>{year||all}</button>)}
    </div></fieldset>}
  </>;
  return {tabs,items:result.items,selected,quickTeams,reset};
}

function TeamStrip({children,active,vi}:{children:ReactNode;active:string;vi:boolean}) {
  const row=useRef<HTMLDivElement>(null);
  const [can,setCan]=useState({left:false,right:false});
  useEffect(()=>{
    const el=row.current;
    if (!el) return;
    const update=()=>setCan({left:el.scrollLeft>2,right:el.scrollLeft+el.clientWidth<el.scrollWidth-2});
    const observer=typeof ResizeObserver!=="undefined"?new ResizeObserver(update):null;
    observer?.observe(el);
    el.addEventListener("scroll",update,{passive:true});
    update();
    return ()=>{observer?.disconnect();el.removeEventListener("scroll",update);};
  },[children]);
  useEffect(()=>{
    const el=row.current;
    const current=el?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!el || !current) return;
    if (current.offsetLeft<el.scrollLeft || current.offsetLeft+current.offsetWidth>el.scrollLeft+el.clientWidth)
      el.scrollLeft=current.offsetLeft-(el.clientWidth-current.offsetWidth)/2;
  },[active]);
  const scroll=(dir:number)=>{
    const el=row.current;
    if (el) el.scrollBy({left:dir*el.clientWidth*.8,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  };
  return <div className="team-strip">
    {can.left && <button type="button" className="strip-back" onClick={()=>scroll(-1)} aria-label={vi?"Các đội trước":"Previous teams"}><ChevronLeft size={18}/></button>}
    <div className="team-list" ref={row} role="group" aria-label={vi?"Chọn đội bóng":"Choose a team"}>{children}</div>
    {can.right && <button type="button" className="strip-next" onClick={()=>scroll(1)} aria-label={vi?"Các đội tiếp theo":"More teams"}><ChevronRight size={18}/></button>}
  </div>;
}

type ToolbarProps = {
  vi:boolean; busy:boolean; count:number; title:string; selected:string[];
  reset:()=>void; children:ReactNode; quickTeams:ReactNode; quickSizes?:ReactNode;
  sort?:{value:string; change:(value:string)=>void};
};
export function CatalogToolbar({vi,busy,count,title,selected,reset,children,quickTeams,quickSizes,sort}:ToolbarProps) {
  const [open,setOpen]=useState(false);
  const clear=vi?"Xóa bộ lọc":"Clear filters";
  const filters=vi?"Bộ lọc":"Filters";
  return <>
    <header className="catalog-toolbar">
      <div className="catalog-heading">
        <h1>{title}</h1>
        <span aria-live="polite">{busy?"…":count+(vi?" sản phẩm":" products")}</span>
      </div>
      <div className="catalog-actions">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild><button type="button" className="filters-open"><SlidersHorizontal size={17}/>{filters}
            {!!selected.length && <b>{selected.length}</b>}
          </button></SheetTrigger>
          <SheetContent className="catalog-drawer w-[min(100%,435px)] gap-0 bg-white text-slate-950 sm:max-w-[435px]" aria-describedby={undefined}>
            <SheetHeader><SheetTitle>{filters}</SheetTitle></SheetHeader>
            <div className="catalog-facets">{children}</div>
            <div className="drawer-bottom"><button type="button" onClick={reset}>{clear}</button>
              <button type="button" disabled={busy} onClick={()=>setOpen(false)}>
                {busy?(vi?"Đang lọc…":"Filtering…"):(vi?"Xem "+count+" sản phẩm":"Show "+count+" products")}
              </button>
            </div>
          </SheetContent>
        </Sheet>
        {quickSizes}
        {sort && <label className="catalog-sort"><ArrowUpDown size={16}/>
          <select aria-label={vi?"Sắp xếp":"Sort by"} value={sort.value} onChange={event=>sort.change(event.target.value)}>
            <option value="default">{vi?"Mới nhất":"Newest"}</option>
            <option value="price-asc">{vi?"Giá tăng dần":"Price, low to high"}</option>
            <option value="price-desc">{vi?"Giá giảm dần":"Price, high to low"}</option>
            <option value="name">{vi?"Tên A–Z":"Name A–Z"}</option>
          </select></label>}
      </div>
    </header>
    {quickTeams}
    {!!selected.length && <div className="filter-summary">
      <span>{selected.join("  ·  ")}</span>
      <button type="button" onClick={reset}>{clear} <X size={14}/></button>
    </div>}
  </>;
}
