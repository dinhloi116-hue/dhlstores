import { articleParts } from "@shared/guide-display";

export function ProductArticle({text,vi}:{text:string;vi:boolean}) {
  const parts=articleParts(text);
  const first=parts[0]?.body||"";
  const cut=first.length>570?first.slice(0,520).lastIndexOf(". "):-1;
  const lead=cut>=100?first.slice(0,cut+1):first;
  const rest=parts.slice(1);
  if(cut>=100)rest.unshift({body:first.slice(cut+1).trim(),heading:false});
  return <article className="mx-auto w-full max-w-3xl break-words text-[15px] leading-7 text-slate-700" data-product-article>
    <h2 className="mb-3 text-xl font-semibold text-slate-950">{vi?"Mô tả sản phẩm":"Product details"}</h2>
    <p className="whitespace-pre-line">{lead}</p>
    {rest.length>0 && <details className="group mt-4 border-t border-slate-200 pt-3">
      <summary className="cursor-pointer font-semibold text-blue-800">
        <span className="group-open:hidden">{vi?"Đọc tiếp mô tả và hướng dẫn":"Read the full description and guide"}</span>
        <span className="hidden group-open:inline">{vi?"Thu gọn":"Show less"}</span>
      </summary>
      {rest.map(({body,heading},i)=>heading?<h3 key={i} className="mt-6 text-lg font-semibold text-slate-950">{body}</h3>:
        <p key={i} className="mt-3 whitespace-pre-line">{body}</p>)}
    </details>}
  </article>
}
