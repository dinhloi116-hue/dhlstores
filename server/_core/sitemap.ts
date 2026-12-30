import { retailSearchAvailability } from "../../shared/retail-copy";
import {articleParts} from "../../shared/guide-display";
import { policies } from "../../shared/policies";
import { mu0708Listing, mu0708Slug } from "../../shared/mu-0708-ucl-home-listing";
import { manCityCupListing, manCityCupSlug } from "../../shared/man-city-2627-cup-listing";
import { romaListing, romaSlug } from "../../shared/roma-2627-home-listing";
import { chivasListing, chivasSlug } from "../../shared/chivas-2627-ddm-listing";
import { epl1723Listing, epl1723Slug } from "../../shared/epl-1723-full5-listing";
import { franceListing, franceSlug } from "../../shared/france-wc26-listing";
import { germanyLegendsListing, germanyLegendsSlug } from "../../shared/germany-legends-listing";
import { sharePreview, shareSize } from "../../shared/product-share";
import { catalogPaths, catalogSeo } from "../../shared/catalog-seo";
const origin = "https://dhlstores.com";
const cataloguePaths = ["/", ...catalogPaths, "/product/thanh-ly", "/tools", ...policies.map(([path]) => path)];

function markupEscape(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function productUrl(slug: string) {
  return `${origin}/product/${encodeURIComponent(slug)}`;
}

export function buildSitemapXml(products: readonly {slug: string}[]) {
  const slugs = [...new Set(products.map(({ slug }) => slug)
    .filter(slug => slug.trim() && slug !== "." && slug !== ".."))].sort();
  const urls = [...cataloguePaths.map(path => origin + path), ...slugs.map(productUrl)];
  const entries = urls.map(url => `  <url><loc>${markupEscape(url)}</loc></url>`).join("\n");
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries + '\n</urlset>\n';
}

export function withProductSearchMetadata(html: string, product: {slug: string; title: string; description: string; image?: string | null; gallery?:string[]; share?:unknown; price?:string; english?:boolean; explicitEnglish?:boolean; body?:string; orderOnly?:boolean}) {
  const lang=product.english?"en":"vi";
  const listing = product.slug === epl1723Slug ? epl1723Listing[lang]
    : product.slug === franceSlug ? franceListing[lang]
    : product.slug === chivasSlug ? chivasListing[lang] : product.slug === romaSlug ? romaListing[lang] : product.slug === manCityCupSlug ? manCityCupListing[lang] : product.slug === mu0708Slug ? mu0708Listing[lang] : undefined;
  const german = product.slug===germanyLegendsSlug ? germanyLegendsListing[lang] : undefined;
  const curated = /Chọn từng|Choose a (colour|player)/i.test(product.title) ? undefined : listing ?? german;
  const title = curated?.title ?? product.title;
  const description = curated?.meta || product.description || title + " | DHL Stores";
  const cover = sharePreview(product.slug,product.image,product.gallery);
  const shared = product.share === cover.rev;
  let page = withPageMetadata(html, {title,description,canonical:cover.canonical}, "product",
    (shared ? cover.url : cover.canonical) + (product.explicitEnglish ? (shared ? "&lang=en" : "?lang=en") : ""));
  page=page.replace(/<html lang="(?:en|vi)"/, '<html lang="'+lang+'"');
  if(product.body){
    const blocks=articleParts(product.body).map(({body,heading})=>{
      const tag=heading?"h2":"p";
      return "<"+tag+' style="margin:1em 0;white-space:pre-line">'+markupEscape(body)+"</"+tag+">";
    }).join("");
    const summary='<main style="max-width:760px;margin:auto;padding:32px 18px;font:16px/1.7 system-ui;color:#142c45"><h1 style="font-size:26px;font-weight:bold">'+markupEscape(product.title)+'</h1>'+blocks+"</main>";
    page=page.replace(/(<div id="root">)\s*<main\b[^>]*>[^]*?<\/main>/,(_s,root)=>root+summary);
  }
  const schema={
    "@context":"https://schema.org","@type":"Product",name:product.title,description,
    inLanguage:lang,url:cover.canonical,image:cover.original?[cover.image]:undefined,
    brand:{"@type":"Brand",name:"DHL SPORTS"},
    offers:Number(product.price)>0?{"@type":"Offer",url:cover.canonical,priceCurrency:product.english?"USD":"VND",price:product.price,
      availability:retailSearchAvailability(product.orderOnly)}:undefined
  };
  page=page.replace("</head>",()=>`<script id="dhl-product-jsonld" type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script></head>`);
  if (!cover.original) return page;
  // Discard all template image tags, including reordered attributes, before inserting one complete set.
  const image = markupEscape(cover.image);
  const alt = markupEscape(listing?.alts[0] || product.title);
  const tags = [
    '<meta property="og:image" content="'+image+'" />',
    '<meta property="og:image:secure_url" content="'+image+'" />',
    '<meta property="og:image:type" content="image/jpeg" />',
    '<meta property="og:image:width" content="'+shareSize+'" />',
    '<meta property="og:image:height" content="'+shareSize+'" />',
    '<meta property="og:image:alt" content="'+alt+'" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    '<meta name="twitter:image" content="'+image+'" />',
    '<meta name="twitter:image:alt" content="'+alt+'" />',
    '<link rel="image_src" href="'+image+'" />',
  ].join("\n    ");
  page = page.replace(/<meta\b[^>]*\b(?:property|name)\s*=\s*["'](?:og:image(?::[\w-]+)?|twitter:(?:card|image(?::[\w-]+)?))["'][^>]*>/gi,"")
    .replace(/<link\b[^>]*\brel=["']image_src["'][^>]*>/gi,"")
    .replace(/<\/head>/i,()=>tags+"\n  </head>");
  if(!product.english) page=page.replace('<html lang="en"', '<html lang="vi"')
    .replace('property="og:locale" content="en_US"', 'property="og:locale" content="vi_VN"')
    .replace('property="og:locale:alternate" content="vi_VN"', 'property="og:locale:alternate" content="en_US"');
  return page;
}

export function withCatalogMetadata(html: string, search: string) {
  return withPageMetadata(html, catalogSeo(search), "website");
}

function withPageMetadata(html: string, product: {title:string; description:string; canonical:string}, type:string, shareUrl=product.canonical) {
  const canonical = markupEscape(product.canonical);
  const title = markupEscape(product.title);
  const description = markupEscape(product.description);
  const replaceMeta = (source: string, key: string, value: string) => {
    const attr = key.startsWith("og:") ? "property" : "name";
    return source.replace(new RegExp(`<meta ${attr}="${key}" content="[^"]*"\\s*/?>`),
      () => `<meta ${attr}="${key}" content="${value}" />`);
  };
  let page = html.replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, () => `<link rel="canonical" href="${canonical}" />`);
  if (description) page = replaceMeta(replaceMeta(replaceMeta(page, "description", description), "og:description", description), "twitter:description", description);
  const tags = { "og:type": type, "og:url": markupEscape(shareUrl), "og:title": title, "twitter:title": title };
  for (const [key, value] of Object.entries(tags)) page = replaceMeta(page, key, value);
  return page;
}
