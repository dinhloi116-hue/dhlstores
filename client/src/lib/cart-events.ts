export const FIRST_CART_ADD_EVENT = "dhlstores-first-cart-add";

export type FirstCartAddDetail = {
  productName?: string;
  itemCount?: number;
};

export function dispatchFirstCartAdd(detail: FirstCartAddDetail = {}) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<FirstCartAddDetail>(FIRST_CART_ADD_EVENT, { detail }));
}
