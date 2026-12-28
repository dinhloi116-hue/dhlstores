import React, { useState } from "react";
import { Check, Search } from "lucide-react";
import { sizeWords } from "@shared/size-charts";
import { CatalogImage } from "./CatalogImage";

export type PhotoOption = {
  value: string;
  label?: string;
  image?: string | null;
  caption?: string;
  keywords?: string;
  quantity?: number;
  incompatible?: boolean;
};

function shortLabel(name: string) {
  // Only abbreviate a label with an actual leading design code.
  return name.match(/^#?([A-Z]{1,6}-?\d{1,5})\s+[·–-]\s+/)?.[1] || name;
}

export function showProductPhoto(button: HTMLElement) {
  const stage = button.closest("[data-photo-page]")?.querySelector<HTMLElement>("[data-design-stage]");
  if (stage && window.matchMedia?.("(max-width: 767px)").matches) {
    const rect = stage.getBoundingClientRect();
    if (rect.top + rect.height / 3 < 60)
      stage.scrollIntoView({block:"start",behavior:"instant"});
  }
}

export function PhotoChoiceGrid({options,selected,vi,label,onPick,onHover,searchLabel,placeholder}: {
  options: PhotoOption[]; selected?: string; label: string; vi: boolean;
  onPick: (value: string) => void; onHover?: (value?: string) => void;
  searchLabel?: string; placeholder?: string;
}) {
  const [search,setSearch] = useState("");
  const searchable = options.length >= 10;
  const terms = searchable ? sizeWords(search).split(" ").filter(Boolean) : [];
  const visible = terms.length ? options.filter(o => {
    const words = sizeWords([o.label ?? o.value,o.keywords].join(" "));
    return terms.every(word => words.includes(word));
  }) : options;
  const current = options.find(o=>o.value===selected);
  const hint = vi ? "Tìm tên hoặc mã mẫu" : "Find by name or code";
  return <div className="design-picker" role="group" aria-label={label}>
    <div className="design-toolbar">
      <strong>{label} <small>{terms.length ? visible.length + "/" : ""}{options.length}</small></strong>
      {searchable && <div><Search size={16} aria-hidden="true"/>
        <input type="search" aria-label={searchLabel || hint} placeholder={placeholder || hint}
          value={search} onChange={event=>setSearch(event.target.value)}
          className="w-full rounded-md border border-slate-300" />
      </div>}
    </div>
    <p role="status" className="design-caption">
      {current ? current.label ?? current.value : vi ? "Chọn mẫu để xem ảnh lớn" : "Select a design to preview it"}
    </p>
    <div className="design-grid">
      {visible.map((option,i) => {
        const {value,image,quantity} = option;
        const name = option.label ?? value;
        const code = option.caption || shortLabel(name);
        const active = selected === value;
        const warning = vi ? "Lựa chọn không tương thích sẽ được bỏ chọn" : "Incompatible options will be cleared";
        return <button type="button" key={value} aria-label={name} aria-pressed={active}
          title={option.incompatible ? name+" · "+warning : name}
          data-incompatible={option.incompatible || undefined} data-text-only={!image || undefined}
          onPointerEnter={e=>{if(e.pointerType==="mouse")onHover?.(value)}}
          onPointerLeave={()=>onHover?.()} onPointerCancel={()=>onHover?.()}
          onFocus={e=>{if(e.currentTarget.matches(":focus-visible"))onHover?.(value)}} onBlur={()=>onHover?.()}
          onClick={e=>{onPick(value); if(image) showProductPhoto(e.currentTarget)}}>
          {image && <CatalogImage size={160} src={image} width={80} height={80} alt=""
            loading={i < 80 ? "eager" : "lazy"} fetchPriority={i < 24 ? "auto" : "low"}
            onError={e=>{e.currentTarget.hidden=true}} />}
          <span className="design-code" data-wrap={code.length>8 || undefined}>{code}</span>
          {!!quantity && <b className="design-count">×{quantity}</b>}
          {active && <span className="design-tick" aria-hidden="true"><Check size={12} strokeWidth={3.5}/></span>}
        </button>;
      })}
      {!visible.length && <p role="status">{vi ? "Không có mẫu phù hợp. Thử mã hoặc màu khác." : "No match. Try a different code or colour."}</p>}
    </div>
  </div>;
}
