import { describe, expect, it, vi } from "vitest";
import sharp from "sharp";
import { catalogCache } from "./catalog-images";
import { imageSource, previewPath } from "../shared/catalog-images";
import { resizePhoto } from "./image-resize";

const photo = "/storage/catalog/drive/preview_ab12cd34.png";
const source = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 4, background: "#093a6666" } }).png().toBuffer();

describe("catalog images", () => {
  it("uses the same derivative for relative and absolute storefront photos", () => {
    const path = "/previews/epl-1723-full5/1.jpg";
    expect(previewPath("https://dhlstores.com"+path, 160)).toBe(previewPath(path, 160));
    expect(previewPath(path, 160)).toBe("/catalog-images/v1/160/previews/epl-1723-full5/1.jpg.webp");
    expect(imageSource(photo)).toBe("stored");
    expect(imageSource("/storage/catalog/excel-drive/123-example_6e5fe001.jpg")).toBe("stored");
    expect(imageSource("/manus-storage/Scotland_Retro_10_6e5fe001.jpg")).toBe("stored");
    expect(previewPath("https://lh3.googleusercontent.com/d/photo=w1600",480)).toMatch(/=w480$/);
  });
  it("leaves unrelated resources, private links and payment images untouched", () => {
    for (const path of ["/storage/users/12/withdrawal-qr_ab12cd34.jpg", "/storage/downloads/art_ab12cd34.png",
      "/previews/x.jpg?signature=example", "/payment-marks/visa.svg","/previews/x.gif","https://qr.sepay.vn/img?amount=99",
      "https://example.com/previews/x.png", "/storage/catalog/../private/x_ab12cd34.png"]) {
      expect(imageSource(path)).toBeUndefined();
      expect(previewPath(path,160)).toBe(path);
    }
  });
  it("preserves aspect and transparency without upscaling", async () => {
    const small = await resizePhoto(await source(300,600),160);
    expect(await sharp(small).metadata()).toMatchObject({width:80,height:160,format:"webp",hasAlpha:true});
    expect(await sharp(await resizePhoto(await source(75,50),480)).metadata()).toMatchObject({width:75,height:50});
  });
  it("coalesces requests and keeps different widths separate", async () => {
    const read = vi.fn(async () => source(720,720));
    const get = catalogCache(read);
    const [a,b] = await Promise.all([get(photo,160),get(photo,160)]);
    expect(a).toBe(b);
    expect(await get(photo,160)).toBe(a);
    expect(read).toHaveBeenCalledOnce();
    expect(await sharp(await get(photo,480)).metadata()).toMatchObject({width:480});
    expect(read).toHaveBeenCalledTimes(2);
  });
  it("allows a retry after a transient read failure",async () => {
    const read = vi.fn(async () => source(180,180)).mockRejectedValueOnce(new Error("Busy"));
    const get = catalogCache(read);
    await expect(get(photo,160)).rejects.toThrow("Busy");
    expect(await sharp(await get(photo,160)).metadata()).toMatchObject({width:160});
  });
});
