import type { Express } from "express";
import { imageRoot, imageSource, imageWidths, type ImageWidth } from "../shared/catalog-images";
import { resizePhoto } from "./image-resize";
import { readCatalogPhoto } from "./storage";

// Stored photos have unique keys. Coalesce identical requests and bound CPU, pending work and cache size.
export function catalogCache(read: typeof readCatalogPhoto) {
  const cache = new Map<string, Buffer>();
  const pending = new Map<string, Promise<Buffer>>();
  let bytes = 0;
  const budget = 12 * 1024 * 1024;
  const lanes = [Promise.resolve(), Promise.resolve()];
  let next = 0;
  return async (source: string, width: ImageWidth) => {
    const key = width + source;
    const hit = cache.get(key);
    if (hit) {
      cache.delete(key);
      cache.set(key, hit);
      return hit;
    }
    const job = pending.get(key);
    if (job) return job;
    if (pending.size >= 16) throw new Error("Busy");
    const lane = next++ % lanes.length;
    const task = lanes[lane].then(async () => {
      const data = await read(source);
      const photo = await resizePhoto(data, width);
      cache.set(key, photo);
      bytes += photo.length;
      while (bytes > budget || cache.size > 512) {
        const [first, buffer] = cache.entries().next().value!;
        cache.delete(first);
        bytes -= buffer.length;
      }
      return photo;
    }).finally(() => pending.delete(key));
    pending.set(key, task);
    lanes[lane] = task.then(() => {}, () => {});
    return task;
  };
}

export function registerCatalogImages(app: Express) {
  const get = catalogCache(readCatalogPhoto);
  app.get(imageRoot + "/:size/*", async (req, res, next) => {
    const width = Number(req.params.size) as ImageWidth;
    const path = "/" + (req.params as Record<string, string>)[0];
    if (!imageWidths.includes(width) || !path.endsWith(".webp")) return res.sendStatus(404);
    const source = path.slice(0, -5);
    const type = imageSource(source);
    if (type === "static") return next();
    if (type !== "stored") return res.sendStatus(404);
    try {
      const photo = await get(source, width);
      res.set("Cache-Control", "public, max-age=2592000, immutable").type("webp").send(photo);
    } catch {
      // A transient storage or processing failure should not persist in the browser cache.
      res.set("Cache-Control", "no-store").sendStatus(503);
    }
  });
}
