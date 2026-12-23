import { policies } from "../../shared/policies";
import { mu0708Listing, mu0708Slug } from "../../shared/mu-0708-ucl-home-listing";
import { manCityCupListing, manCityCupSlug } from "../../shared/man-city-2627-cup-listing";
import { romaListing, romaSlug } from "../../shared/roma-2627-home-listing";
import { chivasListing, chivasSlug } from "../../shared/chivas-2627-ddm-listing";
import { epl1723Listing, epl1723Slug } from "../../shared/epl-1723-full5-listing";
import { franceListing, franceSlug } from "../../shared/france-wc26-listing";
import { productShareImage, retroSlug } from "../../shared/product-share";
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

export function withProductSearchMetadata(html: string, product: {slug: string; title: string; description: string; image?: string | null}) {
  const listing = product.slug === epl1723Slug ? epl1723Listing.vi
    : product.slug === franceSlug ? franceListing.vi
    : product.slug === chivasSlug ? chivasListing.vi : product.slug === romaSlug ? romaListing.vi : product.slug === manCityCupSlug ? manCityCupListing.vi : product.slug === mu0708Slug ? mu0708Listing.vi : undefined;
  const metadata = listing ? { title: listing.title, description: listing.meta } : product;
  const page = withPageMetadata(html, {...metadata, canonical: productUrl(product.slug)}, "product");
  const cover = productShareImage(product.slug, product.image);
  if (!cover) return page;
  const image = markupEscape(cover);
  const alt = markupEscape(listing?.alts[0] ?? product.title);
  const dimensions = product.slug === retroSlug
    ? '<meta property="og:image:type" content="image/jpeg" /><meta property="og:image:width" content="1200" /><meta property="og:image:height" content="1200" />'
    : "";
  return page
    .replace(/<meta property="og:image" content="[^"]*"\s*\/?>/, () =>
      `<meta property="og:image" content="${image}" />${dimensions}<meta property="og:image:alt" content="${alt}" />`)
    .replace(/<meta name="twitter:image" content="[^"]*"\s*\/?>/, () =>
      `<meta name="twitter:image" content="${image}" /><meta name="twitter:image:alt" content="${alt}" />`);
}

export function withCatalogMetadata(html: string, search: string) {
  return withPageMetadata(html, catalogSeo(search), "website");
}

function withPageMetadata(html: string, product: {title:string; description:string; canonical:string}, type:string) {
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
  const tags = { "og:type": type, "og:url": canonical, "og:title": title, "twitter:title": title };
  for (const [key, value] of Object.entries(tags)) page = replaceMeta(page, key, value);
  return page;
}
