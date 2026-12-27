import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {describe, expect, it} from "vitest";
import {CatalogImage} from "../client/src/components/CatalogImage";
import {buildRetailVariantMatrix, exactRetailVariant, retailPreviewImage} from "../client/src/lib/retail-variant-selection";
import {previewPath} from "../shared/catalog-images";

const red = "/storage/catalog/drive/red_1234efab.jpg";
const blue = "/storage/catalog/drive/blue_70891234.jpg";
const matrix = buildRetailVariantMatrix([
  {id:1, color:"Red", size:"S", image:red},
  {id:2, color:"Red", size:"M", image:red},
  {id:3, color:"Blue",size:"M", image:blue},
]);

describe("SKU pictures", () => {
  it("shows the matching colour before size without selecting a purchasable SKU", () => {
    const selection = {"Màu sắc":"Red"};
    expect(retailPreviewImage(matrix, selection)).toBe(red);
    expect(exactRetailVariant(matrix, selection)).toBeUndefined();
    expect(exactRetailVariant(matrix, {...selection, "Kích cỡ":"M"})?.id).toBe(2);
    expect(retailPreviewImage(matrix, {"Màu sắc":"Blue"})).toBe(blue);
  });
  it("does not guess the picture on clear or when several colours match", () => {
    expect(retailPreviewImage(matrix, {})).toBeUndefined();
    expect(retailPreviewImage(matrix, {"Kích cỡ":"M"})).toBeUndefined();
  });
  it.each([red, blue, "https://lh3.googleusercontent.com/d/photo=w1600"])(
    "paints the same small URL as the picker on first render for %s", src => {
      const markup = renderToStaticMarkup(createElement(CatalogImage, {src, size:960, instantPreview:true}));
      expect(markup).toContain('src="' + previewPath(src,160) + '"');
      expect(markup).toContain('loading="eager"');
      expect(markup).not.toContain(previewPath(src,960));
    });
  it("keeps the normal cover and unresizable sources intact", () => {
    const cover = renderToStaticMarkup(createElement(CatalogImage, {src:red, size:960}));
    expect(cover).toContain(previewPath(red,960));
    const src = "https://example.com/variant.jpg";
    expect(renderToStaticMarkup(createElement(CatalogImage, {src,size:960,instantPreview:true}))).toContain(src);
  });
});
