self.addEventListener("fetch", event => {
  if (event.request.mode !== "navigate" || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).catch(() => new Response(
    '<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Quỳnh Thỏ Handmade</title><main><h1>Quỳnh Thỏ Handmade</h1><p>Kết nối Internet để xem sản phẩm và đặt hàng.</p><a href="/">Thử lại</a></main></html>',
    {headers: {"Content-Type": "text/html; charset=utf-8"}, status: 503}
  )));
});
