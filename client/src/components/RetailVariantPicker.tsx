import { PhotoChoiceGrid } from "./PhotoChoiceGrid";
import { retailChoiceLabel } from "@shared/retail-copy";
import { CatalogImage } from "@/components/CatalogImage";
import { SizeGuide } from "./SizeGuide";
import { sizeWords, type SizeChart } from "../../../shared/size-charts";
import type { ApparelChoice, PrintMode, resolveApparel } from "@/lib/retail-variant-selection";
import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { buildRetailVariantMatrix, chooseRetailOption, exactRetailVariant, fixedRetailChoices, matchingRetailRows, retailPreviewImage, type RetailVariant, type Selection } from '@/lib/retail-variant-selection';
import { getPublicImageUrl, getStoragePreviewFallback } from '@/lib/image';
import type { Language } from '@/lib/i18n';

const aliases:Record<string,string>={'Mẫu':'Design','Kiểu':'Style','Kiểu in':'Print style','Loại':'Type','Màu sắc':'Colour','Kích cỡ':'Size','Phiên bản':'Variant','Lựa chọn':'Option'};
export function RetailVariantPicker<T extends RetailVariant>({variants,selectedId,onSelect,lang,coverImage}: { variants:T[]; selectedId:number|null; onSelect:(variant:T|undefined, preview?:string)=>void; lang:Language; coverImage:string }) {
  const matrix=React.useMemo(()=>{
    const result=buildRetailVariantMatrix(variants);
    // Some accessory imports store the design twice, also in the legacy size column.
    // Remove the duplicate dimension only when every row agrees, never for apparel.
    const size=result.groups.find(g=>g.name==="Kích cỡ");
    if (size && size.values.length>1 && result.groups.some(g=>g!==size &&
      result.rows.every(row=>row.choices[g.name]===row.choices[size.name] && row.choices[g.name]!=="—"))) {
      result.groups=result.groups.filter(g=>g!==size);
      for (const row of result.rows) delete row.choices[size.name];
    }
    return result;
  },[variants]);
  const vi=lang==='vi';
  const [selection,setSelection]=useState<Selection>(()=>matrix.rows.find(row=>row.variant.id===selectedId)?.choices || fixedRetailChoices(matrix));
  const chosen=exactRetailVariant(matrix,selection);
  const commit=(next:Selection)=>{setSelection(next);onSelect(exactRetailVariant(matrix,next),retailPreviewImage(matrix,next));};
  return <div className="space-y-4" data-retail-variant-picker>
    {matrix.groups.map(group=>{
      const label=vi?group.name:(aliases[group.name]||group.name);
      const isSize=/^(size|kích cỡ|kích thước)$/i.test(group.name);
      const onlyChoice=matrix.groups.filter(g=>g.values.length>1).length===1;
      const options=group.values.map(value=>{
        const relative={...selection,[group.name]:value};
        const compatible=matchingRetailRows(matrix,relative);
        const candidates=compatible.length ? compatible : matchingRetailRows(matrix,{[group.name]:value});
        const images=new Set(candidates.map(row=>row.variant.image).filter(Boolean));
        const image=group.values.length>1 && (!isSize || onlyChoice) && images.size===1 ? images.values().next().value : undefined;
        return {value,label:value==='—'?(vi?'Không áp dụng':'Not applicable'):retailChoiceLabel(value,lang),
          incompatible:!compatible.length,image};
      });
      if(options.some(o=>o.image) && (!isSize || new Set(options.map(o=>o.image).filter(Boolean)).size>1)) {
        return <PhotoChoiceGrid key={group.name} label={label} options={options} vi={vi}
          selected={selection[group.name]} onPick={value=>commit(chooseRetailOption(matrix,selection,group.name,value))}/>;
      }
      if (options.length===1) return <p key={group.name} className="flex flex-wrap gap-x-3 text-sm">
        <span className="text-slate-600">{label}</span><strong>{options[0].label}</strong>
      </p>;
      return <div className="grid min-w-0 gap-2 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:items-start" key={group.name}>
      <span className="pt-1 text-sm font-semibold text-slate-600 sm:pt-3">{label}</span>
      <div role="group" aria-label={label} className="flex min-w-0 flex-wrap gap-2">
        {options.map(({value,image,incompatible})=>{
          const active=selection[group.name]===value;
          return <button type="button" key={value} aria-pressed={active} title={incompatible?(vi?'Đổi lựa chọn; thuộc tính không phù hợp sẽ bỏ chọn':'Change option; incompatible choices will be cleared'):undefined} onClick={()=>commit(chooseRetailOption(matrix,selection,group.name,value))} className={`relative flex min-h-11 min-w-12 max-w-full items-center gap-2 overflow-hidden rounded-sm border bg-white px-3 py-2 text-left text-sm font-medium shadow-none outline-offset-2 transition hover:border-[#0875e1] hover:text-[#0875e1] focus-visible:outline-2 focus-visible:outline-[#0875e1] ${active?'border-[#0875e1] text-[#0875e1] ring-1 ring-[#0875e1]':'border-slate-300 text-slate-800'} ${incompatible?'border-dashed':''}`}>
            {image&&<CatalogImage size={160} src={image} alt="" width={34} height={34} loading="lazy" className="h-8 w-8 shrink-0 rounded-sm object-contain" onError={event=>{const fallback=getStoragePreviewFallback(image)||getPublicImageUrl(coverImage);if(fallback&&event.currentTarget.getAttribute('src')!==fallback)event.currentTarget.src=fallback;else event.currentTarget.hidden=true;}}/>}
            <span className="min-w-0 break-words pr-1">{value==='—'?(vi?'Không áp dụng':'Not applicable'):retailChoiceLabel(value,lang)}</span>
            {active&&<span className="absolute bottom-0 right-0 grid h-4 w-4 place-items-center rounded-tl-sm bg-[#0875e1] text-white" aria-hidden="true"><Check className="h-3 w-3"/></span>}
          </button>;
        })}
      </div>
    </div>})}
    <div aria-live="polite" className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
      <div className="min-w-0 space-y-1 break-words text-sm">
        {chosen ? <>
          <p>{vi ? 'Đã chọn' : 'Selected'} · {matrix.groups.map(g=>selection[g.name]).filter(v=>v!=='—').map(v=>retailChoiceLabel(v,lang)).join(' / ')}</p>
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
export function RetailQuantity({quantity,onChange,disabled=false,lang,max=99}: {quantity:number;max?:number;onChange:(qty:number)=>void;disabled?:boolean;lang:Language}) {
  const vi=lang==='vi';const clamp=(n:number)=>Math.max(1,Math.min(max,99,Number.isFinite(n)?Math.floor(n):1));
  return <div className="grid gap-2 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:items-center"><label htmlFor="retail-buy-quantity" className="text-sm font-semibold text-slate-600">{vi?'Số lượng':'Quantity'}</label><div className="flex flex-wrap items-center gap-3"><div className="inline-flex overflow-hidden rounded-sm border border-slate-300 bg-white"><button type="button" className="grid h-11 w-11 place-items-center text-lg text-slate-700 hover:bg-slate-50 disabled:text-slate-300" aria-label={vi?'Giảm số lượng':'Decrease quantity'} disabled={disabled||quantity<=1} onClick={()=>onChange(clamp(quantity-1))}>−</button><input id="retail-buy-quantity" inputMode="numeric" type="number" min={1} max={Math.min(max,99)} disabled={disabled} value={quantity} onChange={event=>onChange(clamp(Number(event.target.value)))} className="h-11 w-14 border-x border-slate-300 bg-white text-center text-sm font-semibold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"/><button type="button" className="grid h-11 w-11 place-items-center text-lg text-slate-700 hover:bg-slate-50 disabled:text-slate-300" aria-label={vi?'Tăng số lượng':'Increase quantity'} disabled={disabled||quantity>=Math.min(max,99)} onClick={()=>onChange(clamp(quantity+1))}>+</button></div>{disabled&&<span className="text-xs text-slate-500">{vi?'Chọn phân loại trước':'Choose a variant first'}</span>}</div></div>;
}

export function ChoiceRow({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="grid gap-2 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:items-start">
    <span className="text-sm font-semibold text-slate-600 sm:pt-3">{label}</span>
    <div className="flex min-w-0 flex-wrap gap-2" role="group" aria-label={label}>{children}</div>
  </div>;
}

export function ChoiceButton({ active, disabled, image, choose, children }: {
  active: boolean; disabled?: boolean; image?: string | null; choose: () => void; children: React.ReactNode;
}) {
  return <button type="button" aria-pressed={active} disabled={disabled} onClick={choose}
    className={`relative inline-flex min-h-11 min-w-12 max-w-full items-center justify-center gap-2 overflow-hidden rounded-sm border bg-white py-1.5 pl-3 pr-4 text-left text-sm font-medium outline-offset-2 enabled:hover:border-[#d84222] enabled:hover:text-[#c0391d] disabled:cursor-not-allowed disabled:opacity-50 ${active ? "border-[#d84222] text-[#c0391d]" : "border-slate-300 text-slate-800"}`}>
    {image && <CatalogImage size={160} alt="" className="size-9 object-contain" src={image}
      onError={e => {
        const fallback = getStoragePreviewFallback(image);
        if (fallback && e.currentTarget.getAttribute("src") !== fallback) e.currentTarget.src = fallback;
        else e.currentTarget.hidden = true;
      }}/>}
    <span className="min-w-0 break-words">{children}</span>
    {active && <span aria-hidden="true" className="absolute bottom-0 right-0 flex size-5 items-end justify-end bg-[#d84222] text-white [clip-path:polygon(100%_0,100%_100%,0_100%)]"><Check size={12} strokeWidth={3}/></span>}
  </button>;
}

export const printLabel = (mode: PrintMode, vi: boolean) => mode === "printed"
  ? vi ? "Có in" : "With print" : vi ? "Không in" : "No print";

export function PrintOptions({ mode, onChange, vi, disabled }: {
  mode?: PrintMode; onChange: (mode: PrintMode) => void; vi: boolean; disabled?: boolean;
}) {
  return <ChoiceRow label={vi ? "In áo" : "Printing"}>
    {(["plain","printed"] as const).map(value =>
      <ChoiceButton key={value} active={value === mode} disabled={disabled} choose={() => onChange(value)}>
        {printLabel(value, vi)}
      </ChoiceButton>)}
  </ChoiceRow>;
}

export function ApparelPicker({ choice, state, onChange, vi, chart, onPhotoPick }: {
  chart?: SizeChart;
  onPhotoPick?: (model: string) => void;
  choice: ApparelChoice; state: ReturnType<typeof resolveApparel>; onChange: (next: ApparelChoice) => void; vi: boolean;
}) {
  const { models, finishes, offers, sizeOptions, variant, modelReady } = state;
  const labelFor=(value:string)=>retailChoiceLabel(value,vi?"vi":"en");
  const [search, setSearch] = useState("");
  const photoGrid = !!onPhotoPick && models.length > 1 && models.some(m => m.image);
  const searchable = !photoGrid && models.length > 30;
  const terms = sizeWords(search).split(" ").filter(Boolean);
  const visible = searchable && terms.length
    ? models.filter(m => terms.every(term => sizeWords(m.value).includes(term))) : models;
  const searchLabel = vi ? "Tìm theo đội, màu hoặc mã mẫu" : "Search by team, colour or code";
  const modelLabel = vi ? "Mẫu" : "Design";
  const searchField = <input type="search" value={search} aria-label={searchLabel}
    placeholder={searchLabel}
    onChange={event => setSearch(event.target.value)}
    className="min-h-11 w-full rounded-md border border-slate-300 px-3 text-base" />;
  const noMatch = vi ? "Không có mẫu phù hợp. Thử mã hoặc màu khác." : "No match. Try a different code or colour.";
  const chooseSize = modelReady && (!state.allowPrint || (!!choice.print && (finishes.length < 2 || !!choice.finish)));
  const description = finishes.length === 1 && choice.print === "printed" ? finishes[0] : "";
  return <div className="space-y-4" data-apparel-options>
    {photoGrid && <PhotoChoiceGrid label={modelLabel} vi={vi} options={models.map(m=>({...m,label:labelFor(m.value)}))} selected={choice.model}
      onPick={onPhotoPick} searchLabel={searchLabel} placeholder={vi ? "Tìm đội, màu, mã áo" : "Team, colour, code"}/>}
    {!photoGrid && models.length > 1 && <ChoiceRow label={modelLabel}>
      {searchable && <>
        {searchField}
        <span role="status" className="w-full text-xs text-slate-600">
          {visible.length}/{models.length} {vi ? "mẫu" : "designs"}
          {choice.model && (vi ? " · Đã chọn " : " · Selected ") + labelFor(choice.model)}
        </span>
      </>}
      <div className={searchable ? "grid max-h-72 w-full gap-2 overflow-y-auto p-1 [&>button]:justify-start" : "contents"}>
        {visible.map(({value, image}) => <ChoiceButton key={value} image={image} active={choice.model === value}
          choose={() => onChange(choice.model === value ? {} : { model: value })}>{labelFor(value)}</ChoiceButton>)}
        {!visible.length && <span className="text-sm">{noMatch}</span>}
      </div>
    </ChoiceRow>}
    {state.allowPrint && <PrintOptions vi={vi} mode={choice.print} disabled={!modelReady} onChange={print =>
      onChange({model: choice.model, print: choice.print === print ? undefined : print})}/>}
    {finishes.length > 1 && <ChoiceRow label={vi ? "Bản in" : "Print details"}>
      {finishes.map(finish => <ChoiceButton key={finish} active={choice.finish === finish}
        choose={() => onChange({model: choice.model, print: choice.print, finish})}>{labelFor(finish)}</ChoiceButton>)}
    </ChoiceRow>}
    {description && !/^có in$/i.test(description) && <p className="text-sm text-slate-600 sm:pl-[7rem]">
      {labelFor(description.replace(/\(\s+/g,"("))}
    </p>}
    <ChoiceRow label="Size">
      {sizeOptions.map(size => <ChoiceButton key={size} active={choice.size === size}
        disabled={!chooseSize} choose={() => onChange({...choice, size: choice.size === size ? undefined : size, offer: undefined})}>{labelFor(size)}</ChoiceButton>)}
    </ChoiceRow>
    {chart && <SizeGuide chart={chart} size={choice.size} vi={vi} />}
    {offers.length > 1 && <ChoiceRow label={vi ? "Hình thức mua" : "Fulfillment"}>
      {offers.map(offer => <ChoiceButton key={offer} active={choice.offer === offer}
        choose={() => onChange({...choice, offer})}>{labelFor(offer)}</ChoiceButton>)}
    </ChoiceRow>}
    <div className="flex items-center justify-between gap-2 text-sm text-slate-600" aria-live="polite">
      <div className="min-w-0">
        {state.inquiry && <p>{state.requestSize ? (vi ? "Size đặt theo yêu cầu. Nhắn shop xác nhận trước khi đặt." : "Request your size and confirm it with the shop.") :
          (vi ? "Nhắn shop xác nhận giá và tình trạng áo theo lựa chọn này." : "Contact us to confirm price and availability.")}</p>}
        {variant && <p className="break-all" data-variant-sku={variant.sku || undefined}>
          <span className="font-semibold">{vi ? "SKU biến thể" : "Variant SKU"} </span>
          {variant.sku || (vi ? "Đang cập nhật" : "Being updated")}
        </p>}
        {!modelReady && (vi ? "Chọn mẫu áo trước." : "Choose a design first.")}
      </div>
      {(choice.model || choice.print || choice.size) && <button className="shrink-0 text-xs underline underline-offset-2" type="button" onClick={() => onChange({})}>
        {vi ? "Bỏ chọn" : "Clear"}
      </button>}
    </div>
  </div>;
}
