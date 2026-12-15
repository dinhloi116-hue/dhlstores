import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

describe("CustomerHelpCard internal chat entry point", () => {
  it("opens the internal CustomerContactHub alongside both external chat links", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/components/CustomerHelpCard.tsx"), "utf8");
    expect(source).toContain('dhlstores-open-chat');
    expect(source).toContain('Nhắn cửa hàng');
    expect(source).toContain('<ShopContacts');
    const pair = readFileSync(resolve(process.cwd(), 'client/src/components/ShopContacts.tsx'), 'utf8');
    expect(pair).toContain('https://wa.me/84963898871');
    expect(pair).toContain('https://zalo.me/0963898871');
    expect(pair).toContain('encodeURIComponent(message)');
  });

  it("CustomerContactHub listens for the internal chat event", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/components/CustomerContactHub.tsx"), "utf8");
    expect(source).toContain('window.addEventListener("dhlstores-open-chat"');
    expect(source).toContain('setChatOpen(true)');
  });
});
