import { checkSkuDeliveries } from "../migrations/check-sku-deliveries";
import { registerDesignFiles } from "../design-download";
import { updateDigitalRetailPrices } from "../migrations/digital-retail-20261227";
import { registerCatalogImages } from "../catalog-images";
import { registerStorePolicies } from "../store-policies";
import { publishMu0708UclHome } from "../migrations/mu-0708-ucl-home";
import { publishManCity2627Cup } from "../migrations/man-city-2627-cup";
import { publishRoma2627Home } from "../migrations/roma-2627-home";
import { publishChivas2627Ddm } from "../migrations/chivas-2627-ddm";
import { publishArgentina2026Home } from "../migrations/argentina-2026-home-nw";
import { publishFranceHome } from "../migrations/france-wc26-home";
import { publishBayernAway2627 } from "../migrations/bayern-2627-away-nr";
import { publishRetroLS } from "../migrations/retro-ls";
import { publishBayern2627 } from "../migrations/bayern-2627-wg";
import { publishEpl1723Full5 } from "../migrations/epl-1723-full5";
import { publishEplFull5 } from "../migrations/epl-2327-full5";
import { publishMilan0607 } from "../migrations/milan-0607";
import { publishBvbYellow } from "../migrations/bvb-ucl-yellow";
import "dotenv/config";
import { publishTolucaVega } from "../migrations/toluca-vega9";
import { publishPsgAway2 } from "../migrations/psg-away2";
import { publishReal13 } from "../migrations/real-champions-13";
import { sql as counterSql } from "drizzle-orm";
import { createHash as hashCounter } from "node:crypto";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { registerPayPalNotifications } from "../paypal-notifications";
import { registerSePayWebhook } from "../sepay";
import { handleSapoInventoryHeartbeat } from "../sapo-scheduled";
import { applyClearanceDecember13 } from "../migrations/clearance-2026-12-13";
import { publishBvbAway } from "../migrations/bvb-away";
import { publishPsgUclThird } from "../migrations/psg-ucl-third-2026-12-14";
import { publishGermanyLegends } from "../migrations/germany-legends-2026-12-14";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { getPublicProductSlugs, getDb, reconcileProductSkuRegistry } from "../db";
import { products, siteSettings } from "../../drizzle/schema";
import { eq, and, inArray } from "drizzle-orm";
import { buildSitemapXml } from "./sitemap";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  await applyClearanceDecember13().catch(error => console.error("Clearance inventory update failed:", error instanceof Error ? error.message.split("\n")[0] : "unknown error"));
  await publishGermanyLegends().catch(error => console.error("Germany Legends catalog update failed:", error instanceof Error ? error.message.split("\n")[0] : "unknown error"));
  await publishBvbAway().catch(() => console.error("BVB catalog update failed"));
  await publishPsgUclThird().catch(error => console.error("PSG catalog update failed:", error instanceof Error ? error.message.split("\n")[0] : "unknown error"));
  await publishBvbYellow().catch(()=>console.error("BVB Yellow catalog update failed"));
  await publishReal13().catch(()=>console.error("Real Champions 13 catalog update failed"));
  await publishTolucaVega().catch(()=>console.error("Toluca Vega 9 catalog update failed"));
  await publishPsgAway2().catch(()=>console.error("PSG Away2 catalog update failed"));
  await publishMilan0607().catch(()=>console.error("Milan 0607 catalog update failed"));
  await publishRetroLS().catch(()=>console.error("Retro LS catalog update failed"));
  await publishFranceHome().catch(()=>console.error("France Home catalog update failed"));
  await publishMu0708UclHome().catch(()=>console.error("Man United 2007-08 UCL Home catalog update failed"));
  await publishManCity2627Cup().catch(()=>console.error("Man City 2026-27 Cup catalog update failed"));
  await publishRoma2627Home().catch(()=>console.error("AS Roma 2026-27 catalog update failed"));
  await publishChivas2627Ddm().catch(()=>console.error("Chivas 2026-27 catalog update failed"));
  await publishArgentina2026Home().catch(()=>console.error("Argentina Home catalog update failed"));
  await publishBayernAway2627().catch(()=>console.error("Bayern Away catalog update failed"));
  await publishBayern2627().catch(()=>console.error("Bayern catalog update failed"));
  await publishEpl1723Full5().catch(() => console.error("EPL 2017-2023 catalog update failed"));
  await publishEplFull5().catch(()=>console.error("EPL Full 5 catalog update failed"));
  if (process.env.NODE_ENV === "production" && process.env.DATABASE_URL &&
      new URL(process.env.DATABASE_URL).pathname === "/dhl_migration_20261211_v3") {
    await getDb().then(db => db?.transaction(async tx => {
      const settingKey = "hide_clipart_demo_by_slug_20261218";
      const [done] = await tx.select({id:siteSettings.id}).from(siteSettings).where(eq(siteSettings.settingKey,settingKey)).limit(1);
      if (done) return;
      await tx.update(products).set({isActive:false}).where(eq(products.slug,"kho-clipart-cau-thu-bong-da-huy-hieu-2d"));
      await tx.insert(siteSettings).values({settingKey,settingValue:"1"});
    })).catch(()=>console.error("Hide demo clipart failed"));
  }
  if (process.env.NODE_ENV === "production" && process.env.DATABASE_URL &&
      new URL(process.env.DATABASE_URL).pathname === "/dhl_migration_20261211_v3") {
    await getDb().then(db => db?.transaction(async tx => {
      const settingKey = "catalog_hide_demo_nine_20261218";
      const [done] = await tx.select({id: siteSettings.id}).from(siteSettings).where(eq(siteSettings.settingKey, settingKey)).limit(1);
      if (done) return;
      const demoSlugs = [
  "name-set-huyen-thoai-clb-hoang-gia",
  "kho-hoa-tiet-vector-the-thao-abstract",
  "file-in-ao-dtf-pet-mau-nguc-lung-4k",
  "bo-patch-huy-hieu-giai-dấu-châu-âu-2026",
  "template-mau-thiet-ke-ao-dau-sublimation-pro",
  "mockup-3d-ao-bong-da-ao-thun-psd",
  "kho-clipart-cau-thu-bong-da-huy-hieu-2d",
  "texture-vai-the-thao-hoa-tiet-carbon-seamless",
  "mega-bundle-ultimate-2026-tron-bo-tai-nguyen"
];
      await tx.update(products).set({isActive:false}).where(and(eq(products.type,"digital"), inArray(products.slug,demoSlugs)));
      await tx.insert(siteSettings).values({settingKey,settingValue:"1"});
    })).catch(()=>console.error("Demo listing retirement failed"));
  }
  if (process.env.NODE_ENV === "production" && process.env.DATABASE_URL &&
      new URL(process.env.DATABASE_URL).pathname === "/dhl_migration_20261211_v3") {
    await getDb().then(db => db?.transaction(async tx => {
      const settingKey = "catalog_20261218_barca_overview_cover";
      const [done] = await tx.select({id: siteSettings.id}).from(siteSettings).where(eq(siteSettings.settingKey, settingKey)).limit(1);
      if (done) return;
      const [row] = await tx.select({id: products.id, image: products.image, gallery: products.gallery})
        .from(products).where(eq(products.slug, "barcelona-uefa-home-2026-27-font-viet-hoa")).limit(1).for("update");
      if (!row?.gallery) return;
      const gallery: string[] = JSON.parse(row.gallery);
      const cover = gallery.find(url => url.split("?")[0].endsWith("/VeFHSuiTfWmzTFZk.png"));
      if (!cover) return;
      const images = Array.from(new Set([cover, row.image, ...gallery].filter(Boolean)));
      await tx.insert(siteSettings).values({settingKey, settingValue: "1"});
      await tx.update(products).set({image: cover, gallery: JSON.stringify(images)}).where(eq(products.id, row.id));
    })).catch(() => console.error("Barcelona cover update failed"));
  }
  if (process.env.NODE_ENV === "production" && process.env.DATABASE_URL &&
      new URL(process.env.DATABASE_URL).pathname === "/dhl_migration_20261211_v3") {
    await getDb().then(db => db?.transaction(async tx => {
      const settingKey = "catalog_20261218_barca99_retire_demo_epl";
      const [done] = await tx.select({id: siteSettings.id}).from(siteSettings).where(eq(siteSettings.settingKey, settingKey)).limit(1);
      if (done) return;
      await tx.insert(siteSettings).values({settingKey, settingValue: "1"});
      await tx.update(products).set({price: "99000"}).where(eq(products.slug, "barcelona-uefa-home-2026-27-font-viet-hoa"));
      await tx.update(products).set({isActive: false}).where(eq(products.slug, "bo-font-so-ao-dau-premier-league-2026"));
    })).catch(() => console.error("Barcelona and demo EPL catalog update failed"));
  }
  await reconcileProductSkuRegistry().catch(() => console.error("Catalog SKU registry reconciliation failed"));
  await updateDigitalRetailPrices().catch(error =>
    console.error("Digital retail price sync failed", error instanceof Error ? error.message.slice(0,95) : "database error"));
  const app = express();
  // Independent wholesale traffic. No customer, IP, order or page data is stored.
  let counterReady = false;
  const recentPings = new Map<string, number>();
  let counterCache: { time: number; stats: Record<string, number> } | undefined;
  app.post("/api/wholesale/traffic", express.text({type:"text/plain",limit:"128b"}), async (req, res) => {
    const origin = "https://si.dhlstores.com";
    if(req.get("origin") !== origin){ res.sendStatus(403); return }
    res.set({"Access-Control-Allow-Origin":origin,"Cache-Control":"no-store","Vary":"Origin"});
    if(typeof req.body!=="string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(req.body)){
      res.sendStatus(400);return
    }
    const key=hashCounter("sha256").update("si:"+req.body).digest("hex");
    const now=Math.floor(Date.now()/1000);
    const midnight=Math.floor((now+25200)/86400)*86400-25200;
    try {
      const db=await getDb();
      if(!db)throw Error("No traffic database");
      if(!counterReady){
        await db.execute(counterSql`CREATE TABLE IF NOT EXISTS wholesale_traffic_v1 (
          token CHAR(64) PRIMARY KEY,
          seen BIGINT NOT NULL,
          visits BIGINT NOT NULL DEFAULT 1
        )`);
        counterReady=true;
      }
      const last=recentPings.get(key)||0;
      if(last<midnight||now-last>=20){
        await db.execute(counterSql`INSERT INTO wholesale_traffic_v1 (token,seen,visits)
          VALUES (${key},${now},1)
          ON DUPLICATE KEY UPDATE visits=visits+IF(seen<=${now-1800},1,0),seen=GREATEST(seen,${now})`);
        if(recentPings.size>=10000)recentPings.clear();
        recentPings.set(key,now);
        if(!last||last<midnight||now-last>=120)counterCache=undefined;
      }
      if(!counterCache||counterCache.time<midnight||now-counterCache.time>=10){
        const [rows]=await db.execute(counterSql`SELECT SUM(IF(seen>${now-120},1,0)) AS activeCount,
          SUM(IF(seen>=${midnight},1,0)) AS dailyCount, SUM(visits) AS visitCount FROM wholesale_traffic_v1`);
        const row=(rows as unknown as Record<string,number>[])[0];
        const stats={online:Number(row.activeCount),today:Number(row.dailyCount),total:Number(row.visitCount)};
        if(!Object.values(stats).every(Number.isSafeInteger))throw Error("Invalid count");
        counterCache={time:now,stats};
      }
      res.json(counterCache.stats);
    } catch { res.status(503).json({unavailable:true}); }
  });

  const server = createServer(app);
  registerPayPalNotifications(app); // must precede the form body parser
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  registerDesignFiles(app);
  registerStorageProxy(app);
  registerCatalogImages(app);
  registerOAuthRoutes(app);
  registerSePayWebhook(app);
  app.post("/api/scheduled/sapo-inventory", handleSapoInventoryHeartbeat);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // Preserve legacy wholesale links with a real HTTP 301 before the SPA fallback.
  app.get(/^\/wholesale\/?$/, (_req, res) => res.redirect(301, "/products"));
  registerStorePolicies(app);
  app.get("/sitemap.xml", async (_req, res) => {
    try {
      const xml = buildSitemapXml(await getPublicProductSlugs());
      res.set("Cache-Control", "public, max-age=300").type("application/xml").send(xml);
    } catch {
      // A temporary database outage must not replace the indexed catalogue with an empty sitemap.
      res.set("Cache-Control", "no-store").set("Retry-After", "60").sendStatus(503);
    }
  });
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
    if(process.env.NODE_ENV==="production" && process.env.RENDER && process.env.DATABASE_URL)
      void checkSkuDeliveries().catch(()=>console.error("SKU-QA31 incomplete"));
  });
}

startServer().catch(console.error);
