// Run after Vite copies public assets, before deployment. Originals remain available for zoom and samples.
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { imageSource, imageWidths, previewPath, staticCollections } from "../shared/catalog-images";
import { resizePhoto } from "../server/image-resize";

const root = "dist/public";
const sources: string[] = [];
async function collect(path: string) {
  for (const entry of await readdir(join(root, path), { withFileTypes: true })) {
    const child = path + "/" + entry.name;
    if (entry.isDirectory()) await collect(child);
    else if (entry.isFile() && imageSource(child) === "static") sources.push(child);
  }
}
const folders = await readdir(root);
for (const name of staticCollections) if (folders.includes(name)) await collect("/" + name);

let count = 0;
async function build() {
  for (let path; (path = sources.pop());) {
    try {
      for (const size of imageWidths) {
        if (path.startsWith("/teams/") && size !== 160) continue;
        const target = join(root, previewPath(path, size));
        const bytes = await resizePhoto(join(root, path), size);
        await mkdir(dirname(target), { recursive: true });
        await writeFile(target, bytes);
        count++;
      }
    } catch (error) {
      console.warn("Using original photo for", path, String(error));
    }
  }
}
await Promise.all([build(), build()]);
console.log("Built", count, "catalog previews");
