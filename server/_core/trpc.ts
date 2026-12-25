import { NOT_ADMIN_ERR_MSG, UNAUTHED_ERR_MSG } from '@shared/const';
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { createHash, timingSafeEqual } from "node:crypto";
import { getDb, getUserByUsername } from "../db";
import type { TrpcContext } from "./context";
import { ENV } from "./env";

const isOwnerIdentity = (user: TrpcContext["user"]) => Boolean(user && user.role === "owner" && (process.env.NODE_ENV !== "production" || !ENV.ownerOpenId || user.openId === ENV.ownerOpenId));

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

const requireUser = t.middleware(async opts => {
  const { ctx, next } = opts;

  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

export const protectedProcedure = t.procedure.use(requireUser);

export const adminProcedure = t.procedure.use(
  t.middleware(async opts => {
    const { ctx, next } = opts;

    // Legacy `admin` rows are intentionally no longer privileged. The owner account
    // is the only management identity; every other account is a customer.
    if (!isOwnerIdentity(ctx.user)) {
      throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }

    return next({
      ctx: {
        ...ctx,
        user: ctx.user,
      },
    });
  }),
);

export const ownerProcedure = t.procedure.use(
  t.middleware(async opts => {
    const { ctx, next } = opts;
    if (!isOwnerIdentity(ctx.user)) {
      throw new TRPCError({ code: "FORBIDDEN", message: "Chỉ chủ cửa hàng mới có quyền thực hiện thao tác này" });
    }
    return next({ ctx: { ...ctx, user: ctx.user } });
  }),
);

// Only procedures that explicitly opt in accept this credential. It never
// creates a session or supplies an identity to the general request context.
export const catalogProcedure = t.procedure.use(
  t.middleware(async ({ ctx, next }) => {
    if (isOwnerIdentity(ctx.user)) return next({ ctx: { ...ctx, user: ctx.user! } });

    const token = ctx.req.get?.("x-dhl-catalog-token");
    const digest = process.env.DHL_CATALOG_TOKEN_SHA256;
    const ownerUsername = process.env.DHL_CATALOG_OWNER_USERNAME;
    if (!token || !/^[a-f0-9]{64}$/.test(token) || !digest ||
        !/^[a-f0-9]{64}$/.test(digest) || !ownerUsername ||
        !timingSafeEqual(createHash("sha256").update(token).digest(), Buffer.from(digest, "hex"))) {
      throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }

    if (!(await getDb())) {
      throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Catalog database unavailable" });
    }

    const owner = await getUserByUsername(ownerUsername);
    if (!owner || owner.status !== "active" || !isOwnerIdentity(owner)) {
      throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }

    return next({ ctx: { ...ctx, user: owner } });
  }),
);
