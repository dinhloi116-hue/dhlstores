import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Router } from "wouter";
import FootballShop from "../client/src/components/FootballShop";
import { departments } from "../client/src/lib/departments";

function render(vi: boolean, clearanceCount?: number) {
  return renderToStaticMarkup(createElement(Router, { ssrPath: "/" },
    createElement(FootballShop, { vi, clearanceCount })));
}

describe("Football shop entrance", () => {
  it.each([true, false])("links all seven departments in the selected language (vi=%s)", vi => {
    const html = render(vi, 12);
    const nav = html.split("<nav")[1].split("</nav>")[0];
    expect(nav.match(/data-department=/g)).toHaveLength(7);
    for (const d of departments) {
      expect(nav.split('href="' + d.href + '"')).toHaveLength(2);
      expect(nav).toContain(">" + (vi ? d.vi : d.en) + "<");
    }
    expect(nav).toContain(vi ? "12 mẫu áo" : "12 kits");
    expect(nav).not.toContain("NaN");
  });

  it("keeps the shop and both shortcuts accessible before stock loads", () => {
    const html = render(true);
    const entrance = html.split("</section>")[0];
    expect(entrance).toContain('href="/product/thanh-ly"');
    expect(entrance).toContain('href="/products?department=football"');
    expect(html).not.toContain("stand-stock");
    expect(render(false, 0)).not.toContain("stand-stock");
    for (const name of ["stands", "departments"]) {
      const bytes = readFileSync(new URL("../client/public/shop/" + name + ".webp", import.meta.url));
      expect(bytes.toString("ascii", 8, 12)).toBe("WEBP");
    }
  });
});
