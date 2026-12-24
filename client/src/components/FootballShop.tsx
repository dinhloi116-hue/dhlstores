import React, { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";
import { Link } from "wouter";
import { departments, isKit } from "@/lib/departments";
import "./FootballShop.css";

type Department = (typeof departments)[number];
type Item = {
  categoryId: number;
  categorySlug?: string | null;
  type: string;
  slug: string;
  isActive?: boolean;
};

export function shelfItems<T extends Item>(products: T[], department: Department) {
  return products.filter(product => {
    if (product.isActive === false || product.categorySlug === "si") return false;
    if (department.key === "sale") return product.categorySlug === "do-thanh-ly";
    if (product.categorySlug === "do-thanh-ly") return false;
    if (department.key === "football") return isKit(product);
    if (department.key === "digital") return product.type === "digital" && product.categoryId !== 1;
    const type = department.key === "fonts" ? "digital" : "physical";
    return product.type === type && product.categoryId === department.id;
  });
}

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

// Only scroll the row that was selected, leaving the page at its current height.
export function Shelf({ department, vi, filters, children, count, compact = false }: {
  department: Department;
  vi: boolean;
  filters?: ReactNode;
  children: ReactNode;
  count: number;
  compact?: boolean;
}) {
  const row = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState({ back: false, next: false });
  const [filterOpen, setFilterOpen] = useState(false);
  const { key, href } = department;
  const title = key === "football" ? (vi ? "Áo mới về" : "New shirts") :
    key === "sale" ? (vi ? "Áo thanh lý" : "Clearance shirts") : vi ? department.vi : department.en;

  useEffect(() => {
    const node = row.current;
    if (!node) return;
    function update() {
      if (!node) return;
      const back = node.scrollLeft > 2;
      const next = node.scrollLeft + node.clientWidth < node.scrollWidth - 2;
      setCanScroll(prev => prev.back === back && prev.next === next ? prev : { back, next });
    }
    update();
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(update) : undefined;
    observer?.observe(node);
    node.addEventListener("scroll", update, { passive: true });
    return () => {
      observer?.disconnect();
      node.removeEventListener("scroll", update);
    };
  }, [count, compact]);

  function move(direction: number) {
    const node = row.current;
    if (!node) return;
    node.scrollBy({
      left: direction * (node.clientWidth + parseFloat(getComputedStyle(node).columnGap)),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }

  return (
    <section className="merch-shelf" aria-labelledby={`shelf-${key}`} data-shelf={key}>
      <div className="merch-head">
        <h2 id={`shelf-${key}`}>{title}</h2>
        {filters && (
          <button className="merch-filter" type="button" aria-expanded={filterOpen} aria-controls="kit-filters"
            onClick={() => setFilterOpen(!filterOpen)}>
            <SlidersHorizontal size={16} aria-hidden="true" /> {vi ? "Lọc áo" : "Filter"}
          </button>
        )}
        <Link href={href} aria-label={vi ? "Xem tất cả " + department.vi.toLowerCase() : "View all " + department.en.toLowerCase()}>
          {vi ? "Xem tất cả" : "View all"}
        </Link>
        {(canScroll.back || canScroll.next) && <div className="shelf-pager">
          <button type="button" aria-label={(vi ? "Xem trước · " : "Previous · ") + title} disabled={!canScroll.back} onClick={() => move(-1)}><ChevronLeft /></button>
          <button type="button" aria-label={(vi ? "Xem tiếp · " : "Next · ") + title} disabled={!canScroll.next} onClick={() => move(1)}><ChevronRight /></button>
        </div>}
      </div>
      {filters && <div hidden={!filterOpen} id="kit-filters" onClickCapture={() => row.current?.scrollTo({left:0})}>{filters}</div>}
      <div className="merch-row" ref={row}>{children}</div>
    </section>
  );
}
