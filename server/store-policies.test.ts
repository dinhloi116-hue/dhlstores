import { getProductById } from "./db";
import { describe, it, expect, vi } from "vitest";
import express from "express";
import { once } from "node:events";
import { policies } from "../shared/policies";
import {
  publicMerchant,
  policyHtml,
  registerStorePolicies,
} from "./store-policies";
import { buildSitemapXml } from "./_core/sitemap";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import { getClientLanguage } from "../client/src/lib/i18n";

const caller = appRouter.createCaller({
  user: null,
  guestToken: "c".repeat(48),
  req: { protocol: "https", headers: {} },
  res: {},
} as unknown as TrpcContext);

describe("public policies and transaction review", () => {
  it("serves nine distinct Vietnamese articles with no cookies, auth, or JavaScript", async () => {
    const app = express();
    registerStorePolicies(app);
    const http = app.listen(0, "127.0.0.1");
    try {
      await once(http, "listening");
      const address = http.address();
      if (!address || typeof address === "string") throw Error("Missing port");
      const xml = buildSitemapXml([]);
      expect(new Set(policies.map((p) => p[0])).size).toBe(9);
      for (const [path, title] of policies) {
        const res = await fetch("http://127.0.0.1:" + address.port + path, {
          redirect: "manual",
          headers: { "Accept-Language": "en-US" },
        });
        expect(res.status).toBe(200);
        const html = await res.text();
        expect(html).toContain('<html lang="vi">');
        expect(html).toContain("Chủ hộ · Đinh Hoàng Lợi");
        expect(html).toContain('href="mailto:dinhloi116@gmail.com"');
        expect(html).toContain("<h1>" + title + "</h1>");
        expect(html).toContain('href="https://dhlstores.com' + path + '"');
        expect(xml).toContain("<loc>https://dhlstores.com" + path + "</loc>");
        for (const [link] of policies)
          expect(html).toContain('href="' + link + '"');
        expect(html).not.toMatch(
          /<script|drive\.google|online\.gov\.vn|\/admin/,
        );
      }
    } finally {
      http.close();
    }
  });
  it("shows the confirmed Hanoi registration on all policy pages without a tax ID", () => {
    vi.stubEnv("DHL_PUBLIC_ISSUED_ON", "");
    vi.stubEnv("DHL_PUBLIC_ISSUED_BY", "");
    try {
      const merchant = publicMerchant("");
      expect(merchant.address).toContain("đường Tựu Liệt");
      expect(merchant.address).toContain("thành phố Hà Nội");
      expect(merchant.registrationNumber).toBe("01L8021317");
      expect(merchant.issuedOn).toBe("11/01/2024");
      expect(merchant.issuedBy).toBe("Phòng Tài chính - Kế hoạch, UBND huyện Thanh Trì");
      for (const page of policies) {
        const html = policyHtml(page, merchant);
        expect(html).toContain("Trụ sở · " + merchant.address);
        expect(html).toContain("Mã số đăng ký hộ kinh doanh · " + merchant.registrationNumber);
        expect(html).toContain("Ngày đăng ký lần đầu · " + merchant.issuedOn);
        expect(html).toContain("Nơi cấp · " + merchant.issuedBy);
        expect(html).not.toContain("Hưng Yên");
        expect(html).not.toContain("Mã số thuế ·");
      }
      expect(publicMerchant("", "").registrationNumber).toBe("");
    } finally {
      vi.unstubAllEnvs();
    }
  });
  it("does not expose unrelated environment fields or render active markup", () => {
    vi.stubEnv("DHL_PUBLIC_ISSUED_BY", "<img onerror='oops'>");
    vi.stubEnv("DHL_PRIVATE_EXAMPLE", "private_value");
    try {
      const html = policyHtml(policies[0]);
      expect(html).toContain("&lt;img");
      expect(html).not.toContain("<img");
      expect(JSON.stringify(publicMerchant())).not.toContain("private_value");
    } finally {
      vi.unstubAllEnvs();
    }
  });
  it("lets only the owner publish or hide the merchant ID, retaining a leading zero", async () => {
    const owner = appRouter.createCaller({
      user: { role: "owner", id: 4 },
      req: { protocol: "https", headers: {} },
      res: {},
    } as unknown as TrpcContext);
    const input = { publishedValue: "0".repeat(12), confirmed: true as const };
    await expect(caller.operations.setPublicMerchantTaxId(input)).rejects.toThrow();
    await expect(owner.operations.setPublicMerchantTaxId({ ...input, confirmed: false as unknown as true })).rejects.toThrow();
    await expect(owner.operations.setPublicMerchantTaxId({ ...input, publishedValue: "<img>" })).rejects.toThrow();
    try {
      await owner.operations.setPublicMerchantTaxId(input);
      const saved = await caller.store.publicMerchant();
      expect(saved.taxId).toEqual(input.publishedValue);
      for (const page of policies) {
        expect(policyHtml(page, saved)).toContain("Mã số thuế · " + input.publishedValue);
      }
    } finally {
      await owner.operations.setPublicMerchantTaxId({ ...input, publishedValue: "" });
    }
    expect((await caller.store.publicMerchant()).taxId).toBe("");
  });
  it("requires ownership, confirmation and a complete registration before publishing", async () => {
    const owner = appRouter.createCaller({
      user: { role: "owner", id: 4 },
      req: { protocol: "https", headers: {} },
      res: {},
    } as unknown as TrpcContext);
    const registration = { number: "01-TEST", date: "2024-02-29", issuer: "Cơ quan thử nghiệm" };
    const input = { registration, confirmed: true as const };
    await expect(caller.operations.setPublicMerchantRegistration(input)).rejects.toThrow();
    await expect(owner.operations.setPublicMerchantRegistration({ ...input, confirmed: false as unknown as true })).rejects.toThrow();
    for (const change of [{ number: "" }, { date: "2025-02-29" }, { date: "2999-01-01" }, { issuer: " " }, { issuer: "<b>" }]) {
      await expect(owner.operations.setPublicMerchantRegistration({
        ...input, registration: { ...registration, ...change },
      })).rejects.toThrow();
    }
    const before = await caller.store.publicMerchant();
    try {
      await owner.operations.setPublicMerchantRegistration(input);
      const saved = await caller.store.publicMerchant();
      expect(saved.taxId).toBe(before.taxId);
      expect(saved.registrationNumber).toBe(registration.number);
      expect(saved.issuedOn).toBe("29/02/2024");
      expect(saved.issuedBy).toBe(registration.issuer);
      for (const page of policies) {
        const html = policyHtml(page, saved);
        expect(html).toContain("Mã số đăng ký hộ kinh doanh · 01-TEST");
        expect(html).toContain("Ngày đăng ký lần đầu · 29/02/2024");
        expect(html).toContain("Nơi cấp · Cơ quan thử nghiệm");
      }
    } finally {
      await owner.operations.setPublicMerchantRegistration({ registration: null, confirmed: true });
    }
    const hidden = await caller.store.publicMerchant();
    expect(hidden).toMatchObject({ registrationNumber: "", issuedOn: "", issuedBy: "", taxId: before.taxId });
    for (const page of policies) expect(policyHtml(page, hidden)).not.toContain("01-TEST");
  });
  it("never fills registration from the tax ID or exposes invalid stored data", () => {
    vi.stubEnv("DHL_PUBLIC_ISSUED_BY", "Legacy");
    try {
      expect(publicMerchant("0".repeat(12))).toMatchObject({ registrationNumber: "", issuedBy: "Legacy" });
      for (const raw of ["", "invalid", '{"number":"X"}']) {
        expect(publicMerchant("", raw)).toMatchObject({ registrationNumber: "", issuedOn: "", issuedBy: "" });
      }
    } finally {
      vi.unstubAllEnvs();
    }
  });
  it("respects explicit EN but defaults new visitors to Vietnamese", () => {
    const data = new Map([["dhl_lang_detected", "en"]]);
    vi.stubGlobal("window", {
      localStorage: { getItem: (k: string) => data.get(k) },
    });
    try {
      expect(getClientLanguage()).toBe("vi");
      data.set("dhl_lang_selected", "en");
      expect(getClientLanguage()).toBe("en");
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it("rejects missing or unchecked consent before starting a transaction", async () => {
    const item = { productId: 2, quantity: 1, price: 0 };
    for (const acceptedTerms of [undefined, false]) {
      const deny = { acceptedTerms: acceptedTerms as unknown as true };
      await expect(
        caller.store.checkout({ ...deny, totalAmount: 0, items: [item] }),
      ).rejects.toThrow(/acceptedTerms/);
      await expect(
        caller.store.quickCheckout({ ...deny, item }),
      ).rejects.toThrow(/acceptedTerms/);
      await expect(
        caller.store.paypalCreateOrder({
          ...deny,
          item,
          amountUsd: 4,
          returnUrl: "https://dhlstores.com",
          cancelUrl: "https://dhlstores.com",
        }),
      ).rejects.toThrow(/acceptedTerms/);
      await expect(
        caller.auth.register({
          ...deny,
          username: "checkconsent",
          password: "Example-test-2026",
          email: "example@example.org",
        }),
      ).rejects.toThrow(/acceptedTerms/);
    }
  });
  it("prevents a stale total from being submitted and accepts a guest without email", async () => {
    const item = { productId: 2, quantity: 1 };
    await expect(
      caller.store.quickCheckout({
        acceptedTerms: true,
        item,
        reviewedTotal: 987654321,
      }),
    ).rejects.toThrow(/Tổng tiền/);
    const product = await getProductById(2);
    if (!product) throw Error("Missing test product");
    await expect(
      caller.store.quickCheckout({
        acceptedTerms: true,
        item,
        reviewedTotal: Number(product.price),
      }),
    ).resolves.toMatchObject({ success: true });
  });
});
