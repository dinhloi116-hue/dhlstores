const origin = "https://dhlstores.com";
const cataloguePaths = ["/", "/products", "/products?type=physical", "/products?type=digital", "/tools"];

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

export function withProductSearchMetadata(html: string, product: {slug: string; title: string; description: string}) {
  const canonical = markupEscape(productUrl(product.slug));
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
  const tags = { "og:type": "product", "og:url": canonical, "og:title": title, "twitter:title": title };
  for (const [key, value] of Object.entries(tags)) page = replaceMeta(page, key, value);
  return page;
}
