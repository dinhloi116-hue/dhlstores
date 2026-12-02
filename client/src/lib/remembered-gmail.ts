const REMEMBERED_GMAIL_KEY = "dhlstores.remembered-gmail";
const GMAIL_PATTERN = /^[^\s@]+@gmail\.com$/i;

export function isValidGmail(value: string) {
  return GMAIL_PATTERN.test(value.trim());
}

export function getRememberedGmail() {
  if (typeof window === "undefined") return "";
  try {
    const value = window.localStorage.getItem(REMEMBERED_GMAIL_KEY)?.trim() || "";
    return isValidGmail(value) ? value : "";
  } catch {
    return "";
  }
}

export function rememberGmail(value: string) {
  const normalized = value.trim().toLowerCase();
  if (!isValidGmail(normalized) || typeof window === "undefined") return;
  try {
    window.localStorage.setItem(REMEMBERED_GMAIL_KEY, normalized);
  } catch {
    // Private browsing or a storage policy may block localStorage; checkout still works.
  }
}
