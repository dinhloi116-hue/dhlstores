import { describe, expect, it } from 'vitest';
import { appRouter } from './routers';
import type { TrpcContext } from './_core/context';
import { assertAvailableProductSku, defaultProductSku, normalizeCatalogGallery, reconcileCatalogSkus, resolveProductSku, hasVariantSkuConflict } from '../shared/catalog-sku';
import { createProduct, updateProduct, getAdminProducts, getProducts, getProductBySlug, getCategories, createProductVariant, updateProductVariant, saveProductDownloadLink } from './db';

describe('Catalog SKU standard', () => {
  it('keeps verified digital codes and assigns unique stable internal codes to old products', () => {
    const rows = [{ id: 2, slug: 'font-premier-league-2017-2023-5-mau' }, { id: 19, slug: 'shirt' }];
    const registry = reconcileCatalogSkus(rows, {});
    expect(registry).toEqual({ '2': 'DHL-EPL-1723-FULL5', '19': 'DHL-P-19' });
    expect(resolveProductSku({ id: 19, slug: 'edited' }, registry)).toBe('DHL-P-19');
    expect(new Set(Object.values(registry)).size).toBe(2);
    expect(defaultProductSku({ id: 2, slug: 'font-premier-league-2017-2023-5-mau' })).toBe('DHL-EPL-1723-FULL5');
    expect(() => assertAvailableProductSku('dhl-epl-1723-full5', registry)).toThrow('đã tồn tại');
    expect(() => assertAvailableProductSku('DHL-P-999', registry)).toThrow('tự sinh');
    expect(() => assertAvailableProductSku('bad sku!', registry)).toThrow();
    expect(assertAvailableProductSku('  test-1 ', registry)).toBe('TEST-1');
  });
  it('distinguishes a deliberate printing choice from accidental duplicate stock IDs', () => {
    const base={productId:1,sku:'shirt-S',size:'S',color:'White',attributes:'Kiểu: Không in\nSize: S'};
    expect(hasVariantSkuConflict({...base,attributes:'Kiểu: Có in ( nhắn shop)\nSize: S'},[base])).toBe(false);
    expect(hasVariantSkuConflict({...base,attributes:'Kiểu: Có in ( nhắn shop)\nSize: S'},[base,base])).toBe(true);
    expect(hasVariantSkuConflict({...base,productId:2},[base])).toBe(true);
    expect(hasVariantSkuConflict({...base,sku:'SHIRT-S'},[base])).toBe(true);
  });
  it('uses one cover-first gallery without dropping different assets', () => {
    expect(normalizeCatalogGallery('/cover', ['/a','/cover','/b','/a'])).toEqual(['/cover','/a','/b']);
    const urls = Array.from({ length: 20 }, (_, i) => `/image-${i}`);
    expect(normalizeCatalogGallery('/cover', urls)).toHaveLength(21);
  });
  it('preserves product ID, SKU, selling price, slug and private delivery through edits', async () => {
    const category = (await getCategories()).find(c => c.type === 'digital')!;
    const data = { name:'SKU catalog test', nameEn:'SKU test', slug:`sku-catalog-test-${Date.now()}`, price:'91000', priceUsd:'4.25', categoryId:category.id, image:'/cover', gallery:['/a','/cover'], fileUrl:'https://example.invalid/private.zip', fileSize:'1 MB', stock:0, featured:false, isActive:true };
    const product = (await createProduct({ ...data, sku:'test-catalog-code' }))!;
    expect(product).toMatchObject({ sku:'TEST-CATALOG-CODE', gallery:['/cover','/a'] });
    await expect(createProduct({ ...data, slug:`${data.slug}-collision`, sku: 'test-catalog-code' })).rejects.toThrow('đã tồn tại');
    await saveProductDownloadLink(product.id, 'https://example.invalid/private-delivery.zip');
    await updateProduct(product.id, { ...data, fileUrl: undefined, name:'Updated name' });
    const admin = (await getAdminProducts()).find(p => p.id === product.id)!;
    expect(admin).toMatchObject({ sku:'TEST-CATALOG-CODE', slug:data.slug, price:data.price, priceUsd:data.priceUsd, fileUrl:'https://example.invalid/private-delivery.zip' });
    expect((await getProducts({ search:'TEST-CATALOG-CODE' })).map(p=>p.id)).toContain(product.id);
    expect(await getProductBySlug(data.slug)).toMatchObject({ id:product.id, sku:admin.sku });
    const caller = appRouter.createCaller({ user:null, req:{ headers:{} }, res:{ setHeader: () => {} }, guestToken:'catalog-sku-test' } as unknown as TrpcContext);
    const publicList = await caller.store.products({search: admin.sku});
    expect(publicList.find(item => item.id === product.id)?.fileUrl).toBeUndefined();
    expect((await caller.store.productBySlug({slug:data.slug})).fileUrl).toBeUndefined();
  });
  it('automatically gives new physical products and variants different codes; rejects new accidental duplicates', async () => {
    const category = (await getCategories()).find(c => c.type === 'physical')!;
    const product = (await createProduct({ name:'Physical SKU test', slug:`physical-sku-test-${Date.now()}`, price:'25000', categoryId:category.id, image:'/c', stock:0, featured:false, isActive:true }))!;
    expect(product.sku).toBe(`DHL-P-${product.id}`);
    const variant = (await createProductVariant({ productId: product.id, size:'M', priceAdjustment:'0', stock:2, isActive:true }))!;
    expect(variant.sku).toMatch(new RegExp(`^${product.sku}-V[0-9]+$`));
    await expect(createProductVariant({ productId:product.id, sku:variant.sku!.toLowerCase(), priceAdjustment:'0', stock:1, isActive:true })).rejects.toThrow('đã tồn tại');
    await expect(updateProductVariant(variant.id, { sku:variant.sku, size:'M', priceAdjustment:'0', stock:3, isActive:true })).resolves.toMatchObject({ success:true });
  });
});
