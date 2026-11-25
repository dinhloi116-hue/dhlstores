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

/** Always use the public deployment for storage images so storefronts do not depend on a local proxy. */
export function getPublicImageUrl(value?: string | null) {
  const url = String(value || '').trim();
  if (!url) return '';
  if (/^\/(?:manus-storage|storage)\//i.test(url)) return `https://cuahangtoit-9a4r8wsz.manus.space${url}`;
  return url;
}

/** Keep product cards visually useful when a catalog image is missing or unavailable. */
export function getProductImagePlaceholder(label = 'DHL STORES') {
  const safeLabel = label.trim().slice(0, 36) || 'DHL STORES';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#0b1f5e"/><stop offset="1" stop-color="#0875e1"/></linearGradient></defs><rect width="800" height="800" fill="url(#g)"/><circle cx="400" cy="330" r="130" fill="#fff" fill-opacity=".14"/><text x="400" y="330" fill="#fff" font-family="Arial,sans-serif" font-size="86" font-weight="800" text-anchor="middle">DHL</text><text x="400" y="430" fill="#bdeeff" font-family="Arial,sans-serif" font-size="24" font-weight="700" letter-spacing="4" text-anchor="middle">${safeLabel.replace(/[<&>]/g, '')}</text><text x="400" y="650" fill="#fff" fill-opacity=".78" font-family="Arial,sans-serif" font-size="22" text-anchor="middle">IMAGE UPDATING</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
