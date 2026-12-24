import type { Express } from "express";
import { z } from "zod";
import {
  deliveryNotice,
  downloadNotice,
  policies,
  priceNotice,
  publicStore,
  registrationNumberPattern,
  registrationIssuerPattern,
  supportNumber,
  todayInVietnam,
} from "../shared/policies";

// Persist the complete, confirmed public record in one setting. A cleared
// setting must suppress any legacy date or issuer as well.
export const registrationSchema = z.strictObject({
  number: z.string().trim().min(1).max(64).regex(registrationNumberPattern),
  date: z.iso.date().refine(d => d <= todayInVietnam()),
  issuer: z.string().trim().min(2).max(180).regex(registrationIssuerPattern),
});

// The registration approved for this store is distinct from any published tax ID.
// An explicit owner override (including a blank setting) takes precedence.
const approvedRegistration = {
  number: "01L8021317",
  date: "2024-01-11",
  issuer: "Phòng Tài chính - Kế hoạch, UBND huyện Thanh Trì",
};

function readRegistration(raw?: string) {
  if (raw === undefined) {
    if (process.env.DHL_PUBLIC_ISSUED_ON?.trim() || process.env.DHL_PUBLIC_ISSUED_BY?.trim()) {
      return undefined;
    }
    return approvedRegistration;
  }
  if (!raw) return null;
  try {
    const parsed = registrationSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

// Only fields explicitly approved for publication. Never use identity, bank or login data.
export function publicMerchant(publishedTaxId?: string, rawRegistration?: string) {
  const registration = readRegistration(rawRegistration);
  return {
    ...publicStore,
    representative: process.env.DHL_PUBLIC_REPRESENTATIVE?.trim() || publicStore.representative,
    taxId: publishedTaxId ?? process.env.DHL_PUBLIC_TAX_ID?.trim() ?? "",
    registrationNumber: registration?.number ?? "",
    issuedOn: registration === undefined ? process.env.DHL_PUBLIC_ISSUED_ON?.trim() || "" :
      registration?.date.split("-").reverse().join("/") ?? "",
    issuedBy: registration === undefined ? process.env.DHL_PUBLIC_ISSUED_BY?.trim() || "" : registration?.issuer ?? "",
    supportEmail: process.env.DHL_PUBLIC_SUPPORT_EMAIL?.trim() || publicStore.supportEmail,
  };
}

// Load only the value intentionally published by the owner. Do not pass
// the full settings object into the article template or the public endpoint.
export async function loadPublicMerchant() {
  try {
    const { getDb, getSiteSettings } = await import("./db");
    if (process.env.DATABASE_URL && !(await getDb())) return publicMerchant("", "");
    const settings = await getSiteSettings();
    return publicMerchant(settings.public_merchant_tax_id, settings.public_merchant_registration);
  } catch {
    // Never re-publish hidden identifiers from legacy settings on read errors.
    return publicMerchant("", "");
  }
}

type Section = [string, ...string[]];
const content: Record<(typeof policies)[number][0], Section[]> = {
  "/dieu-khoan": [
    [
      "Phạm vi áp dụng",
      "DHL Stores trực tiếp bán file thiết kế và hàng thể thao. Cửa hàng không cho bên thứ ba mở gian hàng. Các mục bên dưới áp dụng cho giao dịch tại dhlstores.com.",
    ],
    [
      "Kiểm tra trước khi mua",
      "Chọn mẫu, màu, kích thước hoặc định dạng file và số lượng. Xem lại giỏ hàng hoặc cửa sổ mua nhanh. Sửa số lượng, chọn lại phân loại, địa chỉ, mã ưu đãi và cách trả tiền nếu có. Bạn có thể dừng trước khi gửi đơn.",
      "Kiểm tra cách nhận hàng, thời hạn, khoản giảm, phí giao và tổng tiền. Đọc chính sách và tự đánh dấu đồng ý trước khi tạo đơn hoặc chuyển sang PayPal. Không chuyển tiền nếu nội dung hiển thị khác thỏa thuận.",
    ],
    [
      "Xác nhận và tra cứu",
      "Đơn được ghi nhận khi hệ thống cấp mã đơn. Mã QR không phải bằng chứng đã thanh toán. Kiểm tra trạng thái xác nhận trên màn hình hoặc trong mục Đơn hàng. Nếu mua không đăng nhập, hãy lưu mã đơn và tải file ngay khi có liên kết.",
      "Khi phát hiện sai sót sau khi gửi, liên hệ cửa hàng kèm mã đơn để kiểm tra khả năng sửa hoặc hủy trước khi xử lý.",
    ],
    [
      "Hiển thị và bán hàng trực tiếp",
      "Cửa hàng sắp xếp danh mục, mẫu nổi bật và gợi ý liên quan để người mua dễ tìm. Không bán vị trí ưu tiên cho bên thứ ba. Website không tổ chức phiên livestream cho người bán khác. Giá và điều kiện áp dụng là nội dung tại bước rà soát.",
    ],
  ],
  "/quyen-va-nghia-vu-cua-cac-ben": [
    [
      "Người mua",
      "Được xem thông tin sản phẩm và chi phí, sửa hoặc dừng trước khi đặt, nhận đúng hàng, yêu cầu hỗ trợ, khiếu nại, đổi trả, hoàn tiền và thực hiện quyền đối với dữ liệu cá nhân.",
      "Cung cấp thông tin nhận hàng chính xác, kiểm tra mẫu và định dạng, thanh toán đúng số tiền, giữ bí mật tài khoản, liên kết tải và cung cấp chứng từ phù hợp khi đối soát. Chỉ sử dụng nội dung trong phạm vi quyền được cấp.",
    ],
    [
      "Cửa hàng",
      "Có quyền yêu cầu thông tin cần thiết để giao hàng, đối chiếu giao dịch, từ chối yêu cầu trái luật hoặc tạm dừng giao dịch có dấu hiệu gian lận để xác minh và thông báo lý do.",
      "Cung cấp thông tin đúng thực tế, xác nhận đơn, giao đúng nội dung đã bán, bảo vệ dữ liệu, tiếp nhận và xử lý sự cố, hoàn tiền khi không thể giao hoặc khắc phục. Cửa hàng chịu trách nhiệm về nội dung niêm yết và phối hợp giải quyết tranh chấp.",
    ],
    [
      "Bên hỗ trợ giao dịch",
      "Đơn vị vận chuyển cập nhật vận đơn và kết quả phát hàng. Đơn vị thanh toán xử lý giao dịch và phối hợp tra soát. Cửa hàng tiếp nhận yêu cầu và phối hợp với bên liên quan. Các chính sách này không hạn chế quyền của người tiêu dùng theo pháp luật.",
    ],
  ],
  "/chinh-sach-bao-mat": [
    [
      "Thông tin và mục đích",
      "Khi bạn mua hàng, cửa hàng xử lý thông tin tài khoản hoặc phiên khách, email, mã đơn, sản phẩm, số tiền, trạng thái và mã giao dịch. Với hàng giao tận nơi, cửa hàng cần tên, số điện thoại và địa chỉ. Với yêu cầu rút số dư, thông tin nhận tiền dùng để đối chiếu và chuyển trả.",
      "Thông tin thiết bị, lượt truy cập và dữ liệu lưu trên trình duyệt giúp vận hành giỏ hàng, lựa chọn ngôn ngữ, thống kê và xử lý sự cố. Tin nhắn, đánh giá và ảnh gửi kèm dùng để hỗ trợ hoặc hiển thị đánh giá. Không đăng dữ liệu riêng trong nội dung công khai.",
    ],
    [
      "Phạm vi tiếp cận và bảo vệ",
      "Người phụ trách đơn và hỗ trợ được tiếp cận dữ liệu theo nhiệm vụ. Nhà cung cấp lưu trữ, xác thực, email, thanh toán, quản lý đơn và vận chuyển chỉ cần dữ liệu phục vụ phần việc tương ứng. Cửa hàng cung cấp dữ liệu cho cơ quan có thẩm quyền theo quy định.",
      "Website dùng kết nối HTTPS, phiên đăng nhập và phân quyền truy cập. Không cung cấp mật khẩu, mã OTP, số thẻ đầy đủ hoặc mã bảo mật qua tin nhắn.",
    ],
    [
      "Lưu trữ và chỉnh sửa",
      "Thông tin tài khoản và địa chỉ được sử dụng trong thời gian duy trì tài khoản. Thông tin đơn, chứng từ và lịch sử xử lý được giữ theo thời hạn kế toán, thuế và giải quyết tranh chấp. Dữ liệu hỗ trợ được rà soát theo mục đích xử lý. Thời hạn tải file không phải thời hạn xóa dữ liệu cá nhân.",
      "Bạn có thể xem thông tin và sửa địa chỉ trong mục Tài khoản. Với nội dung không tự sửa được, yêu cầu cửa hàng hỗ trợ theo quy trình dưới đây.",
    ],
    [
      "Yêu cầu truy cập, sửa, xóa, hủy hoặc hạn chế xử lý",
      "1. Gửi yêu cầu qua Zalo hoặc mục hỗ trợ, nêu dữ liệu liên quan, hành động mong muốn và cách liên hệ. Nếu có ảnh hoặc tệp, nêu vị trí đã gửi.",
      "2. Cửa hàng xác minh quyền yêu cầu bằng thông tin tối thiểu cần thiết như mã đơn và kênh đã dùng khi mua.",
      "3. Cửa hàng xác định phạm vi dữ liệu, xử lý yêu cầu và phối hợp với bên đang lưu trữ. Nếu phải giữ lại một phần theo luật, cửa hàng giải thích căn cứ và giới hạn sử dụng.",
      "4. Cửa hàng thông báo kết quả qua kênh đã xác minh. Nếu chưa đồng ý hoặc nghi ngờ lộ dữ liệu, bạn có thể khiếu nại theo quy trình tiếp nhận. Thời hạn luật định ngắn hơn được ưu tiên.",
    ],
  ],
  "/chinh-sach-gia": [
    [
      "Số tiền phải trả",
      priceNotice,
      "Tổng tiền bằng tiền hàng theo đơn giá và số lượng, trừ ưu đãi và mã hợp lệ, cộng phí giao hàng. Cửa hàng không cộng thêm thuế GTGT hoặc phí xử lý khi bạn tạo QR. File số không có phí vận chuyển.",
    ],
    [
      "Giảm giá và vận chuyển",
      "File số được giảm 10% khi mua từ 2 đến 4 đơn vị và 20% từ 5 đơn vị. Số lượng tính theo sản phẩm đã chọn, không tính các tệp trong gói ZIP. Hàng vật lý được giảm 10% khi tổng số lượng trong đơn từ 2. Các mức giá theo số lượng, nếu có, hiển thị theo từng sản phẩm.",
      "Đơn có hàng vật lý áp dụng phí SPX 25.000 đồng khi tổng số lượng dưới 3 và miễn phí từ 3. Mã ưu đãi còn hiệu lực được tính sau giảm tự động, trước phí giao.",
    ],
    [
      "Đơn vị tiền tệ",
      "Giá trong nước và QR ngân hàng sử dụng đồng Việt Nam. Khi chọn tiếng Anh, bảng giá quốc tế có thể khác giá trong nước. Đối với PayPal, kiểm tra số tiền USD hiển thị trước khi tiếp tục. Ngân hàng hoặc PayPal có thể áp dụng tỷ giá và phí chuyển đổi riêng.",
    ],
  ],
  "/chinh-sach-thanh-toan": [
    [
      "Chuyển khoản QR",
      "Rà soát đơn, xác nhận điều khoản rồi tạo mã. Mở ứng dụng ngân hàng và kiểm tra người nhận, số tiền và nội dung. Mã thanh toán đơn hàng có thời hạn 10 phút. Đơn file số được đối soát qua SePay. Đơn có hàng vật lý cần cửa hàng xác nhận.",
      "Nếu tài khoản đã bị trừ tiền nhưng đơn chưa cập nhật, không chuyển lại. Hãy gửi mã đơn và mã giao dịch qua kênh hỗ trợ.",
    ],
    [
      "PayPal và số dư",
      "PayPal chỉ áp dụng cho đơn gồm toàn bộ sản phẩm số. Kiểm tra tổng USD trước khi thanh toán. Nếu chọn yêu cầu hóa đơn, hãy mở hóa đơn do shop cung cấp trên trang đơn, kiểm tra người nhận và số USD rồi trả tại PayPal. Shop đối soát giao dịch hóa đơn trước khi mở tải. Với thanh toán trực tiếp, quay về cửa hàng để hệ thống xác nhận qua PayPal.",
      "Khi chức năng số dư khả dụng, bạn có thể nạp từ 1.000 đến 20.000.000 đồng mỗi lượt bằng QR. Kiểm tra số tiền, chuyển đúng nội dung và theo dõi lịch sử trong tài khoản. Số dư được ghi nhận theo tiền thực nạp đã khớp, không phải điểm khuyến mại. Yêu cầu rút được đối chiếu theo thông tin nhận tiền đã cung cấp.",
    ],
    [
      "Đối soát và hoàn tiền",
      "Sau khi xác minh yêu cầu, cửa hàng hoàn về phương thức thanh toán ban đầu khi có thể. Nếu cần phương thức khác, hai bên xác nhận thông tin nhận tiền trước. Thời gian tiền về phụ thuộc đơn vị thanh toán. Không cung cấp OTP để nhận hoàn tiền.",
    ],
  ],
  "/dieu-kien-cung-cap-dich-vu": [
    [
      "Mua file số",
      "Kiểm tra tên đội, mùa giải, màu, phiên bản và danh sách định dạng trên từng sản phẩm. Gói vector có thể không chứa font cài đặt. File số không bao gồm áo, dịch vụ in hoặc giao hàng vật lý.",
      downloadNotice,
      "Nếu mua dưới dạng khách, tải ngay ở màn hình xác nhận và lưu bản sao. Với file số, có thể nhập Gmail để nhận thêm liên kết. Khi mất liên kết, gửi mã đơn để được đối chiếu.",
    ],
    [
      "Thiết bị và cách dùng",
      "Dùng thiết bị có đủ bộ nhớ, kết nối mạng và phần mềm giải nén ZIP. Tùy bộ, cài TTF vào hệ điều hành, mở SVG hoặc EPS bằng phần mềm vector và PDF bằng trình đọc tương thích. Kiểm tra kích thước và màu trước khi in.",
      "Đây là giao dịch một lần, không gia hạn tự động. Số thiết bị, phạm vi sử dụng và quyền phân phối phụ thuộc giấy phép từng bộ. Nếu chưa có thông tin, hãy hỏi trước khi mua. Việc mua file không tự chuyển quyền đối với thương hiệu hoặc huy hiệu.",
    ],
    [
      "Giới hạn cung cấp",
      "Có thể đặt trực tuyến cả ngày khi hệ thống hoạt động. Số lượng tối thiểu theo thông báo của từng mẫu. Mua nhanh tối đa 99 đơn vị một lần. Hàng vật lý đặt trên web giao trong Việt Nam. Cần giao quốc tế, hãy liên hệ để kiểm tra trước.",
      "Bảo trì, lỗi liên kết hoặc gián đoạn thanh toán có thể làm chậm bàn giao. Cửa hàng kiểm tra giao dịch và cấp lại quyền tải hoặc hoàn tiền nếu không thể khắc phục.",
    ],
  ],
  "/chinh-sach-hoan-tien-cham-dut-dich-vu": [
    [
      "Giao và kiểm hàng",
      deliveryNotice,
      "Thời gian có thể thay đổi theo khu vực và tình trạng vận chuyển. Đơn vị vận chuyển cập nhật mã vận đơn và trạng thái phát hàng. Nếu giao chậm, liên hệ cửa hàng để tra cứu và thống nhất tiếp tục hoặc hủy khi không thể giao.",
      "Kiểm tra nhãn, tình trạng bao bì và số kiện lúc nhận. Việc mở kiểm trước khi nhận phụ thuộc dịch vụ trên vận đơn. Nếu có hư hại, ghi nhận với người giao và giữ lại hình ảnh nếu có.",
    ],
    [
      "Hủy đơn, đổi hàng và sửa file lỗi",
      "Trước khi thanh toán, dừng giao dịch nếu chưa muốn mua. Sau khi gửi đơn, liên hệ ngay kèm mã đơn để yêu cầu hủy hoặc thay đổi. Nếu đã gửi hàng, chờ hướng dẫn trước khi gửi trả.",
      "Với hàng sai mẫu, thiếu, hỏng hoặc không đúng mô tả, gửi mã đơn, nội dung cần xử lý và hình ảnh nếu có. Cửa hàng xác minh, hướng dẫn địa chỉ nhận lại và chịu chi phí khắc phục nếu lỗi thuộc cửa hàng. Với nhu cầu đổi theo sở thích, hai bên thỏa thuận điều kiện và chi phí trước khi gửi.",
      "Với file sai bộ, lỗi giải nén, thiếu tệp hoặc không nhận được liên kết, gửi tên bộ và mô tả lỗi. Cửa hàng kiểm tra, cấp đúng tệp hoặc khôi phục liên kết. Không cần gửi file thương mại lên kênh công khai.",
    ],
    [
      "Thời hạn và hoàn tiền",
      "Gửi yêu cầu ngay khi phát hiện vấn đề. Cửa hàng tiếp nhận trong thời hạn theo pháp luật và cam kết riêng trên từng sản phẩm, không lấy ngày hết hạn liên kết làm hạn khiếu nại. Phản hồi ban đầu trong 1 ngày làm việc, dự kiến giải quyết trong 7 ngày làm việc.",
      "Nếu không giao được hoặc không thể khắc phục lỗi, cửa hàng hoàn khoản đã thanh toán cho phần không thực hiện được. Với yêu cầu chấm dứt cung cấp file, thời điểm tiếp nhận yêu cầu là mốc đối chiếu phần đã bàn giao. Không thu phí gia hạn hay phí hủy tự động. Số tiền, cách hoàn và thời điểm thực hiện được thông báo khi xử lý.",
    ],
  ],
  "/co-che-giai-quyet-khieu-nai": [
    [
      "Gửi yêu cầu",
      "Nhắn Zalo, WhatsApp hoặc dùng mục hỗ trợ trên website. Nêu mã đơn nếu có, thời điểm phát sinh, sự cố và kết quả mong muốn. Chỉ gửi phần chứng từ cần đối soát, che thông tin không liên quan.",
    ],
    [
      "Thời hạn kể từ khi nhận yêu cầu",
      "Thanh toán, trừ tiền hai lần hoặc thiếu liên kết tải — phản hồi trong 1 ngày làm việc, dự kiến xử lý trong 7 ngày làm việc.",
      "Sai mẫu, hàng thiếu, hư hỏng, giao chậm hoặc hoàn tiền — phản hồi trong 1 ngày làm việc, dự kiến xử lý trong 7 ngày làm việc.",
      "Tài khoản và dữ liệu cá nhân — phản hồi trong 1 ngày làm việc, dự kiến xử lý trong 7 ngày làm việc hoặc sớm hơn nếu pháp luật quy định.",
    ],
    [
      "Theo dõi kết quả",
      "Cửa hàng tiếp nhận, xác minh, kiểm tra lịch sử giao dịch, đơn hàng, quyền tải hoặc vận đơn, rồi thông báo phương án qua kênh đã tiếp nhận. Nếu cần thêm thời gian đối soát, cửa hàng thông báo lý do và mốc cập nhật.",
      "Nếu chưa đồng ý, bạn có thể cung cấp thêm thông tin và đề nghị xem xét lại, yêu cầu hòa giải hoặc liên hệ cơ quan có thẩm quyền theo quy định.",
    ],
  ],
  "/ho-tro-truc-tuyen": [
    [
      "Tra cứu và hỗ trợ",
      "Dùng mục Đơn hàng để kiểm tra đơn trong tài khoản, mục File đã mua để tải tài nguyên. Khách không đăng nhập có thể nhắn Zalo hoặc WhatsApp kèm mã đơn. Kênh nhắn tin tiếp nhận cả ngày, phản hồi ban đầu trong 1 ngày làm việc.",
    ],
    [
      "Khi không mở được file",
      "Kiểm tra trạng thái thanh toán, tải xong toàn bộ ZIP và giải nén trước khi mở. Nếu vẫn lỗi, cung cấp tên sản phẩm, phần mềm đang dùng và ảnh thông báo lỗi đã che dữ liệu riêng.",
    ],
    [
      "An toàn khi liên hệ",
      "Chỉ dùng thông tin liên hệ được niêm yết tại đây. Cửa hàng không yêu cầu mật khẩu ngân hàng, OTP hoặc cài phần mềm điều khiển thiết bị để xử lý sự cố.",
    ],
  ],
};

function esc(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function policyHtml(
  [url, title]: (typeof policies)[number],
  store = publicMerchant(),
) {
  const email = esc(store.supportEmail);
  const mailLink = '<a href="mailto:' + email + '">' + email + '</a>';
  const info = [
    store.name,
    "Trụ sở · " + store.address,
    store.representative && "Chủ hộ · " + store.representative,
    store.taxId && "Mã số thuế · " + store.taxId,
    store.registrationNumber && "Mã số đăng ký hộ kinh doanh · " + store.registrationNumber,
    store.issuedOn && "Ngày đăng ký lần đầu · " + store.issuedOn,
    store.issuedBy && "Nơi cấp · " + store.issuedBy,
  ].filter(Boolean);
  const nav = policies
    .map(
      ([path, label]) =>
        '<a href="' +
        path +
        '"' +
        (path === url ? ' aria-current="page"' : "") +
        ">" +
        esc(label) +
        "</a>",
    )
    .join("");
  const body = content[url]
    .map(
      ([heading, ...paragraphs]) =>
        "<section><h2>" +
        esc(heading) +
        "</h2>" +
        paragraphs.map((p) => "<p>" + esc(p) + "</p>").join("") +
        "</section>",
    )
    .join("");
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | DHL Stores</title><link rel="canonical" href="https://dhlstores.com${url}"><meta name="description" content="${esc(content[url][0][1].slice(0, 165))}">
<style>
*{box-sizing:border-box}body{margin:0;color:#1e293b;font:16px/1.65 system-ui,sans-serif;background:#f5f7fb;overflow-wrap:anywhere}
a{color:#0757ae;text-underline-offset:4px}a:hover{text-decoration-thickness:2px}
header{background:#122439}header a{color:white}header a:first-child{font-weight:850;text-decoration:none;margin-right:auto}
header div,main,footer{max-width:1100px;margin:auto;padding:20px 5%}header div,aside{display:flex;align-items:center;flex-wrap:wrap;gap:10px 20px}
main{display:grid;gap:26px;grid-template-columns:minmax(0,1fr) 245px;padding-top:32px}
article,nav{background:white;border:1px solid #dce2eb;border-radius:16px;padding:clamp(16px,3vw,36px)}
nav{align-self:start;padding:14px}nav a,nav strong{display:block;padding:9px 10px;font-size:15px}nav [aria-current]{background:#e6f1ff;border-radius:8px;font-weight:700}
h1,h2{line-height:1.25;letter-spacing:-.02em;color:#10243c}h1{font-size:clamp(26px,4vw,38px);margin:8px 0 24px}h2{font-size:20px;margin:20px 0 10px}p{margin:8px 0 14px}small{font-weight:700;color:#2563a9}section,aside{border-top:1px solid #e2e8f0;padding:4px 0}aside{padding-top:16px}footer{font-size:15px;padding-bottom:45px}
@media(max-width:820px){main{grid-template-columns:1fr;gap:14px;padding:16px 4%}header div{font-size:14px}}
@media print{@page{size:A4;margin:20mm 15mm 20mm 25mm}body{background:white;font:13pt/1.4 "Times New Roman",serif}header,nav,aside{display:none}main,article,footer{display:block;padding:0;border:0}h1,h2{break-after:avoid}footer{break-inside:avoid;margin-top:14pt}}
</style></head><body><header><div><a href="/">DHL STORES</a><a href="/products">Sản phẩm</a><a href="/orders">Đơn hàng</a><a href="/account#downloads">File đã mua</a></div></header>
<main><article><small>CHÍNH SÁCH CỬA HÀNG</small><h1>${esc(title)}</h1>${body}
<aside><strong>Liên hệ hỗ trợ</strong><a href="tel:+84963898871">0963 898 871</a><a href="https://zalo.me/${supportNumber}">Zalo</a><a href="https://wa.me/84963898871">WhatsApp</a>${mailLink}</aside></article>
<nav aria-label="Chính sách cửa hàng"><strong>Chính sách cửa hàng</strong>${nav}</nav></main>
<footer>${info.map((s) => "<div>" + esc(s) + "</div>").join("")}<div>Điện thoại · 0963 898 871</div><div>Email hỗ trợ · ${mailLink}</div></footer></body></html>`;
}

export function registerStorePolicies(app: Express) {
  for (const page of policies) {
    app.get(page[0], async (_req, res) => {
      const merchant = await loadPublicMerchant();
      res.set("Cache-Control", "no-cache").type("html").send(policyHtml(page, merchant));
    });
  }
}
