/** One explicit combination maps to exactly one existing variant ID. Never invent a stock SKU. */
export type RetailVariant = { id: number; sku?: string | null; size?: string | null; color?: string | null; attributes?: string | null; image?: string | null; priceAdjustment?: string | number | null };
export type Selection = Record<string, string>;
export type RetailChoice<T extends RetailVariant = RetailVariant> = { variant: T; choices: Selection };
export type VariantMatrix<T extends RetailVariant = RetailVariant> = { rows: RetailChoice<T>[]; groups: Array<{ name: string; values: string[] }> };
const NONE = "—";
function optionName(name: string) {
  const label = name.trim();
  if (/^(kích\s*(cỡ|thước)|size)$/i.test(label)) return "Kích cỡ";
  if (/^(màu(?:\s*sắc)?|color|colour)$/i.test(label)) return "Màu sắc";
  if (/^(kiểu\s+in|print style)$/i.test(label)) return "Kiểu in";
  if (/^(kiểu|style)$/i.test(label)) return "Kiểu";
  if (/^(loại|type)$/i.test(label)) return "Loại";
  return label || "Lựa chọn";
}
const order = ['Kiểu', 'Kiểu in', 'Loại', 'Màu sắc', 'Kích cỡ'];
const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', '4XL', '5XL'];
export function buildRetailVariantMatrix<T extends RetailVariant>(variants: T[]): VariantMatrix<T> {
  const rows = variants.map(variant => {
    const choices: Selection = {};
    if (variant.color) choices['Màu sắc'] = variant.color.trim();
    if (variant.size) choices['Kích cỡ'] = variant.size.trim();
    for (const entry of (variant.attributes || '').split(/\n|;/)) {
      const [key,...rest] = entry.trim().split(':'); const value = rest.join(':').trim();
      if (value && !Object.hasOwn(choices, optionName(key))) choices[optionName(key)] = value;
      else if (!value && key.trim() && !Object.hasOwn(choices,'Lựa chọn')) choices['Lựa chọn'] = key.trim();
    }
    return {variant,choices};
  });
  const keys = Array.from(new Set(rows.flatMap(row => Object.keys(row.choices))));
  keys.sort((a,b) => (order.includes(a) ? order.indexOf(a) : 99) - (order.includes(b) ? order.indexOf(b) : 99));
  for (const row of rows) for (const key of keys) if (!Object.hasOwn(row.choices,key)) row.choices[key] = NONE;
  const signatures = rows.map(row => JSON.stringify(keys.map(key => row.choices[key])));
  if (!keys.length || new Set(signatures).size !== rows.length) {
    let key = 'Phiên bản'; while(keys.includes(key)) key += ' khác'; keys.push(key);
    for (const row of rows) {
      const label = row.variant.sku?.trim();
      row.choices[key] = label && rows.filter(r=>r.variant.sku?.trim() === label).length === 1 ? label : `${label || '#'}${label ? ' · ' : ''}${row.variant.id}`;
    }
  }
  const groups = keys.map(name => ({name,values:Array.from(new Set(rows.map(row=>row.choices[name])))}));
  for (const group of groups) if(group.name==='Kích cỡ') group.values.sort((a,b)=>{const i=sizes.indexOf(a.toUpperCase()),j=sizes.indexOf(b.toUpperCase());return (i<0?99:i)-(j<0?99:j);});
  return {rows,groups};
}
export function fixedRetailChoices(matrix:VariantMatrix): Selection {
  return Object.fromEntries(matrix.groups.filter(g=>g.values.length===1).map(g=>[g.name,g.values[0]]));
}
export function matchingRetailRows<T extends RetailVariant>(matrix:VariantMatrix<T>,selection:Selection) {
  return matrix.rows.filter(row=>Object.entries(selection).every(([name,value])=>row.choices[name]===value));
}
export function exactRetailVariant<T extends RetailVariant>(matrix:VariantMatrix<T>,selection:Selection): T|undefined {
  if(!matrix.groups.every(group=>Object.hasOwn(selection,group.name))) return undefined;
  const matches=matchingRetailRows(matrix,selection);
  return matches.length===1 ? matches[0].variant : undefined;
}
export function chooseRetailOption(matrix:VariantMatrix,current:Selection,name:string,value:string):Selection {
  const group=matrix.groups.find(g=>g.name===name);
  if(!group?.values.includes(value)) return current;
  const fixed=fixedRetailChoices(matrix);
  if(current[name]===value&&group.values.length>1) {const next={...current};delete next[name];return {...next,...fixed};}
  // Keep only selections compatible with the clicked choice. Never silently choose a different size.
  const next={...fixed,[name]:value};
  for(const g of matrix.groups){if(g.name===name||!Object.hasOwn(current,g.name)||Object.hasOwn(next,g.name)) continue;const trial={...next,[g.name]:current[g.name]};if(matchingRetailRows(matrix,trial).length)Object.assign(next,trial);}
  return next;
}
