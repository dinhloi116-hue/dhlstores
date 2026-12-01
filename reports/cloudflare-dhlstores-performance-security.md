# Báo cáo cấu hình Cloudflare và hiệu suất DHL Stores

**Tên miền:** `https://dhlstores.com`  
**Canonical:** apex `dhlstores.com`; `www.dhlstores.com` chuyển hướng về apex  
**Worker:** `silent-rain-4354`  
**Origin:** `cuahangtoit-9a4r8wsz.manus.space`  
**Ngày xác minh production:** 01/12/2026 UTC (02/12/2026 theo giờ Việt Nam)  
**Tác giả:** Manus AI

## Kết luận thực tế

Worker reverse proxy đang hoạt động ổn định trên custom domain. Production trả `200` cho apex, `200` cho health endpoint, `200` cho asset JS/CSS hiện tại, và `308` từ `www` về apex. HTML vẫn được đánh dấu `no-cache, no-store, must-revalidate`; health endpoint có `cache-control: no-store`; asset JS/CSS hiện tại có `cache-control: max-age=7776000`.

Chưa có bằng chứng đủ tin cậy rằng cache edge đã tăng hit ratio hoặc làm giảm TTFB. `CF-Cache-Status` không xuất hiện trong các response kiểm tra; asset vẫn đi qua Worker và có TTFB dao động vài giây. Vì vậy chưa bật cache HTML/API/session/cart/checkout và chưa tuyên bố cache hit hay TTFB đã được cải thiện.

## 1. Kiến trúc reverse proxy

Luồng request hiện tại:

```text
Browser
  ↓ HTTPS
Cloudflare Custom Domain: dhlstores.com / www.dhlstores.com
  ↓ Worker silent-rain-4354
  ├─ www → 308 https://dhlstores.com/<path>
  ├─ /__dhl_proxy_health → Worker trả 200, no-store
  └─ các route khác → HTTPS origin Manus
       cuahangtoit-9a4r8wsz.manus.space
```

Worker giữ các cơ chế sau:

- Dùng apex `dhlstores.com` làm hostname canonical.
- Chuyển `www` về apex bằng HTTP `308`.
- Có endpoint `/__dhl_proxy_health` để kiểm tra Worker độc lập với origin.
- Proxy request tới Manus origin bằng `fetch` và không ép `Host` của custom domain lên origin.
- Gửi `x-forwarded-host`, `x-forwarded-proto` và `x-original-host` cho upstream.
- Rewrite `Location` từ hostname Manus về hostname canonical khi upstream redirect.
- Loại bỏ thuộc tính `Domain` rõ ràng trong `Set-Cookie` nếu upstream phát sinh thuộc tính này.
- Gắn header `x-dhl-proxy: cloudflare-worker` để xác nhận response đi qua Worker.

Cách không ép `Host` custom domain lên upstream là điểm quan trọng. Trước đó việc giữ `Host` không phù hợp có thể dẫn tới `403` từ Manus origin.

## 2. Custom Domain, HTTPS và redirect

Custom Domains của Worker đã được xác nhận cho cả:

- `dhlstores.com`
- `www.dhlstores.com`

Không thực hiện DNS target theo kiểu đoán. Việc kết nối được thực hiện qua cấu hình Custom Domain/Worker của Cloudflare và được kiểm tra lại bằng request production.

HTTPS hoạt động và response hiện có HSTS:

```text
strict-transport-security: max-age=31536000; includeSubDomains; preload
```

Không tạo thêm Redirect Rule `www → apex` vì Worker đã thực hiện cùng một redirect bằng `308`. Tạo thêm rule trùng chức năng sẽ làm tăng độ phức tạp và khó xác định nơi chịu trách nhiệm redirect.

## 3. Baseline trước tối ưu

Các số đo production ban đầu, lấy nhiều lần bằng request HTTPS trực tiếp:

- Trang chủ: khoảng `2.99s`, TTFB khoảng `2.77s`.
- `/products?type=physical`: khoảng `3.34s`, TTFB khoảng `3.13s`.
- `/wholesale`: khoảng `2.62s`, TTFB khoảng `2.41s`.
- Health endpoint: khoảng `2.46s`.
- HTML có `cache-control: no-cache, no-store, must-revalidate`.
- JavaScript chính: `643678` bytes.
- CSS chính: `187083` bytes.
- Asset đã có `max-age=7776000` từ origin.

Baseline cho thấy độ trễ chính nằm ở response HTML/upstream, không phải chỉ ở kích thước bundle tĩnh.

## 4. Các phiên bản cache đã thử và rollback

Đã thử hai thay đổi Worker, sau đó hoàn nguyên về mã proxy ổn định:

1. **`47a315a` — `perf: cache immutable assets in proxy worker`**  
   Thử dùng `cf.cacheEverything` và TTL cho asset tĩnh.

2. **`b5bea88` — `perf: add explicit worker cache for static assets`**  
   Thử `caches.default` và header chẩn đoán `x-dhl-cache: MISS/HIT`.

3. **`772d07b` — `revert: restore stable proxy behavior`**  
   Hoàn nguyên mã nguồn local về proxy ổn định, bỏ `STATIC_ASSET_CACHE_TTL`, `caches.default`, `x-dhl-cache` và `cf.cacheEverything`. Commit này đã được push lên GitHub nhánh `main`.

Trong thử nghiệm explicit cache, hai request liên tiếp vẫn trả `x-dhl-cache: MISS`, nên không có bằng chứng cache hit. `cf-cache-status` cũng không xuất hiện trong các response kiểm tra. TTFB asset dao động khoảng vài giây đến hàng chục giây, không chứng minh được cải thiện production.

Sau đó mã ổn định đã được nhập lại trong Cloudflare Quick Edit và Cloudflare báo `Version saved`. Dashboard Quick Edit hiển thị Worker production ở version `6de9d783` trạng thái active; hành vi production sau khi lưu đã không còn header `x-dhl-cache` và không còn logic explicit cache. Vì giao diện Quick Edit giữ cùng version label trong phiên làm việc, báo cáo không suy diễn một version ID mới ngoài bằng chứng dashboard đã hiển thị.

## 5. Bằng chứng xác minh sau rollback

Các lệnh đã chạy:

```bash
curl -sSIL https://dhlstores.com/
curl -sSIL https://dhlstores.com/__dhl_proxy_health
curl -sSIL https://dhlstores.com/assets/index-DNbZ6SrM.js
curl -sSIL https://dhlstores.com/assets/index-DJF9yIKm.css
curl -sSIL https://www.dhlstores.com/
```

Kết quả chính:

- `https://dhlstores.com/` → `HTTP/2 200`, có `x-dhl-proxy: cloudflare-worker`, HTML `no-cache, no-store, must-revalidate`.
- `https://dhlstores.com/__dhl_proxy_health` → `HTTP/2 200`, body `ok`, `cache-control: no-store`.
- JS chính → `HTTP/2 200`, `content-length: 643678`, `cache-control: max-age=7776000`, có `x-dhl-proxy: cloudflare-worker`.
- CSS chính → `HTTP/2 200`, `content-length: 187083`, `cache-control: max-age=7776000`, có `x-dhl-proxy: cloudflare-worker`.
- `https://www.dhlstores.com/` → `HTTP/2 308`, `location: https://dhlstores.com/`.

Không thấy `x-dhl-cache` trong response sau rollback. Cũng không thấy `cf-cache-status` trong các response được kiểm tra; do đó không ghi nhận cache edge hit.

## 6. Đo lại tốc độ sau rollback

Các lần đo trực tiếp sau rollback cho thấy độ trễ dao động lớn:

- `/`: tổng thời gian khoảng `11.21–16.05s`, TTFB khoảng `10.81–15.51s`.
- `/products?type=physical`: response `301`, tổng thời gian khoảng `5.56–16.01s`.
- `/wholesale`: tổng thời gian khoảng `6.75–19.04s`, TTFB khoảng `6.75–17.44s`.
- `/__dhl_proxy_health`: tổng thời gian khoảng `5.15–10.10s`.

Các số liệu này xấu hơn baseline ban đầu và biến động mạnh theo lần gọi. Vì vậy báo cáo không kết luận rằng Cloudflare cache đã tối ưu tốc độ. Health endpoint chỉ chứng minh Worker route đang hoạt động; nó không chứng minh edge cache hay upstream latency đã được giải quyết.

## 7. Cache Rules và Redirect Rules

Tại thời điểm kiểm tra dashboard:

- Active Cache Rules: `0`.
- Active Cache Response Rules: `0`.
- Không tạo Cache Rule `Cache Everything` cho toàn site.
- Không tạo Redirect Rule `www → apex` vì redirect đã chạy và đã được xác minh trong Worker.
- Chưa thực hiện purge cache toàn zone. Script purge trong repository được thiết kế fail-closed và không gửi request khi thiếu `CLOUDFLARE_ZONE_ID` hoặc `CLOUDFLARE_API_TOKEN`; trong phiên này không có bằng chứng API purge thành công.

Lý do không tiếp tục tạo Cache Rule là cần phân biệt cache áp dụng ở zone request với subrequest do Worker tạo tới Manus origin. Hai thử nghiệm thực tế không chứng minh được cache hit, nên bật cache rộng sẽ tạo rủi ro phục vụ HTML/session không phù hợp.

## 8. Smoke test responsive

Đã chạy:

```bash
PRODUCTION_URL=https://dhlstores.com node scripts/production-responsive-smoke.mjs
```

Smoke test đã được cập nhật để đợi redirect, header và `#product-purchase-actions` render xong trước khi đo. Bản kiểm tra production mới nhất đã pass bốn route ở ba viewport: mobile `390×844`, tablet `863×1013` và desktop `1280×900`.

Route FIFA trước đó overflow vì nút mobile `Mua ngay & chọn giao hàng` kế thừa `whitespace-nowrap` và không có `min-w-0`. Ở viewport rộng `390px`, nút có `right≈488px`, làm `scrollWidth` lớn hơn viewport. Bản sửa thêm `min-w-0`, `max-w-full`, `whitespace-normal`, `break-words` và căn giữa nội dung trên nút. Sau deploy, route FIFA trả `scrollWidth=390` ở mobile và `863` ở tablet; không còn offender.

Smoke test cũng ghi danh sách phần tử vượt viewport khi thất bại, tránh bỏ sót lỗi do dữ liệu sản phẩm render bất đồng bộ.

## 9. Đo lại production sau bản sửa

Đo trực tiếp bằng `curl` sau deploy cho thấy HTML trang chủ có `last-modified: Tue, 01 Dec 2026 17:30:24 GMT`, HSTS và `x-dhl-proxy: cloudflare-worker`. Ba lần đo trang chủ cho TTFB khoảng `1.96–2.49s`, tổng thời gian `2.17–2.49s`; trang chi tiết FIFA có TTFB khoảng `2.00–2.06s`, tổng thời gian `2.21–2.30s`.

Asset hiện tại được HTML tham chiếu là JS `index-Db_ydEBI.js` và CSS `index-DJF9yIKm.css`. Cả hai trả `200`, `cache-control: max-age=7776000`, HSTS và `x-dhl-proxy`; JS có `content-length: 643678` và CSS `187083`. Không thấy `cf-cache-status` hoặc `age`, nên các số đo này chỉ xác nhận response và header từ production, không chứng minh edge hit.

Health endpoint vẫn trả `200` với `no-store`. `www` vẫn trả `308` về apex. Route `/products?type=physical` còn trả `301` chuẩn hóa thành `/products/?type=physical`; đây là redirect route normalization, không phải lỗi cache, nhưng có thể loại bỏ một round-trip bằng cách dùng URL có dấu `/` ở các liên kết nội bộ.

## 10. Khuyến nghị tiếp theo

Ưu tiên hiện tại không phải bật cache HTML. Cần truy nguyên TTFB cao ở origin hoặc ở chuỗi Worker → Manus bằng request tracing và log thời gian từng hop. Có thể tiếp tục cache asset immutable ở tầng phục vụ static nếu đo được hit ratio thật, nhưng chỉ sau khi xác minh bằng header/analytics phù hợp; không nên dùng `Cache Everything` cho route có session, cart, checkout hoặc dữ liệu cá nhân.

Nên sửa lỗi horizontal overflow của route FIFA trước, sau đó chạy lại smoke test ở bốn route và ba viewport. Khi cần purge CDN, chỉ thực hiện bằng token có quyền Zone Cache Purge và ghi lại response API `success: true`; hiện tại chưa có bằng chứng purge đã chạy.

## References

[1]: https://developers.cloudflare.com/cache/how-to/cache-rules/ "Cloudflare Cache Rules"
[2]: https://developers.cloudflare.com/cache/interaction-cloudflare-products/workers/ "Cloudflare Cache and Workers interaction"
[3]: https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/ "Cloudflare redirect www to root"
[4]: https://developers.cloudflare.com/workers/configuration/routing/custom-domains/ "Cloudflare Workers Custom Domains"
