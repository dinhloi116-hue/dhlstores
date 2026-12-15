export function ShopContacts({ message = "", showNumber = false }: { message?: string; showNumber?: boolean }) {
  const query = message ? "?text=" + encodeURIComponent(message) : "";
  const style = "flex min-h-11 items-center justify-center rounded-lg px-2 py-2 text-sm font-bold text-white";
  return <div className="w-full min-w-0 flex-1 basis-56">
    <div className="grid grid-cols-2 gap-2">
      <a href={"https://zalo.me/0963898871"+query} target="_blank" rel="noopener noreferrer" className={style+" bg-blue-600 hover:bg-blue-700"}>Zalo</a>
      <a href={"https://wa.me/84963898871"+query} target="_blank" rel="noopener noreferrer" className={style+" bg-emerald-700 hover:bg-emerald-800"}>WhatsApp</a>
    </div>
    {showNumber && <p className="mt-1 text-center text-xs font-semibold">+84 963 898 871</p>}
  </div>;
}
