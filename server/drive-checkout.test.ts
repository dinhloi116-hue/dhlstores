import { afterEach, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import * as db from "./db";
import { driveItemId } from "./drive-listing";
import { digitalBase } from "../shared/digital-payment";

const {put}=vi.hoisted(()=>({put:vi.fn(async (key:string)=>({key,url:"/storage/"+key}))}));
vi.mock("./storage",()=>({storagePut:put}));
vi.mock("./order-confirmation-email",()=>({sendOrderConfirmationEmail:vi.fn(async()=>true)}));
const owner=appRouter.createCaller({user:{id:1,role:"owner"},req:{headers:{}}} as any).catalogAdmin;
const buyer=(user:any=null)=>appRouter.createCaller({user,guestToken:"e".repeat(48),req:{headers:{}},res:{setHeader:()=>{}}} as any).store;
const links={folderUrl:"https://drive.google.com/open?id=folder_123456&usp=drive_fs",fileUrl:"https://drive.google.com/open?id=file_12345678&usp=drive_fs"};
const demo={...links,prepared:{
  format:"dhl-drive-1" as const,folderId:"folder_123456",download:{id:"file_12345678",name:"kit.zip",size:1048576},
  images:[{name:"10_detail.png",id:"detail_123456"},{name:"01_cover.png",id:"cover_1234567"}],
  listing:"DHL-TEST-FILE-10\n01   /   WEBSITE TIẾNG VIỆT\nTên sản phẩm H1\nBộ patch thử\n\nGiá trọn bộ tại Việt Nam\n99.000đ\n\nSlug đề xuất\nbo-patch-thu\n\nMô tả sản phẩm\nBộ 10 mẫu SVG, PDF và EPS.\n\n02   /   ENGLISH PRODUCT PAGE\nProduct name\nTest patch set\n\nUS$4.99\n\nProduct description\nDownload vectors.\n03 / Internal\nprivate notes",
}};
const image=()=>new Response(new Uint8Array([137,80,78,71]),{headers:{"content-type":"image/png"}});
afterEach(()=>{vi.unstubAllGlobals();put.mockClear();});

it("accepts a pair of Drive links and reads only the photos for sale and the listing text",async()=>{
  const html=(body:string)=>new Response(body,{headers:{"content-type":"text/html"}});
  const link=(id:string,name:string,folder=false)=>'<a href="https://drive.google.com/'+(folder?'drive/folders/'+id:'file/d/'+id+'/view?usp=drive_web')+'"><div class="flip-entry-title">'+name+'</div></a>';
  const api=vi.fn(async(url:string)=>{
    if(url.endsWith("folder_123456"))return html(link("preview_12345","Ảnh đăng bán",true)+link("internal_12345","QA",true)+link("file_12345678","Test.zip")+link("info_12345678","Thong_tin_dang_ban_Test.txt")+link("source_123456","source.svg"));
    if(url.endsWith("preview_12345"))return html(demo.prepared.images.map(i=>link(i.id,i.name)).join(""));
    if(url.endsWith("info_12345678"))return new Response(demo.prepared.listing);
    throw Error("Unexpected file");
  });
  vi.stubGlobal("fetch",api);
  const preview=await owner.previewDrive(links);
  expect(preview).toMatchObject({sku:"DHL-TEST-FILE-10",price:"99000",priceUsd:"4.99",categoryId:5,isActive:false});
  expect(preview.gallery).toHaveLength(2);
  expect(preview.image).toContain("cover_1234567");
  expect(preview.descriptionEn).toBe("Download vectors.");
  expect(api).toHaveBeenCalledTimes(3);
  expect(put).not.toHaveBeenCalled();
});

it("validates distinct Drive links, refuses missing photos, and keeps the preview admin-only",async()=>{
  expect(driveItemId("https://drive.google.com/drive/folders/folder_123456","file")).toBeUndefined();
  expect(driveItemId("https://example.test/open?id=folder_123456","folders")).toBeUndefined();
  await expect(owner.previewDrive({...demo,fileUrl:links.folderUrl})).rejects.toThrow();
  await expect(owner.previewDrive({...demo,prepared:{...demo.prepared,images:[demo.prepared.download]}})).rejects.toThrow();
  const customer=appRouter.createCaller({user:{id:2,role:"user"},req:{headers:{}}} as any);
  await expect(customer.catalogAdmin.previewDrive(demo)).rejects.toMatchObject({code:"FORBIDDEN"});
});

it("saves an inactive draft, copies numbered cover/gallery to storage and delivers only after payment",async()=>{
  const row=await owner.previewDrive(demo);
  const data={...row,fromDrive:true,price:Number(row.price),priceUsd:Number(row.priceUsd)};
  vi.stubGlobal("fetch",vi.fn(async()=>image()));
  const product=await owner.createProduct(data);
  expect(put).toHaveBeenCalledTimes(2);
  expect(product.image).toMatch(/^\/storage\/catalog\/drive\//);
  expect(product.gallery).toHaveLength(2);
  expect(await db.getProductBySlug(row.slug)).toBeUndefined();
  expect((await db.getProducts()).some(p=>p.slug===row.slug)).toBe(false);
  expect((await owner.previewDrive(demo)).existingId).toBe(product.id);
  await expect(owner.createProduct(data)).rejects.toThrow("Đã có sản phẩm");
  await owner.updateProduct({productId:product.id,data:{...data,isActive:true,image:product.image,gallery:product.gallery}});
  const store=buyer();
  const item=await store.productBySlug({slug:row.slug});
  expect(item.downloadReady).toBe(true);
  expect(JSON.stringify(item)).not.toContain(demo.prepared.download.id);
  expect(digitalBase([{product:item,quantity:1}])).toBe(124750);
  const qr=await store.quickCheckout({acceptedTerms:true,item:{productId:product.id,quantity:1},reviewedTotal:99000,paymentMethod:"sepay_vietqr"});
  const orderId=qr.orderId;
  expect(await store.instantDownloads({orderId})).toHaveLength(0);
  await db.confirmSePayPayment({providerTransactionId:"test-drive-order",transferAmount:99000,transferContent:qr.orderCode,gateway:"test",paymentReference:"test"});
  expect(await store.instantDownloads({orderId})).toMatchObject([{driveUrl:row.fileUrl}]);
});

it("uses the authenticated wallet, checks the reviewed total, and opens the correct file",async()=>{
  const order={acceptedTerms:true as const,item:{productId:1,quantity:1},paymentMethod:"wallet_balance" as const};
  await expect(buyer().quickCheckout(order)).rejects.toMatchObject({code:"UNAUTHORIZED"});
  const user=await db.createLocalUser({username:"wallet_drive_example",passwordHash:"unused"});
  const store=buyer(user);
  const total=Number((await db.getProductById(1))!.price);
  await expect(store.quickCheckout({...order,reviewedTotal:total})).rejects.toThrow("số dư");
  expect(await store.myOrders()).toHaveLength(0);
  await db.adjustUserBalance({userId:user.id,amount:total,reason:"test",performedByUserId:1});
  const member=buyer(await db.getUserByOpenId(user.openId));
  const paid=await member.quickCheckout({...order,reviewedTotal:total});
  expect(paid).toMatchObject({paymentStatus:"paid",paymentFlow:"wallet_balance"});
  expect(Number((await member.walletSummary()).balance)).toBe(0);
  expect(await member.instantDownloads({orderId:paid.orderId})).toMatchObject([{productId:1}]);
});

it("blocks publishing and payment if delivery is missing and refuses to use the ZIP as an image",async()=>{
  const item={name:"Unfinished product",slug:"missing-file-checkout",image:"/storage/test.png",stock:0,price:50000,categoryId:5,featured:false,isActive:true};
  await expect(owner.createProduct(item)).rejects.toThrow("link tải");
  await expect(owner.createProduct({...item,image:links.fileUrl,fileUrl:links.fileUrl})).rejects.toThrow("công khai");
  const product=await db.createProduct({...item,price:"50000"});
  const store=buyer();
  await expect(store.quickCheckout({acceptedTerms:true,item:{productId:product.id,quantity:1},reviewedTotal:50000})).rejects.toThrow("link tải");
  await expect(store.checkout({acceptedTerms:true,items:[{productId:product.id,price:50000,quantity:1}],totalAmount:50000})).rejects.toThrow("link tải");
});
