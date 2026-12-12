import { createHash } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./context";
import { adminProcedure, catalogProcedure, router } from "./trpc";

const db = vi.hoisted(() => ({
  getDb: vi.fn(),
  getUserByUsername: vi.fn(),
}));
vi.mock("../db", () => db);

const token = "a".repeat(64);
const owner = { id: 42, username: "owner", role: "owner", status: "active" } as TrpcContext["user"];
const routes = router({
  catalog: catalogProcedure.query(({ ctx }) => ctx.user.id),
  orders: adminProcedure.query(({ ctx }) => ctx.user.id),
});
function caller(header?: string, user: TrpcContext["user"] = null) {
  return routes.createCaller({
    req: { get: (name: string) => name === "x-dhl-catalog-token" ? header : undefined } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
    user,
    guestToken: "",
  });
}
function configure() {
  vi.stubEnv("DHL_CATALOG_TOKEN_SHA256", createHash("sha256").update(token).digest("hex"));
  vi.stubEnv("DHL_CATALOG_OWNER_USERNAME", "owner");
  db.getDb.mockResolvedValue({});
  db.getUserByUsername.mockResolvedValue(owner);
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

describe("catalog API credential", () => {
  it("allows catalog access while leaving other admin procedures protected", async () => {
    configure();
    await expect(caller(token).catalog()).resolves.toBe(42);
    await expect(caller(token).orders()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("rejects absent and incorrect credentials before looking up the owner", async () => {
    configure();
    await expect(caller().catalog()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller("b".repeat(64)).catalog()).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(db.getUserByUsername).not.toHaveBeenCalled();
  });

  it("requires a live database and active owner for the service credential", async () => {
    configure();
    db.getDb.mockResolvedValueOnce(null);
    await expect(caller(token).catalog()).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    db.getUserByUsername.mockResolvedValueOnce({ ...owner, status: "disabled" });
    await expect(caller(token).catalog()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("continues accepting the existing owner session", async () => {
    await expect(caller(undefined, owner).catalog()).resolves.toBe(42);
  });
});
