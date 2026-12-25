import { randomBytes, createHash } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { parse } from "cookie";
import { z } from "zod";
import { cartItems, users } from "../drizzle/schema";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import type { TrpcContext } from "./_core/context";
import { ENV } from "./_core/env";
import { sdk } from "./_core/sdk";
import { publicProcedure, protectedProcedure } from "./_core/trpc";
import * as db from "./db";

type Account=NonNullable<Awaited<ReturnType<typeof db.getUserByOpenId>>>;
const username=z.string().trim().min(3).max(32).regex(/^[a-zA-Z0-9_]+$/).transform(v=>v.toLowerCase());
const email=z.string().trim().toLowerCase().email().max(320);
const password=z.string().min(10).max(128);
const age=30*24*60*60*1000;
const googleId=process.env.GOOGLE_CLIENT_ID?.trim() || "";
const googleEnabled=/^[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(googleId);
const googleKeys=createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));
const nonceCookie="__Host-dhl_google";
const hasMail=()=>Boolean(ENV.resendApiKey && ENV.resendFromEmail);
const fail=(message:string):never=>{throw new TRPCError({code:"BAD_REQUEST",message});};
const hash=(s:string)=>createHash("sha256").update(s).digest("hex");
const random=()=>randomBytes(32).toString("base64url");

export function publicUser(user:Account) {
  const {passwordHash:_, ...safe}=user;
  return safe;
}

const buckets=new Map<string,{end:number;count:number}>();
function limit(ctx:TrpcContext,kind:string,identifier:string,max:number) {
  const now=Date.now();
  const origin=ctx.req.headers.origin;
  if (ENV.isProduction && origin && !["https://dhlstores.com","https://www.dhlstores.com","https://dhlstores.onrender.com"].includes(origin))
    throw new TRPCError({code:"FORBIDDEN",message:"Hãy đăng nhập từ trang DHL Stores."});
  if (buckets.size>500) for (const [key,item] of buckets) if(item.end<=now) buckets.delete(key);
  const forwarded=String(ctx.req.headers["x-forwarded-for"]||"").split(",").pop()?.trim();
  const ip=(process.env.RENDER && forwarded) || ctx.req.ip || "local";
  function take(key:string,ceiling:number) {
    const id=hash(kind+"|"+key);
    const prev=buckets.get(id);
    const row=prev && prev.end>now ? prev : {end:now+5*60_000,count:0};
    if ((!prev && buckets.size>=20_000) || ++row.count>ceiling)
      throw new TRPCError({code:"TOO_MANY_REQUESTS",message:"Bạn thao tác quá nhanh. Vui lòng thử lại sau 5 phút."});
    buckets.set(id,row);
  }
  take(ip,Math.max(40,max*8));
  take(ip+"|"+identifier,max);
  if (kind==="recover") take("mail|"+identifier,3);
}

async function storage() {
  const connection=await db.getDb();
  if (ENV.isProduction && (!connection || !ENV.appId || !ENV.cookieSecret))
    throw new TRPCError({code:"SERVICE_UNAVAILABLE",message:"Tạm thời chưa thể kết nối tài khoản. Vui lòng thử lại."});
  return connection;
}

async function byEmail(address:string) {
  const connection=await storage();
  if (connection) return (await connection.select().from(users).where(eq(users.email,address)).limit(1))[0];
  const found=(await db.getAllUsers()).find(u=>u.email?.toLowerCase()===address);
  return found ? db.getUserByOpenId(found.openId) : undefined;
}

// Move this browser's guest cart only. Do not transfer orders, payment records or wallet balances.
export async function mergeGuestCart(guestToken:string,userId:number) {
  if (!/^[a-f0-9]{32,96}$/.test(guestToken)) return;
  const guest=await db.getUserByOpenId("guest:"+hash(guestToken).slice(0,55));
  if (!guest || guest.loginMethod!=="guest" || guest.id===userId) return;
  const connection=await storage();
  if (!connection) {
    for (const row of await db.getCartItems(guest.id)) {
      await db.addToCart(userId,row.productId,row.quantity,row.variantId??undefined,row.attributes??undefined,row.fulfillmentMode);
      await db.removeFromCart(guest.id,row.id);
    }
    return;
  }
  await connection.transaction(async tx=>{
    const rows=await tx.select().from(cartItems).where(inArray(cartItems.userId,[guest.id,userId])).for("update");
    const own=rows.filter(r=>r.userId===userId);
    for (const line of rows.filter(r=>r.userId===guest.id)) {
      const match=own.find(r=>r.productId===line.productId && r.variantId===line.variantId &&
        r.attributes===line.attributes && r.fulfillmentMode===line.fulfillmentMode && r.quantity+line.quantity<=99);
      const fromGuest=and(eq(cartItems.userId,guest.id),eq(cartItems.id,line.id));
      if (match) {
        match.quantity+=line.quantity;
        await tx.update(cartItems).set({quantity:match.quantity}).where(and(eq(cartItems.id,match.id),eq(cartItems.userId,userId)));
        await tx.delete(cartItems).where(fromGuest);
      } else {
        await tx.update(cartItems).set({userId}).where(fromGuest);
        own.push({...line,userId});
      }
    }
  });
}

async function signIn(ctx:TrpcContext,user:Account,merge=true) {
  if (user.status!=="active") throw new TRPCError({code:"FORBIDDEN",message:"Tài khoản đang bị khóa. Hãy liên hệ shop."});
  const token=await sdk.createSessionToken(user.openId,{
    expiresInMs:age,name:user.name||user.username||"DHL Stores",passwordVersion:user.passwordHash?.split("$")[3]
  });
  let cartPending=false;
  if (merge && !ctx.user && user.role==="user") {
    try { await mergeGuestCart(ctx.guestToken,user.id); } catch { cartPending=true; }
  }
  ctx.res.cookie(COOKIE_NAME,token,{...getSessionCookieOptions(ctx.req),maxAge:age});
  return {user:publicUser(user),cartPending};
}

async function checkLogin(ctx:TrpcContext,identifier:string,secret:string) {
  const key=identifier.trim().toLowerCase();
  limit(ctx,"login",key,12);
  await storage();
  const user=key.includes("@") ? await byEmail(key) : await db.getUserByUsername(key);
  if (!user?.passwordHash) {
    db.hashLocalPassword(secret);
    return fail("Email, tên đăng nhập hoặc mật khẩu chưa đúng.");
  }
  if (!db.verifyLocalPassword(secret,user.passwordHash)) return fail("Email, tên đăng nhập hoặc mật khẩu chưa đúng.");
  return user;
}

// Record a new public session version alongside the existing scrypt fields only on password changes.
// Previous records have no version, so existing logins remain valid until their password is changed.
async function rotate(user:Account,secret:string,verifyEmail=false) {
  if (!user.passwordHash || user.status!=="active") return fail("Không thể cập nhật mật khẩu.");
  if (db.verifyLocalPassword(secret,user.passwordHash)) return fail("Hãy chọn mật khẩu mới khác mật khẩu hiện tại.");
  const passwordHash=db.hashLocalPassword(secret)+"$"+random();
  const connection=await storage();
  if (connection) {
    const changed=await connection.update(users).set({passwordHash,...(verifyEmail ? {emailVerified:true} : {})})
      .where(and(eq(users.id,user.id),eq(users.status,"active"),eq(users.passwordHash,user.passwordHash),
        verifyEmail ? and(eq(users.email,user.email!),eq(users.role,"user")) : undefined));
    if (changed[0].affectedRows!==1) return fail("Thông tin đã thay đổi. Vui lòng thử lại.");
  } else {
    user.passwordHash=passwordHash;
    if (verifyEmail) user.emailVerified=true;
  }
  return {...user,passwordHash};
}

const resets=new Map<string,{openId:string;email:string;version:string;expires:number}>();
async function sendReset(address:string) {
  const user=await byEmail(address);
  if (!user?.passwordHash || user.role!=="user" || user.status!=="active" || user.loginMethod!=="local") return;
  const now=Date.now();
  for (const [key,record] of resets) if (record.expires<=now) resets.delete(key);
  if (resets.size>=2000) return;
  const token=random(),key=hash(token);
  resets.set(key,{openId:user.openId,email:address,version:hash(user.passwordHash),expires:now+15*60_000});
  try {
    const message=await fetch("https://api.resend.com/emails",{
      method:"POST",signal:AbortSignal.timeout(10000),
      headers:{Authorization:"Bearer "+ENV.resendApiKey,"Content-Type":"application/json"},
      body:JSON.stringify({from:ENV.resendFromEmail,to:[address],subject:"DHL Stores · Đặt lại mật khẩu",
        text:"Mở liên kết sau để đặt mật khẩu mới trong vòng 15 phút.\n\nhttps://dhlstores.com/account#reset="+token+"\n\nNếu bạn không yêu cầu, hãy bỏ qua thư này. Không chia sẻ liên kết với bất kỳ ai."})
    });
    if(!message.ok) resets.delete(key);
  } catch { resets.delete(key); }
}

export const customerAuth={
  options:publicProcedure.query(()=>({google:googleEnabled,emailReset:hasMail(),portal:Boolean(ENV.oAuthServerUrl)})),
  register:publicProcedure.input(z.object({
    acceptedTerms:z.literal(true),username:username.optional(),password,email,name:z.string().trim().min(2).max(120).optional(),
  })).mutation(async({ctx,input})=>{
    limit(ctx,"register",input.email,6);
    await storage();
    const id=input.username || "dhl_"+randomBytes(8).toString("hex");
    if (ENV.ownerOpenId==="local:"+id || process.env.DHL_CATALOG_OWNER_USERNAME?.trim().toLowerCase()===id)
      return fail("Tên đăng nhập này không khả dụng.");
    try {
      const user=await db.createLocalUser({username:id,passwordHash:db.hashLocalPassword(input.password),
        email:input.email,name:input.name||input.username||input.email.split("@")[0].slice(0,80)});
      return await signIn(ctx,user);
    } catch(error) {
      if (error instanceof Error && error.message==="USERNAME_TAKEN") return fail("Tên đăng nhập đã được sử dụng. Hãy chọn tên khác.");
      if (error instanceof Error && error.message==="EMAIL_TAKEN") return fail("Email đã được sử dụng. Hãy đăng nhập hoặc chọn Quên mật khẩu.");
      throw new TRPCError({code:"INTERNAL_SERVER_ERROR",message:"Chưa tạo được tài khoản. Vui lòng thử lại."});
    }
  }),
  login:publicProcedure.input(z.object({username:z.string().trim().min(1).max(320),password:z.string().min(1).max(128)}))
    .mutation(async({ctx,input})=>signIn(ctx,await checkLogin(ctx,input.username,input.password))),
  changePassword:protectedProcedure.input(z.object({current:z.string().min(1).max(128),password}))
    .mutation(async({ctx,input})=>{
      limit(ctx,"change",String(ctx.user.id),8);
      await storage();
      const user=await db.getUserByOpenId(ctx.user.openId);
      if (!user?.passwordHash || !db.verifyLocalPassword(input.current,user.passwordHash)) return fail("Mật khẩu hiện tại chưa đúng.");
      return signIn(ctx,await rotate(user,input.password),false);
    }),
  forgot:publicProcedure.input(z.object({email})).mutation(async({ctx,input})=>{
    limit(ctx,"recover",input.email,3);
    if (!hasMail()) return {available:false};
    await storage();
    void sendReset(input.email).catch(()=>{});
    return {available:true};
  }),
  resetPassword:publicProcedure.input(z.object({token:z.string().length(43),password})).mutation(async({ctx,input})=>{
    limit(ctx,"reset","request",10);
    const key=hash(input.token),record=resets.get(key);
    const expired="Liên kết không hợp lệ hoặc đã hết hạn. Hãy yêu cầu lại.";
    if (!record || record.expires<=Date.now()) return fail(expired);
    resets.delete(key);
    await storage();
    const user=await db.getUserByOpenId(record.openId);
    if (!user?.passwordHash || user.role!=="user" || user.email?.toLowerCase()!==record.email || hash(user.passwordHash)!==record.version) return fail(expired);
    await rotate(user,input.password,true);
    return {success:true};
  }),
  googleStart:publicProcedure.mutation(({ctx})=>{
    if (!googleEnabled) return fail("Google chưa kết nối.");
    limit(ctx,"google","start",20);
    const nonce=random();
    ctx.res.cookie(nonceCookie,nonce,{httpOnly:true,path:"/",secure:true,sameSite:"lax",maxAge:600000});
    return {clientId:googleId,nonce};
  }),
  google:publicProcedure.input(z.object({acceptedTerms:z.literal(true),credential:z.string().min(40).max(8192)}))
    .mutation(async({ctx,input})=>{
      limit(ctx,"google","finish",12);
      const nonce=parse(ctx.req.headers.cookie||"")[nonceCookie];
      if (!googleEnabled || !nonce) return fail("Hãy mở lại phần đăng nhập Google.");
      ctx.res.clearCookie(nonceCookie,{path:"/",secure:true,httpOnly:true,sameSite:"lax"});
      const verified=await jwtVerify(input.credential,googleKeys,{algorithms:["RS256"],issuer:["https://accounts.google.com","accounts.google.com"],
        audience:googleId,requiredClaims:["sub","exp","iat","nonce"],maxTokenAge:"10m"}).catch(()=>null);
      const data=verified?.payload;
      const address=email.safeParse(data?.email);
      if (!data?.sub || !/^[a-zA-Z0-9_-]{1,50}$/.test(data.sub) || data.nonce!==nonce || data.email_verified!==true || !address.success)
        return fail("Google chưa xác minh được tài khoản. Vui lòng thử lại.");
      await storage();
      const openId="google:"+data.sub;
      if (openId===ENV.ownerOpenId) return fail("Hãy dùng tài khoản quản trị hiện có.");
      let user=await db.getUserByOpenId(openId);
      if (!user) {
        if (await byEmail(address.data)) return fail("Email đã thuộc một tài khoản khác. Hãy dùng cách đăng nhập ban đầu.");
        await db.upsertUser({openId,email:address.data,emailVerified:true,name:String(data.name||address.data.split("@")[0]).slice(0,120),loginMethod:"google"});
        user=await db.getUserByOpenId(openId);
      }
      if (!user || user.role!=="user" || user.loginMethod!=="google") return fail("Không thể dùng Google cho tài khoản này.");
      return signIn(ctx,user);
    }),
};

