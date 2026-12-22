import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { buildSitemapXml, withProductSearchMetadata } from "./sitemap";

describe("store sitemap", () => {
  it("keeps catalogue pages and includes newly published product slugs with canonical URLs", () => {
    const sitemap = buildSitemapXml([{slug: "font-dortmund"}, {slug: "font-psg-away-2"}, {slug: "new-kit"}]);
    expect(sitemap).toContain("<loc>https://dhlstores.com/</loc>");
    expect(sitemap).toContain("<loc>https://dhlstores.com/products/?type=digital</loc>");
    for (const slug of ["font-dortmund", "font-psg-away-2", "new-kit"]) {
      expect(sitemap).toContain(`<loc>https://dhlstores.com/product/${slug}</loc>`);
    }
  });

  it("encodes slugs as single path segments, deduplicates and drops invalid slugs", () => {
    const sitemap = buildSitemapXml([{slug: "chữ áo & số?"}, {slug: "chữ áo & số?"}, {slug: ""}, {slug: ".."}]);
    expect(sitemap.match(/<loc>https:\/\/dhlstores\.com\/product\/(?!thanh-ly<)/g)).toHaveLength(1);
    expect(sitemap).toContain("<loc>https://dhlstores.com/product/thanh-ly</loc>");
    expect(sitemap).toContain("<loc>https://dhlstores.com/product/ch%E1%BB%AF%20%C3%A1o%20%26%20s%E1%BB%91%3F</loc>");
    expect(sitemap).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
  });
});


describe("product search metadata", () => {
  it("identifies the product rather than the home page in the initial HTML", () => {
    const template = readFileSync(new URL("../../client/index.html", import.meta.url), "utf8");
    const page = withProductSearchMetadata(template, {slug: "font-dortmund", title: "Font A & B <UCL>", description: 'Tải SVG "đúng mẫu"'});
    expect(page).toContain('<link rel="canonical" href="https://dhlstores.com/product/font-dortmund" />');
    expect(page).toContain("<title>Font A &amp; B &lt;UCL&gt;</title>");
    expect(page).toContain('<meta name="description" content="Tải SVG &quot;đúng mẫu&quot;" />');
  });
});
