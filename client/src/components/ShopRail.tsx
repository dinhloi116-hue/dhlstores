import React from "react";
import { Link } from "wouter";
import { navigationDepartments } from "@/lib/departments";

export default function ShopRail({ vi, active }: { vi: boolean; active: string | null }) {
  const rail = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const row = rail.current;
    const selected = row?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!row || !selected || row.scrollWidth <= row.clientWidth) return;
    const left = selected.offsetLeft;
    if (left < row.scrollLeft || left + selected.offsetWidth > row.scrollLeft + row.clientWidth)
      row.scrollLeft = left - (row.clientWidth - selected.offsetWidth) / 2;
  }, [active,vi]);
  return (
    <nav className="shop-departments" aria-label={vi ? "Các gian hàng" : "Shop departments"}>
      <div ref={rail}>
        <Link href="/products" aria-current={active === "all" ? "page" : undefined}>{vi ? "Tất cả" : "Shop all"}</Link>
        {navigationDepartments.map(d => (
          <Link key={d.key} href={d.href} data-department={d.key} aria-current={active === d.key ? "page" : undefined}>
            {vi ? d.vi : d.en}
          </Link>
        ))}
      </div>
    </nav>
  );
}
