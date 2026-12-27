import { expect, it } from "vitest";
import { gumroadBase, gumroadCheckout, gumroadKey, gumroadSetting, listingCode, verifiedListings } from "../shared/gumroad";
import { releases } from "./migrations/digital-retail-20261227";

const p = { id: 401, sku: "EPL-2327-FULL5", type:"digital", slug:"font-vector-epl-2023-2027-full-5-colors" };

it("binds the 15 reviewed permalinks to the correct digital SKUs and editions", () => {
  const urls = new Map<string, string>();
  for (const [sku, slug] of releases) {
    const offer = gumroadCheckout({...p, sku, slug}, 1, {});
    if (offer) urls.set(sku, offer.url.slice(gumroadBase.length));
  }
  expect(Object.fromEntries(urls)).toEqual({
    "MANCITY-2627-CUP": "fyhoqk?wanted=true",
    "ASROMA-2627-HOME": "vofvm?wanted=true",
    "ARGENTINA-2026-HOME-NW": "wjpwwx?wanted=true",
    "FRANCE-2026-HOME-WC": "clqfew?wanted=true",
    "BAYERN-2627-AWAY-NR": "oxpuum?wanted=true",
    "BAYERN-2627-HOME-WG": "syqnyh?wanted=true",
    "EPL-2327-FULL5": "uvipzx?wanted=true",
    "MILAN-0607-HOME-GOLD": "xukrp?wanted=true",
    "TOLUCA-2627-SPECIAL-AVEGA9": "rksvxq?wanted=true",
    "PSG-2627-AWAY2": "fbmkc?wanted=true",
    "BVB-2627-UCL-YELLOW": "omgqb?wanted=true",
    "REAL-2018-CHAMPIONS13": "gfrwxb?wanted=true",
    "PSG-2627-UCL-THIRD": "dewiz?wanted=true",
    "ITALY-2026-AWAY": "oowfhf?wanted=true",
    "ARGENTINA-2026-SPECIAL-BG": "bqpvki?wanted=true",
  });
  expect(new Set(verifiedListings.map(l=>l.code)).size).toBe(verifiedListings.length);
});

it("excludes wholesale, physical, inactive, ambiguous, missing and bulk orders", () => {
  for (const change of [{categorySlug:"si"},{type:"physical"},{isActive:false},{sku:"UNKNOWN"},{slug:"wrong-season"}]) {
    expect(gumroadCheckout({...p,...change},1,{})).toBeNull();
  }
  expect(gumroadCheckout(p,1,undefined)).toBeNull();
  expect(gumroadCheckout(undefined,1,{})).toBeNull();
  for (const q of [0, 2, 5, 10, 20]) expect(gumroadCheckout(p,q,{})).toBeNull();
});

it("rejects untrusted domains and invalid or duplicate listings", () => {
  for (const link of ["https://gumroad.com/l/example","https://dinhloi8.gumroad.com.fake/l/test",
      "javascript:alert(1)",gumroadBase+"a/b",gumroadBase+"%2f",gumroadBase+"../other",gumroadBase+""]) {
    expect(listingCode(link)).toBeNull();
    expect(()=>gumroadSetting(p,{},link,100)).toThrow();
  }
  expect(()=>gumroadSetting(p,{},gumroadBase+"fbmkc",499)).toThrow();
  expect(()=>gumroadSetting(p,{},gumroadBase+"test",0)).toThrow();
  expect(()=>gumroadSetting({...p,type:"physical"},{},gumroadBase+"test",499)).toThrow();
});

it("preserves override price, strips all input parameters and respects admin disable", () => {
  const key = gumroadKey(p.id);
  const settings = {[key]:gumroadSetting(p, {}, gumroadBase+"a-b_C/?price=0&email=test#x", 699)};
  expect(gumroadCheckout(p,1,settings)).toEqual({url:gumroadBase+"a-b_C?wanted=true",cents:699});
  expect(()=>gumroadSetting({...p,id:403,sku:"OTHER"},settings,gumroadBase+"a-b_C",499)).toThrow();
  expect(gumroadCheckout({...p,sku:"NEW"},1,settings)).toBeNull();
  expect(gumroadCheckout(p,1,{[key]:gumroadSetting(p,settings,"",0)})).toBeNull();
  expect(gumroadCheckout(p,1,{[key]:"malformed"})).toBeNull();
});
