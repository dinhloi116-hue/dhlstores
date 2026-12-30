// Stable Vietnamese links for the checkout, public footer and server-rendered pages.
export const policies = [
  ["/dieu-khoan", "Điều khoản giao dịch"],
  ["/quyen-va-nghia-vu-cua-cac-ben", "Quyền và nghĩa vụ của các bên"],
  ["/chinh-sach-bao-mat", "Bảo mật dữ liệu cá nhân"],
  ["/chinh-sach-gia", "Giá, thuế và ưu đãi"],
  ["/chinh-sach-thanh-toan", "Thanh toán"],
  ["/dieu-kien-cung-cap-dich-vu", "Điều kiện mua và sử dụng file số"],
  ["/chinh-sach-hoan-tien-cham-dut-dich-vu", "Giao hàng, đổi trả và hoàn tiền"],
  ["/co-che-giai-quyet-khieu-nai", "Tiếp nhận và giải quyết khiếu nại"],
  ["/ho-tro-truc-tuyen", "Hỗ trợ trực tuyến"],
] as const;

export const priceNotice =
  "Giá niêm yết đã bao gồm các loại thuế, phí áp dụng cho sản phẩm. Phí vận chuyển tính riêng và hiển thị trước khi đặt hàng.";
export const deliveryNotice =
  "Đơn hàng giao nội địa qua SPX; thời gian giao được xác nhận theo từng đơn và cập nhật theo vận đơn. Liên hệ cửa hàng nếu cần xác nhận ngày nhận trước khi thanh toán.";
export const downloadNotice =
  "Nhận liên kết tải sau khi xác nhận thanh toán. Quyền tải trong tài khoản có hiệu lực 7 ngày kể từ lúc thanh toán được xác nhận.";
export const supportNumber = "0963898871";
export const registrationNumberPattern = new RegExp("^[\\p{L}\\p{N}][\\p{L}\\p{N} ._/-]*$", "u");
export const registrationIssuerPattern = new RegExp("^[^<>\\p{Cc}]+$", "u");
export const todayInVietnam = () => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
export const publicStore = {
  name: "Hộ kinh doanh Tạp Hoá Quỳnh Lợi",
  representative: "Đinh Hoàng Lợi",
  supportEmail: "dinhloi116@gmail.com",
  address: "Số 6, hẻm 3, ngách 72, ngõ 21 đường Tựu Liệt, thị trấn Văn Điển, huyện Thanh Trì, thành phố Hà Nội, Việt Nam",
};
