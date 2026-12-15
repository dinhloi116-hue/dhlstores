const shopImages:Record<string,string> = {
  "https://lh3.googleusercontent.com/d/1M1NmTrz5pw2JtsmzGC8XNY6uxMQJ_DIa=w1600": "/store/17.webp",
  "https://bizweb.dktcdn.net/100/549/005/products/sg-11134201-825al-mukt19zi6admda.jpg?v=1792596243220": "/store/18.webp",
  "https://bizweb.dktcdn.net/100/549/005/products/sg-11134201-825b7-mukv4u3b4m4h49.jpg?v=1792598677463": "/store/19.webp",
  "https://bizweb.dktcdn.net/100/549/005/products/sg-11134201-82581-mukywk4s3mdf5f.jpg?v=1792605077777": "/store/20.webp",
  "https://bizweb.dktcdn.net/100/549/005/products/sg-11134201-825bb-mul1qbwgeebn69.jpg?v=1792609840877": "/store/21.webp",
  "https://lh3.googleusercontent.com/d/15PNJGbjnrdU-kL1o3RChaVZLzVwTCJQn=w1200": "/store/23.webp",
  "/manus-storage/Scotland_Retro_-_BST_10_M_u_-_01_-_Xanh_Navy_Caro_Tartan_-_M_t_tr_c_e49077bb.jpg": "/store/24.webp",
  "/manus-storage/public/17fl-4nfYJoXaAZUZcMgdkzlz4eAFtTTC_15542620.jpg": "/store/27.webp",
  "https://bizweb.dktcdn.net/100/549/005/products/sg-11134201-8257w-mqpljsqa0tmzea.jpg?v=1784169204860": "/store/12.webp",
  "https://bizweb.dktcdn.net/100/549/005/products/sg-11134201-825a3-msw7gegc4oay06.jpg?v=1788927814020": "/store/13.webp"
};
export function isRenderableImageUrl(value?: string | null) {
  const url = String(value || '').trim();
  if (!url || /^generated:/i.test(url)) return false;
  return /^https?:\/\//i.test(url) || /^\/(?:manus-storage|storage)\//i.test(url) || /^data:image\//i.test(url);
}

/** Retry private storage through the deployed CDN when the sandbox proxy lacks R2 config. */
export function getStoragePreviewFallback(value?: string | null) {
  const url = String(value || '').trim();
  if (!/^\/(?:manus-storage|storage)\//i.test(url) || typeof window === 'undefined') return null;
  if (!window.location.hostname.endsWith('.manus.computer')) return null;
  return `https://cuahangtoit-9a4r8wsz.manus.space${url}`;
}

/** Prefer the current storefront’s storage proxy. Manus previews use their existing fallback. */
export function getPublicImageUrl(value?: string | null) {
  const url = String(value || '').trim();
  if (!url) return '';
  return shopImages[url] || url;
}

/** Keep product cards visually useful when a catalog image is missing or unavailable. */
export function getProductImagePlaceholder(label = 'DHL STORES') {
  const safeLabel = label.trim().slice(0, 36) || 'DHL STORES';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#0b1f5e"/><stop offset="1" stop-color="#0875e1"/></linearGradient></defs><rect width="800" height="800" fill="url(#g)"/><circle cx="400" cy="330" r="130" fill="#fff" fill-opacity=".14"/><text x="400" y="330" fill="#fff" font-family="Arial,sans-serif" font-size="86" font-weight="800" text-anchor="middle">DHL</text><text x="400" y="430" fill="#bdeeff" font-family="Arial,sans-serif" font-size="24" font-weight="700" letter-spacing="4" text-anchor="middle">${safeLabel.replace(/[<&>]/g, '')}</text><text x="400" y="650" fill="#fff" fill-opacity=".78" font-family="Arial,sans-serif" font-size="22" text-anchor="middle">IMAGE UPDATING</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
