import { Link } from "wouter";
import { departments } from "@/lib/departments";

const covers:Record<string,string> = {
  football:"/store/20.webp", fonts:"/previews/psg-ucl-third/00.webp",
  nameset:"/previews/psg-a2/0.webp", patch:"/store/13.webp",
  print:"/store/17.webp", digital:"/previews/germany-legends/00.webp",
  sale:"/clearance/2026-12-13/20.webp",
};

export default function ShopRail({home,vi,active}:{home:boolean;vi:boolean;active:string|null}) {
  return <nav aria-label={vi?"Danh mục sản phẩm":"Shop by category"} className="border-b border-slate-100 bg-white">
    <div data-home={home} className="shop-scroll mx-auto flex max-w-7xl gap-2 overflow-x-auto px-3 py-2 sm:px-6 lg:grid lg:grid-cols-7 lg:px-8">
      {departments.map(d=><Link key={d.key} href={d.href} aria-current={d.key===active?"page":undefined}
        className={`group flex shrink-0 items-center justify-center gap-2 rounded-xl font-bold transition hover:bg-slate-100 aria-[current=page]:bg-blue-50 aria-[current=page]:text-blue-800 ${d.key==="sale"?"text-red-600":"text-slate-900"} ${home?"w-[82px] flex-col p-1 text-[11px] leading-tight lg:w-auto lg:flex-row lg:py-2 lg:text-sm":"px-3 py-1.5 text-xs lg:text-sm"}`}>
        <img src={covers[d.key]} alt="" className={`rounded-xl bg-stone-100 object-cover transition group-hover:scale-105 ${home?"size-14 lg:size-12":"size-8"}`} />
        <span className="text-center">{vi?d.vi:d.en}</span>
      </Link>)}
    </div>
  </nav>;
}
