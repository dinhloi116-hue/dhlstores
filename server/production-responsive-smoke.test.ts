import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("production responsive smoke checker", () => {
  it("covers cache headers, production bundle markers, primary storefront routes and all target viewports", () => {
    const script = readFileSync(new URL("../scripts/production-responsive-smoke.mjs", import.meta.url), "utf8");

    expect(script).toContain("no-cache|no-store|must-revalidate");
    expect(script).toContain('bundle.includes("lg:hidden")');
    expect(script).toContain('bundle.includes("lg:block")');
    expect(script).toContain('bundle.includes("max-lg:inset-x-0")');
    expect(script).toContain('bundle.includes("IMAGE UPDATING")');
    expect(script).toContain('"/products?type=physical"');
    expect(script).toContain('"/product/fifa-asean-cup-2026-patch-tay?from_webdev=1"');
    expect(script).not.toContain('"/wholesale"');
    expect(script).toContain('["mobile", [390, 844]]');
    expect(script).toContain('["tablet", [863, 1013]]');
    expect(script).toContain('["desktop", [1280, 900]]');
    expect(script).toContain("scrollWidth > window.innerWidth + 1");
  });

  it("provides a fail-closed Cloudflare purge command without embedding credentials", () => {
    const script = readFileSync(new URL("../scripts/purge-cloudflare-cache.mjs", import.meta.url), "utf8");

    expect(script).toContain("CLOUDFLARE_API_TOKEN");
    expect(script).toContain("CLOUDFLARE_ZONE_ID");
    expect(script).toContain("purge_everything: true");
    expect(script).toContain("no purge request was sent");
    expect(script).not.toContain("Bearer ey");
  });
});
