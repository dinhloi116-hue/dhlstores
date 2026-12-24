import React from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { departments } from "@/lib/departments";
import "./FootballShop.css";

// Each department has a fixed spot on the 4 × 2 photo sheet, even if the menu is reordered.
const tiles: Record<string, number> = { football: 0, fonts: 1, nameset: 2, patch: 3, print: 4, digital: 5, sale: 6 };

export default function FootballShop({ vi, clearanceCount }: { vi: boolean; clearanceCount?: number }) {
  const kits = departments.find(d => d.key === "football")!;
  const sale = departments.find(d => d.key === "sale")!;
  return (
    <>
      <section className="kit-store" aria-labelledby="kit-store-title">
        <img src="/shop/stands.webp" alt="ĐHL SPORTS" width="2172" height="724" fetchPriority="high" />
        <div className="kit-store-copy">
          <h1 id="kit-store-title">{vi ? "Cửa hàng" : "Football"} <span>{vi ? "bóng đá" : "store"}</span></h1>
          <div className="kit-store-actions">
            <Link href={kits.href}>{vi ? "Chọn áo đấu" : "Shop kits"} <ArrowRight aria-hidden="true" size={18} /></Link>
            <Link href={sale.href}>{vi ? "Áo thanh lý" : "Clearance"} <ArrowUpRight aria-hidden="true" size={17} /></Link>
          </div>
        </div>
      </section>
      <section aria-labelledby="store-departments" className="pt-5 sm:pt-7">
        <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
          <h2 className="store-heading" id="store-departments">{vi ? "Các gian hàng" : "Departments"}</h2>
          <Link className="inline-flex min-h-10 items-center gap-1 text-xs font-bold hover:underline sm:text-sm" href="/products">
            {vi ? "Tất cả sản phẩm" : "All products"} <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </div>
        <nav className="kit-stands" aria-labelledby="store-departments">
          {departments.map((d, index) => {
            const tile = tiles[d.key];
            const isSale = d.key === "sale";
            return (
              <Link key={d.key} href={d.href} className="kit-stand" data-department={d.key}>
                <span aria-hidden="true" className="stand-photo" style={{
                  backgroundPosition: `${(tile % 4) * 100 / 3}% ${Math.floor(tile / 4) * 100}%`,
                }} />
                <span className="stand-number" aria-hidden="true">{vi ? "Gian" : "Shop"} {String(index + 1).padStart(2, "0")}</span>
                <span className="stand-title">{vi ? d.vi : d.en}</span>
                {isSale && !!clearanceCount && <span className="stand-stock">{clearanceCount} {vi ? "mẫu áo" : "kits"}</span>}
                <ArrowUpRight className="stand-arrow" aria-hidden="true" />
              </Link>
            );
          })}
        </nav>
      </section>
    </>
  );
}
