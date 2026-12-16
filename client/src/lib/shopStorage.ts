// Embedded browsers can reject even reading window.localStorage.
const memory = new Map<string,string>();
export const shopStorage = {
  getItem(key:string) {
    if (memory.has(key)) return memory.get(key)!;
    try { return window.localStorage.getItem(key); } catch { return null; }
  },
  setItem(key:string, value:string) {
    try { window.localStorage.setItem(key,value); memory.delete(key); }
    catch { memory.set(key,value); }
  },
};
