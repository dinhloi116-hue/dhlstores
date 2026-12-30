import { Link } from "wouter";
import { publicDepartments, type ShopCategory } from "@shared/shop-categories";

export default function ShopRail({ vi, active, categories }: { vi: boolean; active: string | null; categories?:ShopCategory[] }) {
  return (
    <nav className="shop-departments" aria-label={vi ? "Các gian hàng" : "Shop departments"}>
      <div>
        <Link href="/products" aria-current={active === "all" ? "page" : undefined}>{vi ? "Tất cả" : "Shop all"}</Link>
        {publicDepartments(categories).map(d => (
          <Link key={d.key} href={d.href} data-department={d.key} aria-current={active === d.key ? "page" : undefined}>
            {vi ? d.vi : d.en}
          </Link>
        ))}
      </div>
    </nav>
  );
}
