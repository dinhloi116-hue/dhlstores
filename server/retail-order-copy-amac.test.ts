import { it } from "vitest";
import assert from "node:assert/strict";
import { stripRetailOrderCopy, publicRetailProductCopy, retailBuyLabel, retailAvailabilityLabel, retailSearchAvailability, retailChoiceLabel } from "../shared/retail-copy";
import { amacFootballHref, amacFootballSlug, departments } from "../shared/departments";
import { isKit, kitCategories, isApparel, legacyChart, chartLibrary } from "../shared/size-charts";
import { catalogSeo, catalogPaths } from "../shared/catalog-seo";

it("removes retail reorder labels and estimated times while leaving stock, SKU and fulfillment data unchanged", () => {
  const fl="Ảnh mẫu thiết kế hãng; nhận đặt trước, xác nhận màu, size và thời gian giao trước khi chốt. Giá 180.000đ/bộ. Đặt đội từ 10 bộ tặng bóng.";
  const txt=stripRetailOrderCopy(fl,true);
  assert.ok(!/đặt trước/i.test(txt));
  assert.ok(txt.includes("xác nhận màu, size") && txt.includes("180.000đ/bộ") && txt.includes("Đặt đội từ 10 bộ tặng bóng"));
  assert.equal(stripRetailOrderCopy("Hàng đặt trước. Dự kiến giao trong 7–10 ngày.",true),"");
  assert.equal(stripRetailOrderCopy("Hàng đặt trước 5 ngày",true),"");
  assert.equal(stripRetailOrderCopy("Hàng order, không phải hàng có sẵn.",true),"");
  assert.equal(stripRetailOrderCopy("Pre-order only. Estimated delivery in 7–10 days.",true),"");
  assert.ok(stripRetailOrderCopy("Nhận đặt trước qua Zalo. Số lẻ 40.000đ.",true).includes("Zalo. Số lẻ 40.000đ."));
  assert.ok(stripRetailOrderCopy("Preorder via Zalo. Single digit 40,000 VND.",true).includes("Zalo. Single digit 40,000 VND."));
  assert.equal(stripRetailOrderCopy("Áo bóng đá – Hàng đặt trước.",true),"Áo bóng đá");
  assert.equal(stripRetailOrderCopy("Size S–6XL. Xác nhận mẫu trước khi đặt hàng.",true),"Size S–6XL. Xác nhận mẫu trước khi đặt hàng.");
  assert.equal(stripRetailOrderCopy("Áo có sẵn. Giao trong 2–5 ngày.",false),"Áo có sẵn. Giao trong 2–5 ngày.");
  const src={type:"physical",categorySlug:"quan-ao-bong-chuyen",name:"AMAC FLUX – Hàng đặt trước",description:fl,descriptionEn:"Pre-order only. Size S–6XL.",specs:"Hàng đặt trước 5 ngày\\nSize M",orderOnly:true,stock:0,price:"180000",sku:"DHL-P-1590003"};
  const p=publicRetailProductCopy(src);
  assert.equal(p.name,"AMAC FLUX");assert.equal(p.orderOnly,true);assert.equal(p.stock,0);assert.equal(p.price,src.price);assert.equal(p.sku,src.sku);assert.equal(src.name,"AMAC FLUX – Hàng đặt trước");assert.equal(p.descriptionEn,"Size S–6XL.");
  assert.equal(publicRetailProductCopy({...src,categorySlug:"si"}).name,src.name);assert.equal(publicRetailProductCopy({...src,type:"digital"}).description,src.description);
  assert.equal(retailBuyLabel(true,"vi",false),"Mua ngay");assert.equal(retailBuyLabel(true,"en",false),"Buy now");assert.equal(retailBuyLabel(true,"vi",true),"Đặt trước");
  assert.equal(retailAvailabilityLabel(true,"vi",false),undefined);assert.equal(retailAvailabilityLabel(true,"en",false),undefined);assert.equal(retailAvailabilityLabel(false,"vi",false),"Có sẵn");
  assert.equal(retailSearchAvailability(true,false),undefined);assert.equal(retailSearchAvailability(false,false),"https://schema.org/InStock");
  assert.equal(retailChoiceLabel("Đặt trước","vi"),"Đặt hàng");assert.equal(retailChoiceLabel("Preorder","en"),"Order");assert.equal(retailChoiceLabel("Navy phối hồng sen","vi"),"Navy phối hồng sen");
  
});

it("places AMAC football apparel in a distinct child department with the shared chart", () => {
  const p={type:"physical",slug:"amac-kingdom-bo-bong-da",categorySlug:amacFootballSlug,name:"Bộ AMAC KINGDOM"};
  assert.equal(amacFootballHref,"/products?department=football&category=quan-ao-bong-da-amac");
  assert.ok(kitCategories.has(p.categorySlug));assert.ok(isKit(p));assert.ok(isApparel(p));assert.equal(legacyChart(p,chartLibrary())?.id,"brand-amac");
  assert.equal(catalogSeo("?department=football&category=quan-ao-bong-da-amac").title,"Áo bóng đá AMAC | DHL Stores");
  assert.equal(catalogSeo("?department=football&category=quan-ao-bong-da-amac",true).title,"AMAC Football Apparel | DHL Stores");
  assert.ok(catalogPaths.includes("/products/?department=football&category=quan-ao-bong-da-amac"));
  assert.equal(departments.find(d=>d.key==="football")?.href,"/products?department=football");
  assert.equal(departments.find(d=>d.key==="volleyball")?.href,"/products?department=volleyball");
});
