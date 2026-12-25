import { currentPatchSlug, oldPatchSlug } from "../../shared/product-share";
import { findListing } from "../public-listing";
import { registerProductPreviews } from "../product-preview";
import { withProductSearchMetadata, withCatalogMetadata } from "./sitemap";
import express, { type Express } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import { createServer as createViteServer } from "vite";
import viteConfig from "../../vite.config";

export async function setupVite(app: Express, server: Server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );

      // always reload the index.html file from disk incase it changes
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

export function serveStatic(app: Express) {
  const distPath =
    process.env.NODE_ENV === "development"
      ? path.resolve(import.meta.dirname, "../..", "dist", "public")
      : path.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    console.error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }

  const indexPath = path.resolve(distPath, "index.html");
  const indexHtml = fs.readFileSync(indexPath, "utf8");
  app.use((req, res, next) => {
    if ((!path.extname(req.path) || req.path.endsWith(".html"))) res.set("Cache-Control","no-store");
    next();
  });
  registerProductPreviews(app,distPath,findListing);
  app.get(["/product/:slug", "/products/:slug"], async (req, res, next) => {
    try {
      if(req.params.slug===oldPatchSlug) return res.redirect(301,"/product/"+currentPatchSlug);
      const product = await findListing(req.params.slug);
      if (!product) { next(); return; }
      const description = product.description.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 180);
      res.type("html").send(withProductSearchMetadata(indexHtml, {
        slug: product.slug, title: product.name, description, image: product.image,
        gallery: product.gallery, price:product.price, share:req.query.share,
      }));
    } catch (error) { next(error); }
  });
  app.get("/products/", (req,res) => {
    const search = new URL(req.originalUrl, "https://dhlstores.com").search;
    res.type("html").send(withCatalogMetadata(indexHtml, search));
  });
  app.use(express.static(distPath, {
    setHeaders(res, filename) {
      if (filename.includes("/catalog-images/")) res.setHeader("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
      else if (/\.(?:webp|jpe?g|avif|png|svg)$/i.test(filename)) res.setHeader("Cache-Control", "public, max-age=3600");
    },
  }));
  app.use("/catalog-images", (_req, res) => { res.set("Cache-Control", "no-store").sendStatus(404); });

  // Old webviews can request an entry bundle removed by a new deployment.
  app.get(/^\/assets\/index-[\w-]+\.js$/, (_req,res) => {
    res.set("Cache-Control","no-store").type("application/javascript").send(`
      const url = new URL(location.href);
      if (!url.searchParams.has("_shopRetry")) {
        url.searchParams.set("_shopRetry", Date.now().toString());
        location.replace(url.href);
      }
    `);
  });
  app.use("/assets", (_req,res) => { res.set("Cache-Control","no-store").sendStatus(404); });

  app.use("*", (_req, res) => {
    res.sendFile(indexPath);
  });
}
