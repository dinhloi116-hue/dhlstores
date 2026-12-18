import { and, eq } from "drizzle-orm";
import { categories, products, productVariants } from "../../drizzle/schema";
import { getDb } from "../db";

const updates = [
  ["01", "mu-do-aig-retro-dai-tay", 250000, { M: 1 }],
  ["02", "atletico-madrid-do-trang", 250000, { XL: 1 }],
  ["04", "manchester-city-haaland-9", 190000, { XL: 1 }],
  ["05", "liverpool-szoboszlai-8", 190000, { XL: 1 }],
  ["06", "barcelona-xanh-do-player", 150000, { XXL: 1 }],
  ["07", "argentina-messi-10", 150000, { S: 9, L: 3 }],
  ["08", "barcelona-bo-ao-quan", 140000, { S: 1, M: 1 }],
  ["09", "mu-den-vang-player", 150000, { S: 1, XL: 1, XXL: 1 }],
  ["10", "liverpool-wirtz-7", 160000, { L: 1 }],
  ["12", "celtic-soc-xanh-trang", 150000, { L: 1 }],
  ["13", "brazil-neymar-jr-10", 160000, { XL: 1 }],
  ["14", "mexico-raul-9", 160000, { M: 1 }],
] as const;

// Insert in this order so the newest batch is shown first on the clearance page.
const additions = [
  ["15", "thanh-ly-man-city-bo-den-vang", "Man City bộ áo quần đen vàng", "Fan", "S", 140000],
  ["16", "thanh-ly-real-madrid-arda-guler-15", "Real Madrid xanh cổ vịt Arda Güler 15", "Player", "XL", 150000],
  ["17", "thanh-ly-argentina-messi-10-co-patch", "Argentina Messi 10 có patch", "Player", "XL", 190000],
  ["19", "thanh-ly-chelsea-xanh-25-26", "Chelsea xanh 25/26", "Player", "M", 150000],
  ["20", "thanh-ly-viet-nam-bo-do", "Việt Nam bộ áo quần đỏ", "Fan", "XXL", 140000],
] as const;

export async function applyClearanceDecember13() {
  const databaseUrl = process.env.DATABASE_URL;
  if (process.env.NODE_ENV !== "production" || !databaseUrl ||
    new URL(databaseUrl).pathname !== "/dhl_migration_20261211_v3") return;

  const db = await getDb();
  if (!db) throw new Error("Clearance update requires the production database");

  await db.transaction(async tx => {
    const [category] = await tx.select({ id: categories.id }).from(categories)
      .where(eq(categories.slug, "do-thanh-ly")).for("update");
    if (!category) throw new Error("Clearance category not found");

    const existing = await tx.select({ id: products.id, slug: products.slug })
      .from(products).where(eq(products.categoryId, category.id));
    const bySlug = new Map(existing.map(item => [item.slug, item.id]));
    const insertedCount = additions.filter(([, slug]) => bySlug.has(slug)).length;
    // All five new rows are committed with the inventory updates in the same transaction.
    if (insertedCount === additions.length) return;
    if (insertedCount) throw new Error("Clearance update found a partially matching batch");

    for (const [code, slug, price, quantities] of updates) {
      const productId = bySlug.get(slug);
      if (!productId) throw new Error(`Clearance product missing: ${slug}`);
      const stockBySize = new Map(Object.entries(quantities));
      await tx.update(products).set({
        price: String(price),
        stock: Array.from(stockBySize.values()).reduce((sum, quantity) => sum + quantity, 0),
        isActive: true,
      }).where(eq(products.id, productId));

      const variants = await tx.select().from(productVariants)
        .where(eq(productVariants.productId, productId));
      variants.sort((a, b) => Number(b.isActive) - Number(a.isActive) || a.id - b.id);
      for (const variant of variants) {
        const size = variant.size?.trim().toUpperCase() ?? "";
        const stock = stockBySize.get(size) ?? 0;
        stockBySize.delete(size);
        await tx.update(productVariants).set({ stock, isActive: stock > 0 })
          .where(eq(productVariants.id, variant.id));
      }
      for (const [size, stock] of Array.from(stockBySize)) {
        await tx.insert(productVariants).values({ productId, size, stock, sku: `TL-${code}-${size}` });
      }
    }

    await tx.update(products).set({ isActive: false, stock: 0 })
      .where(and(eq(products.categoryId, category.id), eq(products.slug, "barcelona-lamine-yamal-10")));

    for (const [code, slug, name, kind, size, price] of additions) {
      const image = `https://dhlstores.com/clearance/2026-12-13/${code}.webp`;
      const [inserted] = await tx.insert(products).values({
        name, slug, image, price: String(price), type: "physical",
        categoryId: category.id, stock: 1,
        description: `${kind} · Size ${size}. Hàng thanh lý mới, chưa sử dụng.`,
      });
      await tx.insert(productVariants).values({
        productId: Number(inserted.insertId), size, stock: 1, image, sku: `TL-${code}-${size}`,
      });
    }
  });

  // Apply the 16 December sheet once, without resetting sales at subsequent starts.
  await db.transaction(async tx => {
    const [category] = await tx.select({ id: categories.id }).from(categories)
      .where(eq(categories.slug,"do-thanh-ly")).for("update");
    if (!category) return;
    const rows = await tx.select().from(products).where(eq(products.categoryId,category.id));
    const retired = rows.find(row=>row.slug==="thanh-ly-argentina-messi-10-co-patch");
    const items: Record<string,{sizes:Record<string,number>,price:number,photos:string[]}> = {
      "thanh-ly-viet-nam-bo-do": {"sizes":{"XXL":1},"price":140000,"photos":["128la8u8sos2Tyg7z3ZfTWeOKdWU9oRDP","1-Cxa8JEgOluEKwXT7zJdWvEB_rqtiqfy","1O3p3Mvy2d3qDZE6pts5Dpf4csxL6hxml","13xZ0RxMTH1d1Xierx45qtIIBWZ42BGvm"]},
      "thanh-ly-chelsea-xanh-25-26": {"sizes":{"M":1},"price":150000,"photos":["1eAa0whNjlSHnzY2ilmQWqst2qkCy9EjG","1F4kTrS8FS7igBrxRCsg_uORlE52dWruZ","1FdCp-2ts35Q6HyM40ShMPQTFS0LKWa5f","18AalzVwHZ8sDlCOi68M82pCglUlLEIO0","10xcwBpeaszA6j7kpi0nOkx7Pa_2wGC92","1vnMap1aVXF8yTH7Rw6bzO0ZwG_HmnEGD"]},
      "thanh-ly-real-madrid-arda-guler-15": {"sizes":{"XL":1},"price":150000,"photos":["1n9N-gT5ksEB1M44MCnCcxUTlIrF4wVDw","14-Zq6ob-uicQg56spLHDTRATTkhHu_q7"]},
      "thanh-ly-man-city-bo-den-vang": {"sizes":{"S":1},"price":140000,"photos":["1tPCrXbr_uT7V3wpH1kruUM3coS03RUfq","1WmWXSfdWyhtwNsyHYrQ-DIfr9TuXjoQu","1t4D5J-FZJYZqnjpotBOxuWuqFkT3KE9N","1wc9EqeLHXeloC2NYX9yGInSYZ0MpvwZg","155Bh5R3OiJT4-p5ghNQWkp0mEb3A6Yyh"]},
      "brazil-neymar-jr-10": {"sizes":{"XL":1},"price":160000,"photos":["1c4ezURtojOgGtjnYUWkff9deF0GiDC8C","1bZYD-hu7xjfVHMIruvN5vAc0dO5qWIVG","1Wu7HQUN603SujaRaVpzsJkUsOeOoMpeg","1YDgAiBecjciIQbXI-YFmzl7eQkhBpSzv","1h2Vek6RRTfP4Jopr26pW6oSA1tJA_LFi","1FWqxx-ZOTZkoZnu29_6TzkmcbXaK5wKF","1Y3L3oCAh3Eay_j9fIip8uV79VgWjO0l2","10I0ymvKQ3uzyy64Ztvtxc8uILYnyHpHQ","1bpK1tse8elxZWo2EyR9SGj_Ded3khqOD"]},
      "mexico-raul-9": {"sizes":{"M":1},"price":160000,"photos":["1TrYeVT2YARbGdCnwVet21s-X763LcCYg","1CGFFo4FY3VFcNi5Fk7EuekP3vI5rlZ2Z","1_svevmFBry2C_-k6pQQsjqNO6BhVUes7","13UQUo9t8fw2CxSNGlAgZSrGMMNZKUVOt","174IH75Mca7ve4LhbadCcna9kl8boRAjn","1WzmyRekiKbfElXNCOnxorS5nvkJTVrib","1Ut_2oA3WGEOjlhST_Bt5_kjIbIkA0QEz","1ZoGF2cn_gKry4QyPhqXBBwBx1hXBTSBn","1cJha_Mn2xQudrejxpbbfkdoLmGGQbU_s","1U_uv7qazGdYYIBEqxJshMfxGF3ZJwI_R"]},
      "mu-do-aig-retro-dai-tay": {"sizes":{"M":1},"price":250000,"photos":["1tlT2aCX586tOtPocckInyVnjKdT7xNRz","169ozg7-QbjdDGVo8YHvEniplEnkPitVM","1MY2h2i8DLMusX1RkcZgR51V2tJqihnh3","1UMrUQq9igbOGykgNNB_R0XPAY_WpDWWV","1V1nY0Ke0Jp_YTeZvHUgyJ5xDLEN0FQax","1ekHe8ciyS3aMzaQTMuhbuhTl_Y_wOb8p","1RWTvHZKDLxzPNszukHhvAQx2jK2HGXLl","1HaVclYQlo_uFDAiknt_jRWbOhaRbx4th","1t6zkpRF3Q3hvwwwHbjoKG2yxsOeANCp_"]},
      "atletico-madrid-do-trang": {"sizes":{"XL":1},"price":250000,"photos":["1h5yQF3pzXMTPNxEIW5OFqbdeuDQgIrdA","1OYyHCS9dUGlnbzirTiddnPOzuXbyfj8F"]},
      "manchester-city-haaland-9": {"sizes":{"XL":1},"price":190000,"photos":["1ljRHj1nbX1IZi4FbXLItT-XKr2izLpfv","1fNRNLks5lnkdjaJBlaebPiccmgR1eugY"]},
      "liverpool-szoboszlai-8": {"sizes":{"XL":1},"price":190000,"photos":["1pW0VCLEfJPGs4_F2dLOMEBcryy0W6oWB","14nlbqOoWUMLsUc7_lgJSOCeRprwwnA9-","1tNzBLFxp5vUrIKoeuP8eAUHIZeu2dsQO","1w2mej2Q8vqAoP8ek9hSOQVdCrK_UzSZF"]},
      "barcelona-xanh-do-player": {"sizes":{"XL":1,"XXL":1},"price":150000,"photos":["1aAzkT-YnDMdoCp5ShBKL-XNCDYrnVmj1","1M0twAtocW0Me8gcUYKkquE1ysdqlKas_","11ZwOOrHp5DBEBV4J2bMVp3NjTzlDCZyw","19zvXPGA8--vtOAMl2RQkVeMyGLs3Ml5u","1SrB8AKQ3f2JfoENVbHTOw9ER6gRhSZrt","1L7oYFwg5LdOk2WHhimUmkAuWCPb8EfOd"]},
      "argentina-messi-10": {"sizes":{"S":9,"L":3},"price":150000,"photos":["1hdTU9vdJhYuJvZf095eSxXsxiJv0aWrF","1fpd8uCYGmEOLCK8Cm3V6hb0SLxzk_5MZ","1CVNUGVR5i4XGmDX_xJx-Ckb2-iMQgzEr","1wM9PLRbH_CE5CocyiC8wSY0IfyOv8gRc","11fXKSBtZ5a4Fl0CyTzkcf1MOe_m3Rrmu","1HmLZXDbYOTo3Qf0z8z6ftprGw2LsqIdd","1knWfBYc7ep47xAYdE7RNBQlfcUBJST2h","1ucYW6vr-M3mwf7ndnjQBbD1KjSLQJX81","1QjwUqa-Drgw_-Ch3afBBBjbrtMi5v1Gp","1zk5ZQ37E5JcJPJGPqVK_4735P9CzzL-H","1tTwYBuJ-GvN9HWtp5DpRVm96MQGhmn1q","1TS58ZolZ6qHjluZuaX-sSFyIhYWhf8er"]},
      "barcelona-bo-ao-quan": {"sizes":{"S":1,"M":1},"price":140000,"photos":["1OEsCtj7VI9NiOG7rgF6G_dhO1vgCmqKA","1ifTAr4RFsqAMGLD4u_z-x5MCCCb2j8Pr"]},
      "mu-den-vang-player": {"sizes":{"S":1,"XL":1,"XXL":1},"price":150000,"photos":["12wOqRL69kVCOWAVZoeT1Cw_25s9HNtTv","18YxbDsIumoRytlFPWgrGsEMbBdi1Drpz","1F6NrEGgkbr7uua_GHACzYLDIjcchLOMe","179ROrZaTzM8kVXkG30CcEYKM0WkVqTFJ","1NipRSBnIhmbyIT_CuHX2p1odZmw4vQp-","1osJeodqXcBbA2SiNQXWIRwLfQUYoF3W2","1cU9kIAydglFANa5K2ofUM6BiyezDlVnW"]},
      "liverpool-wirtz-7": {"sizes":{"L":1},"price":160000,"photos":["1SiOZ2cjPYERHglWreAEXuwDvV-Vaw0kd","1a8gQ7Ftd-34Lvty6YsHHCsSvaHxBhb06","1Svg1C_421ayampzvMmvYTJSJLhWQZoa6","1o8Rrq-TiDqLdihLS07YDzfr9VNqfW5Bh"]},
      "celtic-soc-xanh-trang": {"sizes":{"L":1},"price":150000,"photos":["1b0yqfK5Rbc3wDRDGAaC7A9YXxwxYvLOz","1FPud_oanYHHJsSL2ypv-rZ_EyX4uBGKX","1eEk8kZbSSV_MDHwhOSuUpeYHb5QKqVoJ","1zM6EvIzjeftvzKuuYT5fSEZak7RTs9C8","1zpUGJvC5Wu-To-3guBSDt3M1ZGkm7GTG","1kztAtZceWg7PWhKSlMiqG4_IBoHMahIo","1fJqsWX91rF990xAsC22tYsTbXBDO25YB","1tRy2CxoF95v7UC81e-igbyDepQFCA__b"]},
    };
    const marker = rows.find(row=>row.slug==="barcelona-xanh-do-player");
    if (marker?.gallery?.includes(items["barcelona-xanh-do-player"].photos[0]) && !retired?.isActive) return;
    for(const [slug,item] of Object.entries(items)){
      const row=rows.find(r=>r.slug===slug);
      if(!row) throw new Error("Missing clearance product "+slug);
      const gallery=Array.from(new Set([...(JSON.parse(row.gallery || "[]") as string[]), ...item.photos.map(id=>"https://lh3.googleusercontent.com/d/"+id+"=w2048")]));
      await tx.update(products).set({gallery:JSON.stringify(gallery), price:String(item.price),
        stock:Object.values(item.sizes).reduce((a,b)=>a+b,0), isActive:true,
        ...(slug==="barcelona-xanh-do-player"?{description:"Player · Size XL, XXL. Hàng thanh lý mới, chưa sử dụng."}:{})
      }).where(eq(products.id,row.id));
      const variants=await tx.select().from(productVariants).where(eq(productVariants.productId,row.id));
      const remaining=new Map(Object.entries(item.sizes));
      for(const v of variants.sort((a,b)=>Number(b.isActive)-Number(a.isActive)||a.id-b.id)){
        const size=v.size?.trim().toUpperCase()||"";
        const stock=remaining.get(size)??0;
        remaining.delete(size);
        await tx.update(productVariants).set({stock,isActive:stock>0}).where(eq(productVariants.id,v.id));
      }
      for(const [size,stock] of remaining) await tx.insert(productVariants).values({productId:row.id,size,stock,isActive:true});
    }
    if(retired){
      await tx.update(products).set({isActive:false,stock:0}).where(eq(products.id,retired.id));
      await tx.update(productVariants).set({isActive:false,stock:0}).where(eq(productVariants.productId,retired.id));
    }
  });

  // 17 Dec: apply only the two changes. Never replenish sold stock on restart.
  await db.transaction(async tx => {
    const [category] = await tx.select({id:categories.id}).from(categories)
      .where(eq(categories.slug,"do-thanh-ly")).for("update");
    if (!category) throw new Error("Missing clearance category");
    const slug = "thanh-ly-mu-xanh-dai-tay-player-super-f";
    const rows = await tx.select({id:products.id,slug:products.slug}).from(products)
      .where(eq(products.categoryId,category.id));
    if (rows.some(r=>r.slug===slug)) return;
    const old = rows.find(r=>r.slug==="atletico-madrid-do-trang");
    if (old) {
      await tx.update(productVariants).set({stock:0,isActive:false}).where(eq(productVariants.productId,old.id));
      await tx.update(products).set({stock:0,isActive:false}).where(eq(products.id,old.id));
    }
    const photos = Array.from({length:14},(_,i)=>"https://dhlstores.com/clearance/2026-12-17/21-"+(i+1)+".jpg");
    const [result] = await tx.insert(products).values({
      slug, categoryId:category.id, type:"physical", stock:1, isActive:true,
      name:"MU xanh dài tay Player Super F", nameEn:"MU Blue Long Sleeve – Player Super F",
      price:"470000", image:photos[0], gallery:JSON.stringify(photos),
      description:"Size M · Áo mới, chưa sử dụng. Giá áp dụng cho áo trơn. Hai ảnh cuối minh họa patch, sponsor và tên số Bruno Fernandes 8. Nhắn shop để nhận báo giá in thêm.",
      descriptionEn:"Size M · New, unworn. Price is for the blank shirt. The last two photos show optional patches, sponsors and Bruno Fernandes 8 printing. Contact us for a printing quote."
    });
    await tx.insert(productVariants).values({productId:Number(result.insertId),sku:"TL-21-M",size:"M",stock:1,isActive:true,image:photos[0]});
  });

  // Selected, size-labelled clearance covers. Leave inventory and variant images intact.
  await db.transaction(async tx => {
    const [category] = await tx.select({id:categories.id}).from(categories)
      .where(eq(categories.slug,"do-thanh-ly")).for("update");
    if (!category) return;
    const rows = await tx.select().from(products).where(eq(products.categoryId,category.id));
    const covers = {
    "10": "liverpool-wirtz-7",
    "12": "celtic-soc-xanh-trang",
    "13": "brazil-neymar-jr-10",
    "14": "mexico-raul-9",
    "15": "thanh-ly-man-city-bo-den-vang",
    "16": "thanh-ly-real-madrid-arda-guler-15",
    "19": "thanh-ly-chelsea-xanh-25-26",
    "20": "thanh-ly-viet-nam-bo-do",
    "21": "thanh-ly-mu-xanh-dai-tay-player-super-f",
    "01": "mu-do-aig-retro-dai-tay",
    "04": "manchester-city-haaland-9",
    "05": "liverpool-szoboszlai-8",
    "06": "barcelona-xanh-do-player",
    "07": "argentina-messi-10",
    "08": "barcelona-bo-ao-quan",
    "09": "mu-den-vang-player"
};
    for (const [code,slug] of Object.entries(covers)) {
      const row=rows.find(r=>r.slug===slug);
      const image="https://dhlstores.com/clearance/2026-12-18/"+code+".webp";
      if(!row?.isActive || row.image===image || row.gallery?.includes(image)) continue;
      const gallery=Array.from(new Set([image,row.image,...JSON.parse(row.gallery||"[]")]));
      await tx.update(products).set({image,gallery:JSON.stringify(gallery)})
        .where(and(eq(products.id,row.id),eq(products.categoryId,category.id),eq(products.image,row.image)));
    }
  });
}
