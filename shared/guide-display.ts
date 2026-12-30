export function productSummary(value:string) {
  const s=value.replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
  if(s.length<=160)return s;
  const first=s.slice(0,159);
  const at=Math.max(first.lastIndexOf(". "),first.lastIndexOf("? "),first.lastIndexOf("! "));
  return at>=105 ? first.slice(0,at+1) : first.replace(/\s+\S*$/,"").replace(/[,.:·–-]+$/,"")+"…";
}
export function articleParts(value:string) {
  return value.split(/\n{2,}/).map(a=>a.trim()).filter(Boolean).map((body,i)=>({
    body,heading:i>0 && body.length<78 && !/[.!;,]$|\n|^[0-9]+\s*[•·]/.test(body)
  }));
}
