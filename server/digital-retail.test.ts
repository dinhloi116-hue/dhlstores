import { it, expect, vi } from "vitest";
import { digitalBase, centVnd } from "../shared/digital-payment";
import { bankUnitVnd, orderUnitVnd } from "../shared/fontPrice";
import { digitalRate, digitalTotal, euroPair, orderSavings } from "../shared/store-promotions";
import { cleanPriceCopy, releases } from "./migrations/digital-retail-20261227";
import { createOrder, getProductById } from "./db";
vi.mock("./order-confirmation-email",()=>({sendOrderConfirmationEmail:vi.fn(async()=>true)}));

it("covers only the 47 approved SKUs and retains both currencies",()=>{
  expect(new Set(releases.map(r=>r[0])).size).toBe(47);
  expect(new Set(releases.map(r=>r[1])).size).toBe(47);
  const counts:Record<number, number>={};
  for (const [sku,slug,vnd,usd] of releases) {
    counts[vnd]=(counts[vnd]||0)+1;
    const product={type:"digital",categoryId:sku.endsWith("PATCH")?2:1,slug,price:vnd,priceUsd:usd};
    expect(bankUnitVnd(product,vnd,false)).toBe(vnd);
    expect(bankUnitVnd(product,vnd,true)).toBe(vnd);
    expect(orderUnitVnd(product,vnd,true)).toBe(Math.round(usd*25000));
    for(const qty of [1,2,4,5,9,10,19,20,21]) {
      const cents=Math.round(digitalBase([{product,quantity:qty}])/centVnd);
      const percent=qty>=20?60:qty>=10?70:qty>=5?80:qty>=2?90:100;
      expect(cents).toBe(Math.round(Math.round(usd*100)*qty*percent/100));
    }
  }
  expect(counts).toEqual({29000:1,49000:3,79000:8,99000:28,149000:4,199000:3});
  expect(bankUnitVnd({type:"physical",categoryId:14},67000,true)).toBe(134000);
});

it("gives the better price on the France 2024 pair without stacking discounts",()=>{
  const pair=euroPair.map(sku=>({sku,quantity:1,digital:true,amount:99000}));
  expect(orderSavings(pair).amount).toBe(39000);
  expect(orderSavings([pair[0],pair[0]]).amount).toBe(19800);
  expect(orderSavings([...pair,{digital:true,amount:297000,quantity:3}]).amount).toBe(99000);
  expect(orderSavings([...pair,{digital:true,amount:49000,quantity:1}]).amount).toBe(43900);
  expect(orderSavings([{digital:true,amount:99000,quantity:1},{digital:false,amount:200000,quantity:19}]).digitalCount).toBe(1);
  expect(orderSavings([{digital:true,amount:99000,quantity:1},{digital:false,amount:200000,quantity:19}]).rate).toBe(0);
});

it.each([[1,0],[2,10],[4,10],[5,20],[9,20],[10,30],[19,30],[20,40],[21,40]])(
  "server recomputes VietQR independently of language for %i units",async(qty,pct)=>{
    const base=Number((await getProductById(1))!.price);
    const total=base*qty*(100-pct)/100;
    expect(digitalRate(qty)).toBe(pct/100);
    expect(digitalTotal(qty*base,qty)).toBe(total);
    for(const internationalPricing of [false,true]) {
      const order=await createOrder(123,{items:[{productId:1,quantity:qty,price:1}],totalAmount:1,internationalPricing,reviewedTotal:total});
      expect(order.totalAmount).toBe(total);
    }
});
it("strips outdated price footers only",()=>{
  expect(cleanPriceCopy("100 namesets\nFull pack USD 4.99 internationally · Vietnam price 99,000₫")).toBe("100 namesets");
  expect(cleanPriceCopy("SKU World Cup 2018\nSVG file 2018")).toBe("SKU World Cup 2018\nSVG file 2018");
});
