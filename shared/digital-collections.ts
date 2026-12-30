// Shared by the home page previews, destination links and the file browser.
export const collections = {
  "fonts-patches": {
    href: "/products?type=digital&collection=fonts-patches",
    vi: "Font & Patch", en: "Fonts & patches",
    detailVi: "Font áo đấu, tên số và huy hiệu", detailEn: "Jersey fonts, namesets and badges",
  },
  "shirt-art": {
    href: "/products?type=digital&collection=shirt-art",
    vi: "File in áo", en: "T-shirt print files",
    detailVi: "Hình tram và PNG nền trong suốt", detailEn: "Halftones and transparent PNGs",
  },
} as const;
export type Collection = keyof typeof collections;

export function selectedCollection(params:URLSearchParams):Collection|undefined {
  const key=params.get("collection");
  if (params.get("type")==="digital" && !params.has("department") &&
      (key==="fonts-patches" || key==="shirt-art")) return key;
}

type Entry={slug:string;categoryId:number;categorySlug?:string|null};
export function digitalKind(p:Entry) {
  // Some fixed namesets were originally filed under fonts or general vector art.
  if (/^(?:nameset-|ten-so-|germany-legends|real-madrid-champions-13-2018-vector$)/.test(p.slug)) return "names";
  if (/patch|huy-hieu/.test(p.slug) || p.categorySlug==="patch-badge") return "patch";
  if (p.categoryId===1 || /font/.test(p.slug)) return "font";
  if (p.categorySlug==="ten-so-ao-bong-da") return "names";
  if (p.categorySlug==="file-in-ao-dtf" || p.slug==="halloween-cute-png-bundle-20-mau" ||
      p.slug==="los-gardelitos-vol-01-6-hinh-tram-png-ao-toi-mau") return "print";
  return "other";
}
export function collectionFor(p:Entry):Collection|undefined {
  const kind=digitalKind(p);
  if (kind==="print") return "shirt-art";
  if (kind==="font" || kind==="patch" || kind==="names") return "fonts-patches";
}
