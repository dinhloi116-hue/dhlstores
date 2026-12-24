import React from "react";
import { Link } from "wouter";
import { departments } from "@/lib/departments";

export default function ShopRail({ vi, active }: { vi: boolean; active: string | null }) {
  return (
    <nav className="shop-departments" aria-label={vi ? "Các gian hàng" : "Shop departments"}>
      <div>
        <Link href="/products" aria-current={active === "all" ? "page" : undefined}>{vi ? "Tất cả" : "Shop all"}</Link>
        {departments.map(d => (
          <Link key={d.key} href={d.href} data-department={d.key} aria-current={active === d.key ? "page" : undefined}>
            {vi ? d.vi : d.en}
          </Link>
        ))}
      </div>
    </nav>
  );
}
