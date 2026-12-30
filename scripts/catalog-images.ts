// Run after Vite copies public assets, before deployment. Originals remain available for zoom and samples.
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { imageSource, imageWidths, previewPath, staticCollections } from "../shared/catalog-images";
import { unzipSync } from "fflate";
import { markedArt, artPhotoDir } from "../shared/marked-art";
import { resizePhoto } from "../server/image-resize";

const root = "dist/public";
// Each archive contains only finished, watermarked public WebP images.
// Read by expected SKU, never write a path supplied by the archive.
await mkdir(join(root, artPhotoDir), { recursive: true });
for (const [sku, size] of Object.entries(markedArt)) {
  const pack = unzipSync(await readFile(join("assets/marked-art", sku+".zip")));
  if (Object.keys(pack).length !== size) throw Error("Wrong preview count for "+sku);
  for (let i=1;i<=size;i++) {
    const name=sku+"-"+String(i).padStart(2,"0")+".webp";
    const photo=pack[name];
    if (!photo || Buffer.from(photo.subarray(8,12)).toString() !== "WEBP")
      throw Error("Missing or invalid watermarked preview "+name);
    await writeFile(join(root,artPhotoDir,name),photo);
  }
}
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
        if (path.startsWith(artPhotoDir) && size===960) continue;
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
