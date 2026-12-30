import { markedPhoto } from "./marked-art";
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
export function getPublicImageUrl(value?: string | null) {
  const url = String(value || '').trim();
  if (!url) return '';
  return shopImages[url] || markedPhoto(url);
}
