import { OAUTH_STATE_COOKIE, encodeOAuthState } from "@shared/const";

export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

export type AccountMode="signin"|"signup"|"forgot"|"change"|"reset";
export function startLogin(mode:AccountMode|{preventDefault():void}="signin") {
  window.dispatchEvent(new CustomEvent("dhl-review-account",{detail:typeof mode==="string"?mode:"signin"}));
}

export const hasPortal=Boolean(import.meta.env.VITE_APP_ID && /^https:\/\//.test(import.meta.env.VITE_OAUTH_PORTAL_URL || ""));

export const beginOAuth = () => {
  if (!hasPortal) return;
  try {sessionStorage.setItem("dhl-return",window.location.pathname+window.location.search+window.location.hash);} catch {}
  const oauthPortalUrl = import.meta.env.VITE_OAUTH_PORTAL_URL;
  const appId = import.meta.env.VITE_APP_ID;
  const redirectUri = `${window.location.origin}/api/oauth/callback`;

  const nonce = crypto.randomUUID();
  document.cookie = `${OAUTH_STATE_COOKIE}=${nonce}; Path=/; Max-Age=600; SameSite=None; Secure`;
  const state = encodeOAuthState({ redirectUri, nonce });

  const url = new URL(`${oauthPortalUrl}/login`);
  url.searchParams.set("app_id", appId);
  url.searchParams.set("redirect_url", redirectUri);
  url.searchParams.set("state", state);
  url.searchParams.set("type", "signIn");

  window.location.href = url.toString();
};
