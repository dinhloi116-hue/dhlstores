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
// A colour or design can have one photo across several sizes. Previewing
// that photo never selects a sellable variant on the customer's behalf.
export function retailPreviewImage(matrix: VariantMatrix, selection: Selection) {
  if (!matrix.groups.some(g => g.values.length > 1 && selection[g.name])) return;
  const images = new Set(matchingRetailRows(matrix, selection).map(row => row.variant.image).filter(Boolean));
  return images.size === 1 ? images.values().next().value ?? undefined : undefined;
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
export type PrintMode = "plain" | "printed";
export type ApparelChoice = {
  model?: string;
  print?: PrintMode;
  finish?: string;
  size?: string;
  offer?: string;
};

export function printMode(label: string, value: string): PrintMode | undefined {
  if (/^(mẫu|model|design|size|kích cỡ)$/i.test(label)) return undefined;
  const text = value.normalize("NFC").toLowerCase().trim();
  if (/không\s*in|khong\s*in|(?:áo )?trơn|no print|unprinted|^plain$/.test(text)) return "plain";
  if (/có\s*in|^co in|^in\s|in tên|full tên|full name|^full |^full$|^m10\s*\+|with print|^printed/.test(text)) return "printed";
  if (/^(kiểu in|hình thức in|in|in ấn|printing|print)$/i.test(label)) {
    if (/^(không|no)$/.test(text)) return "plain";
    if (text && text !== NONE) return "printed";
  }
}

const unique = (values: string[]) => Array.from(new Set(values.filter(Boolean)));
const requestSizes = ["S", "M", "L", "XL", "XXL", "3XL"];
const sizeOrder = ["XXS","XS","S","M","L","XL","2XL","3XL","4XL","5XL"];
function sizeRank(size: string) {
  const key = size.toUpperCase().replace(/^X{2,5}L$/, s => (s.length - 1) + "XL");
  const index = sizeOrder.indexOf(key);
  return index === -1 ? 99 : index;
}

/** Adapt legacy imports without changing stored variant IDs, images or prices. */
export function apparelRows<T extends RetailVariant>(variants: T[], printed = false) {
  const matrix = buildRetailVariantMatrix(variants);
  return matrix.rows.map(({ variant, choices }) => {
    const model: string[] = [];
    let mode: PrintMode | undefined;
    let finish = "";
    let offer = "";
    const raw = choices["Kích cỡ"] || "";
    const size = /^(theo order|order|đặt trước|xác nhận khi đặt|—)$/i.test(raw) ? "" : raw;
    for (const {name, values} of matrix.groups) {
      const value = choices[name];
      if (name === "Kích cỡ" || !value || value === NONE) continue;
      if (/^(hình thức mua|hình thức đặt|giao hàng|fulfillment)$/i.test(name)) {
        offer = value;
        continue;
      }
      const kind = printMode(name, value);
      if (kind) {
        mode = kind;
        finish = value;
      } else if (values.length > 1 && !model.includes(value)) model.push(value);
    }
    const print: PrintMode = mode || (printed ? "printed" : "plain");
    return { variant, model: model.join(" · "), print, finish, size, offer };
  });
}

export function resolveApparel<T extends RetailVariant>(
  rows: ReturnType<typeof apparelRows<T>>, choice: ApparelChoice, chartSizes?:string[], allowPrint = true
) {
  // Older preorders may still carry a plain print attribute. Keep the
  // original SKU and drop only paid print options from this selection.
  if (!allowPrint) rows = rows.filter(row => row.print === "plain");
  const images = new Map<string, string | undefined>();
  for (const {model,variant} of rows) {
    if (model && !images.get(model)) images.set(model,variant.image || undefined);
  }
  const models = Array.from(images, ([value,image]) => ({value,image}));
  const needModel = models.length > 1;
  const modelReady = !needModel || models.some(m => m.value === choice.model);
  const forModel = needModel && choice.model ? rows.filter(r => r.model === choice.model) : rows;
  const matching = forModel.filter(r => !allowPrint || !choice.print || r.print === choice.print);
  // A print service without its own SKU is a request only. Its base sizes
  // remain selectable, but it can never fall back to a different priced SKU.
  const quote = allowPrint && modelReady && !!choice.print && !matching.length;
  const choices = quote ? forModel : matching;
  const finishes = allowPrint && choice.print && !quote ? unique(choices.map(r => r.finish)) : [];
  const withFinish = finishes.length > 1 && choice.finish ? choices.filter(r => r.finish === choice.finish) : choices;
  const sizes = unique(withFinish.map(r => r.size)).sort((a,b) => sizeRank(a)-sizeRank(b) || a.localeCompare(b,"vi",{numeric:true}));
  const requestSize = sizes.length === 0;
  const sizeOptions = requestSize ? (chartSizes?.length ? chartSizes : requestSizes) : sizes;
  const bySize = withFinish.filter(r => requestSize || r.size === choice.size);
  const offers = unique(bySize.map(r => r.offer));
  const matches = offers.length > 1 ? bySize.filter(r => r.offer === choice.offer) : bySize;
  const complete = modelReady && (!allowPrint || !!choice.print) && (finishes.length < 2 || finishes.includes(choice.finish || "")) &&
    sizeOptions.includes(choice.size || "") && (offers.length < 2 || offers.includes(choice.offer || ""));
  const candidate = complete && matches.length === 1 ? matches[0].variant : undefined;
  const inquiry = quote || requestSize || (complete && !candidate);
  const preview = candidate?.image || ((choice.model || choice.print) && modelReady
    ? withFinish.find(r => r.variant.image)?.variant.image : undefined);
  return {
    models: needModel ? models : [], modelReady, allowPrint, finishes, sizeOptions, offers, complete, inquiry, preview,
    requestSize, quote, candidate, variant: inquiry ? undefined : candidate,
    prices: withFinish.map(r => r.variant),
  };
}
