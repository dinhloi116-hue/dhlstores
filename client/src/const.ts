export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

export type AccountMode="signin"|"signup"|"forgot"|"change"|"reset";
export function startLogin(mode:AccountMode|{preventDefault():void}="signin",saveProductId?:number) {
  window.dispatchEvent(new CustomEvent("dhl-review-account",{
    detail:{mode:typeof mode==="string"?mode:"signin",saveProductId},
  }));
}
