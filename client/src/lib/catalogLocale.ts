import { formatLocalizedPrice } from "./pricing";
import type { Language } from "@/lib/i18n";

type LocalizedCatalogText = {
  name: string;
  nameEn?: string | null;
  description?: string | null;
  descriptionEn?: string | null;
};

export function catalogName(item: LocalizedCatalogText, lang: Language) {
  return lang === "en" && item.nameEn?.trim() ? item.nameEn : item.name;
}

export function catalogDescription(item: LocalizedCatalogText, lang: Language) {
  if (lang === "en" && item.descriptionEn?.trim()) return englishPrices(item.descriptionEn);
  return item.description ?? "";
}

// Older descriptions contain prices as plain text, independent of the price widget.
export function englishPrices(text: string) {
  return text.replace(/ or VND 200,000 on the Vietnamese storefront/g, "")
    .replace(/ or VND 200,000 depending on the storefront/g, "")
    .replace(/Vietnam price: VND 200,000\. /g, "")
    .replace(/(?:VND\s*([\d,]+\d)|([\d,]+\d)\s*VND)/gi, (_, before, after) =>
      formatLocalizedPrice(Number((before || after).replace(/,/g, "")), "en"));
}
