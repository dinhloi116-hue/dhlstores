import { ShopTiles } from "@/components/FootballShop";
import { useEffect, useState } from "react";
import StoreLayout from "@/components/StoreLayout";
import { getClientLanguage } from "@/lib/i18n";

export default function Home() {
  const [lang, setLang] = useState(getClientLanguage);
  const vi = lang === "vi";
  useEffect(() => {
    const syncLanguage = () => setLang(getClientLanguage());
    window.addEventListener("dhlstores-language-detected", syncLanguage);
    return () => window.removeEventListener("dhlstores-language-detected", syncLanguage);
  }, []);

  return <StoreLayout><ShopTiles vi={vi} /></StoreLayout>;
}
