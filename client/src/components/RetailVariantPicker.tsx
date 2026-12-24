import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { buildRetailVariantMatrix, chooseRetailOption, exactRetailVariant, fixedRetailChoices, matchingRetailRows, type RetailVariant, type Selection } from '@/lib/retail-variant-selection';
import { getPublicImageUrl, getStoragePreviewFallback } from '@/lib/image';
import type { Language } from '@/lib/i18n';

const aliases:Record<string,string>={'Kiểu':'Style','Kiểu in':'Print style','Loại':'Type','Màu sắc':'Colour','Kích cỡ':'Size','Phiên bản':'Variant','Lựa chọn':'Option'};
export function RetailVariantPicker<T extends RetailVariant>({variants,selectedId,onSelect,lang,coverImage}: { variants:T[]; selectedId:number|null; onSelect:(variant:T|undefined)=>void; lang:Language; coverImage:string }) {
  const matrix=buildRetailVariantMatrix(variants);
  const vi=lang==='vi';
  const [selection,setSelection]=useState<Selection>(()=>matrix.rows.find(row=>row.variant.id===selectedId)?.choices || fixedRetailChoices(matrix));
  const chosen=exactRetailVariant(matrix,selection);
  const commit=(next:Selection)=>{setSelection(next);onSelect(exactRetailVariant(matrix,next));};
  return <div className="space-y-4" data-retail-variant-picker>
    {matrix.groups.map(group=><div className="grid min-w-0 gap-2 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:items-start" key={group.name}>
      <span className="pt-1 text-sm font-semibold text-slate-600 sm:pt-3">{vi?group.name:(aliases[group.name]||group.name)}</span>
      <div role="group" aria-label={vi?group.name:(aliases[group.name]||group.name)} className="flex min-w-0 flex-wrap gap-2">
        {group.values.map(value=>{
          const active=selection[group.name]===value;
          const relative={...selection,[group.name]:value};
          const compatible=matchingRetailRows(matrix,relative);const incompatible=!compatible.length;
          const images=Array.from(new Set((compatible.length?compatible:matchingRetailRows(matrix,{[group.name]:value})).map(row=>row.variant.image).filter((x):x is string=>Boolean(x))));
          const image=(group.name==='Màu sắc'||group.name==='Kiểu'||group.name==='Kiểu in'||group.name.startsWith('Phiên bản'))&&images.length===1 ? images[0] : undefined;
          return <button type="button" key={value} aria-pressed={active} title={incompatible?(vi?'Đổi lựa chọn; thuộc tính không phù hợp sẽ bỏ chọn':'Change option; incompatible choices will be cleared'):undefined} onClick={()=>commit(chooseRetailOption(matrix,selection,group.name,value))} className={`relative flex min-h-11 min-w-12 max-w-full items-center gap-2 overflow-hidden rounded-sm border bg-white px-3 py-2 text-left text-sm font-medium shadow-none outline-offset-2 transition hover:border-[#0875e1] hover:text-[#0875e1] focus-visible:outline-2 focus-visible:outline-[#0875e1] ${active?'border-[#0875e1] text-[#0875e1] ring-1 ring-[#0875e1]':'border-slate-300 text-slate-800'} ${incompatible?'border-dashed':''}`}>
            {image&&<img src={getPublicImageUrl(image)} alt="" width={34} height={34} loading="lazy" className="h-8 w-8 shrink-0 rounded-sm object-contain" onError={event=>{const fallback=getStoragePreviewFallback(image)||getPublicImageUrl(coverImage);if(fallback&&event.currentTarget.getAttribute('src')!==fallback)event.currentTarget.src=fallback;else event.currentTarget.hidden=true;}}/>}
            <span className="min-w-0 break-words pr-1">{value==='—'?(vi?'Không áp dụng':'Not applicable'):value}</span>
            {active&&<span className="absolute bottom-0 right-0 grid h-4 w-4 place-items-center rounded-tl-sm bg-[#0875e1] text-white" aria-hidden="true"><Check className="h-3 w-3"/></span>}
          </button>;
        })}
      </div>
    </div>)}
    <div aria-live="polite" className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
      <div className="min-w-0 space-y-1 break-words text-sm">
        {chosen ? <>
          <p>{vi ? 'Đã chọn' : 'Selected'} · {matrix.groups.map(g=>selection[g.name]).filter(v=>v!=='—').join(' / ')}</p>
          <p className="break-all" data-variant-sku={chosen.sku?.trim() || undefined}>
            <span className="font-semibold">{vi ? 'SKU biến thể' : 'Variant SKU'}: </span>
            {chosen.sku?.trim() || (vi ? 'Đang cập nhật' : 'Being updated')}
          </p>
        </> : (vi ? 'Chọn đủ phân loại để xem SKU biến thể.' : 'Select all options to see the variant SKU.')}
      </div>
      {Object.keys(selection).length>Object.keys(fixedRetailChoices(matrix)).length&&<button type="button" className="text-[#0875e1] underline-offset-2 hover:underline" onClick={()=>commit(fixedRetailChoices(matrix))}>{vi?'Bỏ chọn':'Clear'}</button>}
    </div>
  </div>;
}
export function RetailQuantity({quantity,onChange,disabled=false,lang}: {quantity:number;onChange:(qty:number)=>void;disabled?:boolean;lang:Language}) {
  const vi=lang==='vi';const clamp=(n:number)=>Math.max(1,Math.min(99,Number.isFinite(n)?Math.floor(n):1));
  return <div className="grid gap-2 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:items-center"><label htmlFor="retail-buy-quantity" className="text-sm font-semibold text-slate-600">{vi?'Số lượng':'Quantity'}</label><div className="flex flex-wrap items-center gap-3"><div className="inline-flex overflow-hidden rounded-sm border border-slate-300 bg-white"><button type="button" className="grid h-11 w-11 place-items-center text-lg text-slate-700 hover:bg-slate-50 disabled:text-slate-300" aria-label={vi?'Giảm số lượng':'Decrease quantity'} disabled={disabled||quantity<=1} onClick={()=>onChange(clamp(quantity-1))}>−</button><input id="retail-buy-quantity" inputMode="numeric" type="number" min={1} max={99} disabled={disabled} value={quantity} onChange={event=>onChange(clamp(Number(event.target.value)))} className="h-11 w-14 border-x border-slate-300 bg-white text-center text-sm font-semibold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"/><button type="button" className="grid h-11 w-11 place-items-center text-lg text-slate-700 hover:bg-slate-50 disabled:text-slate-300" aria-label={vi?'Tăng số lượng':'Increase quantity'} disabled={disabled||quantity>=99} onClick={()=>onChange(clamp(quantity+1))}>+</button></div>{disabled&&<span className="text-xs text-slate-500">{vi?'Chọn phân loại trước':'Choose a variant first'}</span>}</div></div>;
}
