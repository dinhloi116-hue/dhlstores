import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { sdk } from "./sdk";
import { getSessionCookieOptions } from "./cookies";
import { parse } from "cookie";
import { randomBytes } from "node:crypto";

export const GUEST_COOKIE_NAME = "dhl_guest_session";
export const GUEST_COOKIE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1_000;

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
  guestToken: string;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    // Authentication is optional for public procedures.
    user = null;
  }

  const cookies = parse(opts.req.headers.cookie || "");
  let guestToken = cookies[GUEST_COOKIE_NAME];
  if (!guestToken || !/^[a-f0-9]{32,96}$/.test(guestToken)) {
    guestToken = randomBytes(24).toString("hex");
    opts.res.cookie(GUEST_COOKIE_NAME, guestToken, {
      ...getSessionCookieOptions(opts.req),
      maxAge: GUEST_COOKIE_MAX_AGE_MS,
    });
  }
  return {
    req: opts.req,
    res: opts.res,
    user,
    guestToken,
  };
}
