import React from "react";
import { ChevronDown, Ruler } from "lucide-react";
import { sizeKey, type SizeChart } from "../../../shared/size-charts";

const english:Record<string,string>={
  "Dài áo":"Length","Ngang ngực":"Chest width","Rộng vai":"Shoulder width","Ngực":"Chest",
  "Vai":"Shoulders","Eo":"Waist","Chiều cao":"Height","Cân nặng":"Weight",
  "Chiều cao mẫu":"Height","Cân nặng mẫu":"Weight",
};
const columnName=(name:string,vi:boolean)=>vi ? name : name.replace(/^[^(]+/,part=>
  english[part.trim()] ? english[part.trim()]+" " : part);
const currentRow=(chart:SizeChart,size?:string)=>chart.rows.find(row=>sizeKey(row[0])===sizeKey(size||""));

export function SizeTable({chart, size, vi=true}:{chart:SizeChart;size?:string;vi?:boolean}) {
  const current=currentRow(chart,size);
  if (!chart.rows.length) return <p className="text-sm">{vi?"Đang chờ số đo của hãng ":"Waiting for measurements from "}{chart.label}.</p>;
  const heading=chart.id==="player" ? (vi ? "Cầu thủ · Dáng ôm" : "Player · Slim fit") :
    chart.id==="fan" ? (vi ? "Phiên bản người hâm mộ" : "Fan version") : chart.label;
  const fan=chart.id==="fan";
  return <div data-size-chart={chart.id} className="min-w-0 space-y-2">
    <div className="flex flex-wrap items-center justify-between gap-1 text-sm font-bold text-slate-900">
      <span>{heading}</span>
      {current && <span className="font-semibold text-orange-800">Size {current[0]}</span>}
    </div>
    <div className="max-w-full overflow-x-auto rounded border border-slate-200" tabIndex={0} role="region" aria-label={(vi?"Số đo ":"Measurements ")+chart.label}>
      <table className="w-full border-collapse text-center text-[11px] tabular-nums sm:text-[13px]">
        <thead className={fan?"bg-zinc-900 text-amber-200":"bg-[#102747] text-white"}>
          <tr>{chart.columns.map((name,i)=><th key={i} scope="col" className={i===0?"sticky left-0 bg-[#102747] px-2 py-3":"px-1.5 py-3"}>
            <div className={i===0 ? "min-w-8" : "min-w-[2.9rem]"}>{columnName(name,vi)}</div>
          </th>)}</tr>
        </thead>
        <tbody>{chart.rows.map((row,i)=><tr key={i} aria-current={row===current ? "true":undefined}
          className={row===current ? "border-y border-orange-300 bg-orange-100 font-bold text-orange-950" : "border-t border-slate-200 bg-white text-slate-800 even:bg-slate-50"}>
          <th scope="row" className="sticky left-0 bg-inherit px-2 py-3">{row[0]}</th>
          {row.slice(1).map((v,j)=><td key={j} className="whitespace-nowrap px-1.5 py-3">{v}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
    {chart.note && <p className="text-xs leading-relaxed text-slate-600">{vi ? chart.note :
      chart.id==="player" ? "Slim fit. Size up if between sizes or for a looser fit. Allow 1–2 cm for manual measurements." :
      fan ? "Allow 1–2 cm for manual measurements. Ask us if you need help choosing a size." :
      chart.id==="hd" ? "International sizes based on HD model height and weight." : chart.note}</p>}
  </div>;
}

export function SizeGuide({chart,size,vi}:{chart:SizeChart;size?:string;vi:boolean}) {
  const row=currentRow(chart,size);
  const measurements=row && chart.columns.flatMap((name,i)=>/chiều cao|cân nặng|height|weight/i.test(name) ?
    [row[i]+" "+(name.match(/\(([^)]+)\)/)?.[1]||"")] : []);
  return <details className="group min-w-0 rounded border border-slate-200 bg-white px-3 open:pb-3">
    <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center gap-x-2 gap-y-1 py-2 text-sm [&::-webkit-details-marker]:hidden">
      <Ruler size={17} aria-hidden="true" className="text-slate-600"/>
      <span className="font-semibold text-[#102747]">{vi?"Bảng size":"Size guide"} {chart.label}</span>
      <ChevronDown size={16} className="text-slate-500 group-open:rotate-180" aria-hidden="true"/>
      <span className="ml-auto text-xs font-medium text-slate-600">
        {size && row ? [size,...(measurements||[])].join(" · ") :
          size ? (vi?"Chưa có số đo cho ":"No measurements for ")+size :
          chart.rows.length ? chart.rows[0][0]+" – "+chart.rows[chart.rows.length-1][0] : (vi?"Chờ số đo":"Pending")}
      </span>
    </summary>
    <SizeTable chart={chart} size={size} vi={vi}/>
  </details>;
}
