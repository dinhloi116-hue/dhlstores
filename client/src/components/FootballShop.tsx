import React from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { departments } from "@/lib/departments";
import "./FootballShop.css";

export function ShopSign({ logo, home }: { logo: string; home: string }) {
  return (
    <Link className="club-sign" href="/" aria-label={`ĐHL Sports · ${home}`}>
      <span className="club-stripes" aria-hidden="true" />
      <img width="40" height="40" src={logo} alt="" />
      <span className="club-name">ĐHL SPORTS</span>
      <span className="club-stripes" aria-hidden="true" />
    </Link>
  );
}

// Existing product photos and artwork. No product query needed on the landing page.
const covers = [
  ["football", "/store/27.webp"],
  ["print", "/storage/catalog/1798008888747-NoqmssWq-IMG_20261223_133850_24018a89.jpg"],
  ["nameset", "/previews/psg-a2/0.webp"],
  ["patch", "/store/13.webp"],
  ["fonts", "/previews/epl-1723-full5/1.jpg"],
  ["digital", "/previews/real-champions-13/1.png"],
  ["sale", "/clearance/2026-12-18/20.webp"],
  ["all", "/storage/catalog/1798005782015-jeqEw5v4-01_69016f50.jpg"],
] as const;

export function ShopTiles({ vi }: { vi: boolean }) {
  return <nav className="store-floor" aria-labelledby="department-heading">
    <h1 id="department-heading">{vi ? "Danh mục sản phẩm" : "Shop by category"}</h1>
    <div className="shop-tiles">
      {covers.map(([key, src]) => {
        const item = key === "all" ? {vi: "Tất cả sản phẩm", en: "Shop all", href: "/products"} :
          departments.find(d => d.key === key)!;
        return <Link key={key} href={item.href} data-tile={key}>
          <div><img src={src} alt="" decoding="async"
            onError={e => { e.currentTarget.hidden = true; }} /></div>
          <span>{vi ? item.vi : item.en}<ArrowUpRight size={19} aria-hidden="true" /></span>
        </Link>;
      })}
    </div>
  </nav>;
}
