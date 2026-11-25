#!/usr/bin/env node
import process from "node:process";

const apiToken = process.env.CLOUDFLARE_API_TOKEN?.trim();
const zoneId = process.env.CLOUDFLARE_ZONE_ID?.trim();
const domain = (process.env.CLOUDFLARE_DOMAIN || "dhlstores.com").trim();
const dryRun = process.env.PURGE_DRY_RUN === "1";

function fail(message) {
  console.error(`[purge-cloudflare-cache] ${message}`);
  process.exitCode = 1;
}

if (!zoneId) {
  fail("Missing CLOUDFLARE_ZONE_ID; no purge request was sent.");
} else if (!domain) {
  fail("Missing CLOUDFLARE_DOMAIN; no purge request was sent.");
} else if (!dryRun && !apiToken) {
  fail("Missing CLOUDFLARE_API_TOKEN; no purge request was sent.");
} else {
  const endpoint = `https://api.cloudflare.com/client/v4/zones/${encodeURIComponent(zoneId)}/purge_cache`;
  if (dryRun) {
    console.log(JSON.stringify({ dryRun: true, domain, endpoint, purgeEverything: true }, null, 2));
  } else {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ purge_everything: true }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || payload.success !== true) {
        const errors = Array.isArray(payload.errors)
          ? payload.errors.map(error => error?.message || `code ${error?.code ?? "unknown"}`).join("; ")
          : `HTTP ${response.status}`;
        fail(`Cloudflare purge failed for ${domain}: ${errors}`);
      } else {
        console.log(JSON.stringify({ domain, purged: true, success: true }, null, 2));
      }
    } catch (error) {
      fail(`Cloudflare purge request failed for ${domain}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
