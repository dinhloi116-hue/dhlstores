import { randomBytes } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import * as db from "./db";
import { ENV } from "./_core/env";
import { sdk } from "./_core/sdk";
import { COOKIE_NAME } from "@shared/const";
import type { TrpcContext } from "./_core/context";

vi.mock("./_core/env",async importOriginal=>{
  const original=await importOriginal<typeof import("./_core/env")>();
  const {randomBytes}=await import("node:crypto");
  return {ENV:{...original.ENV,appId:"test-store",cookieSecret:randomBytes(32).toString("hex"),
    resendApiKey:"",resendFromEmail:"",isProduction:false}};
});

function customer(user:TrpcContext["user"]=null,guestToken=randomBytes(24).toString("hex")){
  const cookies=new Map<string,string>();
  const req={ip:guestToken,protocol:"https",headers:{origin:"https://dhlstores.com"}};
  const res={cookie:(name:string,value:string)=>cookies.set(name,value),clearCookie:(name:string)=>cookies.delete(name)};
  const auth=appRouter.createCaller({user,guestToken,req,res} as unknown as TrpcContext).auth;
  return {auth,cookies,guestToken};
}
function data(prefix:string) {
  return {acceptedTerms:true as const,username:prefix,email:prefix+"@example.test",password:randomBytes(16).toString("hex")};
}
afterEach(()=>{
  vi.unstubAllGlobals();
  ENV.resendApiKey="";ENV.resendFromEmail="";
});

describe("store customer account",()=>{
  it("registers and signs in using only a username and password, independent of capitalization",async()=>{
    const input=data("autoname");
    const {auth,cookies}=customer();
    const created=await auth.register({password:input.password,acceptedTerms:true,username:input.username.toUpperCase()});
    expect(created.user.role).toBe("user");
    expect(created.user.email).toBeNull();
    expect(created.user.username).toBe(input.username);
    expect(created.user.name).toBe(input.username);
    expect(created.user).not.toHaveProperty("passwordHash");
    expect(cookies.has(COOKIE_NAME)).toBe(true);
    const next=await customer().auth.login({username:" "+input.username.toUpperCase()+" ",password:input.password});
    expect(next.user.id).toBe(created.user.id);
    await auth.logout();
    expect(cookies.has(COOKIE_NAME)).toBe(false);
  });
  it("requires consent, rejects duplicate signup and preserves existing username access",async()=>{
    const {auth}=customer();
    const input=data("existing_auth");
    await expect(auth.register({...input,acceptedTerms:false as true})).rejects.toThrow();
    await expect(auth.register({...input,password:"abc"})).rejects.toThrow();
    for (const username of [undefined,"a","a b c","name@example.test","a".repeat(33)]) {
      await expect(auth.register({...input,username:username as string})).rejects.toThrow();
    }
    const created=await auth.register(input);
    expect((await auth.login({username:input.email.toUpperCase(),password:input.password})).user.id).toBe(created.user.id);
    await expect(auth.register({...input,username:input.username.toUpperCase(),email:undefined})).rejects.toThrow("Tên đăng nhập");
    expect((await auth.login({username:"EXISTING_AUTH",password:input.password})).user.id).toBe(created.user.id);
    await expect(auth.register({...input,username:"other_name"})).rejects.toThrow("Email");
    await expect(auth.register({...input,email:"other@example.test"})).rejects.toThrow("Tên đăng nhập");
    await expect(auth.login({...input,password:"invalid"})).rejects.toThrow("chưa đúng");
  });
  it("moves the signing-in browser's guest cart once and leaves the other guest alone",async()=>{
    const buyer=customer(),other=customer();
    const first=await db.getOrCreateGuestUser(buyer.guestToken);
    const second=await db.getOrCreateGuestUser(other.guestToken);
    await db.addToCart(first.id,1,2);
    await db.addToCart(second.id,2,3);
    const input=data("cart_user");
    const created=await customer().auth.register(input);
    await db.addToCart(created.user.id,1,1);
    await buyer.auth.login(input);
    await buyer.auth.login(input);
    expect(await db.getCartItems(first.id)).toHaveLength(0);
    expect(await db.getCartItems(created.user.id)).toMatchObject([{productId:1,quantity:3}]);
    expect(await db.getCartItems(second.id)).toMatchObject([{productId:2,quantity:3}]);
  });
  it("keeps saved items, address, cart, purchases and paid downloads with the same username across sign-ins",async()=>{
    const input={...data("returning_10"),email:undefined};
    const first=customer();
    const guest=await db.getOrCreateGuestUser(first.guestToken);
    await db.addToCart(guest.id,1,1);
    const {user}=await first.auth.register(input);
    async function storeFor(openId:string) {
      const user=await db.getUserByOpenId(openId);
      return appRouter.createCaller({user} as TrpcContext).store;
    }
    const buyer=await storeFor(user.openId);
    expect(await buyer.cart()).toMatchObject([{productId:1,quantity:1}]);
    await buyer.toggleFavorite({productId:1});
    await buyer.createShippingAddress({recipientName:"Test User",phone:"0900000000",address:"Test address",isDefault:true});
    const order=await db.createOrder(user.id,{items:[{productId:1,quantity:1,price:0}],totalAmount:0,clearCart:false});
    expect(await buyer.downloads()).toHaveLength(0);
    await db.confirmSePayPayment({providerTransactionId:"test-username",transferAmount:order.totalAmount,
      transferContent:order.orderCode,gateway:"test",paymentReference:"test"});
    await first.auth.logout();
    const returning=await customer().auth.login({username:input.username,password:input.password});
    const again=await storeFor(returning.user.openId);
    expect(await again.cart()).toMatchObject([{productId:1,quantity:1}]);
    expect(await again.favorites()).toMatchObject([{productId:1}]);
    expect(await again.shippingAddresses()).toMatchObject([{recipientName:"Test User",isDefault:true}]);
    expect(await again.myOrders()).toMatchObject([{id:order.orderId,paymentStatus:"paid"}]);
    expect(await again.downloads()).toMatchObject([{orderId:order.orderId,productId:1}]);
    expect(await db.getPaidDownloadsForUser(user.id,Date.now()+8*86400000)).toHaveLength(0);
    const other=await customer().auth.register({...data("second_10"),email:undefined});
    const separate=await storeFor(other.user.openId);
    for (const rows of await Promise.all([separate.cart(),separate.favorites(),separate.shippingAddresses(),separate.myOrders(),separate.downloads()]))
      expect(rows).toHaveLength(0);
  });
  it("requires current password for changes and revokes previous local sessions on rotation",async()=>{
    const input=data("rotate_account");
    const original=customer();
    const {user}=await original.auth.register(input);
    const account=await db.getUserByOpenId(user.openId);
    const signed=customer(account as TrpcContext["user"]);
    const next=randomBytes(24).toString("hex");
    await expect(signed.auth.linkEmail({email:"unused@example.test"})).rejects.toThrow();
    await expect(signed.auth.changePassword({current:"invalid",password:next})).rejects.toThrow();
    await signed.auth.changePassword({current:input.password,password:next});
    const read=(c:typeof signed)=>sdk.authenticateRequest({headers:{cookie:COOKIE_NAME+"="+c.cookies.get(COOKIE_NAME)}} as any);
    await expect(read(original)).rejects.toThrow();
    expect((await read(signed)).id).toBe(user.id);
    await expect(customer().auth.login(input)).rejects.toThrow();
    expect((await customer().auth.login({...input,password:next})).user.id).toBe(user.id);
  });
  it("provides a support fallback without mail and never calls unconfigured providers",async()=>{
    const api=vi.fn();vi.stubGlobal("fetch",api);
    const {auth}=customer();
    expect(await auth.forgot({email:"unknown@example.test"})).toEqual({available:false});
    expect(await auth.options()).toEqual({emailReset:false});
    expect(api).not.toHaveBeenCalled();
  });
  it("uses a one-time recovery link without disclosing whether an account exists",async()=>{
    const {auth}=customer();
    const input=data("reset_auth");
    const original=await auth.register(input);
    ENV.resendApiKey="mock";ENV.resendFromEmail="shop@example.test";
    const mock=vi.fn(async()=>new Response("{}",{status:200}));vi.stubGlobal("fetch",mock);
    const sent=await auth.forgot({email:input.email});
    expect(await auth.forgot({email:"missing@example.test"})).toEqual(sent);
    await vi.waitFor(()=>expect(mock).toHaveBeenCalledTimes(1));
    const text=JSON.parse((mock.mock.calls as any)[0][1].body).text as string;
    const token=text.match(/#reset=([A-Za-z0-9_-]+)/)?.[1]!;
    const password=randomBytes(16).toString("hex");
    await auth.resetPassword({token,password});
    await expect(auth.resetPassword({token,password})).rejects.toThrow();
    expect((await customer().auth.login({username:input.email,password})).user.id).toBe(original.user.id);
  });
  it("keeps legacy owner authorization separate from new customer registration",async()=>{
    const seed=await db.createLocalUser({username:"blocked_auth",passwordHash:db.hashLocalPassword("test-data-only")});
    seed.status="blocked";
    await expect(customer().auth.login({username:"blocked_auth",password:"test-data-only"})).rejects.toThrow("khóa");
    expect((await customer().auth.register({...data("role_auth"),role:"owner"} as any)).user.role).toBe("user");
  });
});
