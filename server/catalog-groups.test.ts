import { expect, it } from "vitest";
import { groupedCatalog } from "../client/src/lib/catalogGroups";
import { englishPrices } from "../client/src/lib/catalogLocale";
import { formatLocalizedPrice } from "../client/src/lib/pricing";

it("groups teams and competitions independently without repeating items",()=>{
  const rows=["arsenal-retro","argentina-messi","psg-ucl-third","premier-league","other"].map(slug=>({name:slug,slug,categorySlug:"ao-player-doi-tuyen-quoc-gia"}));
  expect(groupedCatalog(rows,"national",true).items).toEqual([rows[1]]);
  expect(groupedCatalog(rows,"club",false).items).toEqual([rows[0],rows[2]]);
  expect(groupedCatalog(rows,"league",false).items).toEqual([rows[2],rows[3]]);
  expect(groupedCatalog(rows,"all",true).items).toEqual(rows);
});
it("uses the same USD amounts for PSG copy and order rows",()=>{
  expect(englishPrices("40,000 VND / 70,000 VND / 90,000 VND")).toBe("$3.20 / $5.60 / $7.20");
  expect(formatLocalizedPrice(200000,"en")).toBe("$16.00");
  expect(englishPrices("VND 230,000")).toBe("$18.40");
});
