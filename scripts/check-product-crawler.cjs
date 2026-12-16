const fs = require("node:fs");
const assert = require("node:assert/strict");
const robots = fs.readFileSync("client/public/robots.txt","utf8");
function crawlable(path) {
 const matches=robots.split(/\r?\n/).map(x=>x.match(/^(Allow|Disallow):\s*(\S+)/)).filter(Boolean).filter(x=>path.startsWith(x[2]));
 matches.sort((a,b)=>b[2].length-a[2].length||Number(b[1]==="Allow")-Number(a[1]==="Allow"));
 return !matches.length || matches[0][1]==="Allow";
}
assert(crawlable("/api/trpc/store.productBySlug?batch=1&input=slug"), "Google must be able to load standalone product data");
assert(!crawlable("/api/trpc/auth.me,store.siteSettings,store.cart,store.productBySlug?batch=1"));
assert(!crawlable("/api/trpc/store.productBySlug,store.cart?batch=1"));
assert(!crawlable("/api/trpc/store.cart?batch=1"));
const main=fs.readFileSync("client/src/main.tsx","utf8");
assert.match(main,/splitLink\(\{[\s\S]*?condition: op => op\.path === "store\.productBySlug"/);
const router=fs.readFileSync("server/routers.ts","utf8").split("productBySlug: publicProcedure")[1].split("productReviews: publicProcedure")[0];
assert.match(router,/fileUrl: undefined/);
assert.match(router,/"X-Robots-Tag", "noindex"/);
console.log("PASS: standalone public product data available; batched private APIs stay blocked; no paid download exposed by this route.");
