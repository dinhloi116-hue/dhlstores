import { afterEach, expect, it, vi } from "vitest";
import { copyDriveGallery } from "./drive-listing";
import { digitalBase } from "../shared/digital-payment";
import { orderUnitVnd } from "../shared/fontPrice";

vi.mock("./storage", () => ({ storagePut: async (key: string) => ({ url: "/storage/"+key }) }));
afterEach(() => { vi.unstubAllGlobals(); });

it("bounds concurrent gallery transfers across products, including after a failed import", async () => {
  const files = Array.from({ length: 5 }, (_, i) => "https://lh3.googleusercontent.com/d/examplephotos"+i+"=w1600");
  let active = 0;
  let peak = 0;
  const load = vi.fn(async () => {
    peak = Math.max(peak, ++active);
    await new Promise(r=>setTimeout(r, 3));
    active--;
    return new Response("test", { headers: { "content-type": "image/png" } });
  });
  load.mockResolvedValueOnce(new Response("unavailable", { status: 503 }));
  vi.stubGlobal("fetch", load);
  await expect(copyDriveGallery([files[0]])).rejects.toThrow();
  const result = await Promise.all([copyDriveGallery(files), copyDriveGallery(files)]);
  expect(peak).toBe(2);
  for (const list of result) {
    expect(list).toHaveLength(files.length);
    expect(list.every(u => u.startsWith("/storage/catalog/drive/"))).toBe(true);
  }
});

it("charges catalog USD on both old and new releases with a fallback for unpriced fonts", () => {
  const product = {type:"digital", categoryId:1, price:99000, priceUsd:"4.99", slug:"font-chelsea-2017-18-third-cup-aqua"};
  expect(orderUnitVnd(product, 99000, false)).toBe(99000);
  expect(digitalBase([{product, quantity:1}])).toBe(124750);
  expect(digitalBase([{product:{...product, slug:"legacy"}, quantity:1}])).toBe(124750);
  expect(digitalBase([{product:{...product, priceUsd:null}, quantity:1}])).toBe(100000);
});
