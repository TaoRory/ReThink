# The Admission — bán vé (Google Sheet + chuyển khoản VietQR)

Web không có server riêng. Đơn vé được ghi vào một Google Sheet qua Google Apps Script ([`admission-sheet.gs`](./admission-sheet.gs)). Người mua chuyển khoản bằng mã VietQR mà trang tự tạo. BTC đối soát rồi chọn "Đã thanh toán", và script tự gửi email vé.

## Luồng mua vé
1. Người mua chọn số vé (tối đa 10 vé/đơn), điền họ tên, trường/đại học, email, số điện thoại, rồi bấm **Đặt vé**. Mua từ 3 vé trong một đơn thì giá 45.000đ/vé (combo). Nhập mã giảm giá của BTC thì 45.000đ/vé với mọi số lượng (không cộng dồn với combo: luôn lấy giá rẻ nhất).
2. Script khoá Sheet trong lúc ghi, tự tính lại giá, kiểm tra còn ghế, rồi ghi một dòng **Chờ thanh toán** kèm mã đơn `ADM0001`, `ADM0002`… Ghế được giữ từ lúc này.
3. Trang hiện **mã VietQR** đã điền sẵn số tài khoản, số tiền và nội dung chuyển khoản (chính là mã đơn), kèm các nút "Chép".
   Chuyển xong, người mua **tải ảnh chụp giao dịch** ngay trên màn hình đó. Ảnh hiện trong cột "Ảnh chuyển khoản" của đơn, kèm cột "Link ảnh CK"; file gốc nằm trong thư mục Drive riêng tư "The Admission — ảnh chuyển khoản" của tài khoản giữ Sheet.
4. BTC xem sao kê, thấy khoản tiền có nội dung `ADM0001` đúng số tiền, thì chọn **Đã thanh toán** ở cột "Trạng thái".
5. Script cấp cho mỗi ghế một mã vé `ADM-001`, `ADM-002`… và gửi email vé dạng Jury Card.

Mỗi email chỉ được có **một đơn chưa thanh toán** cùng lúc, để một người không giữ hết ghế.

## Cài đặt một lần (khoảng 10 phút, dùng tài khoản Google sẽ giữ Sheet)
1. Tạo một Google Sheet mới, ví dụ "The Admission — đơn vé".
2. Trong Sheet: **Extensions → Apps Script**. Xoá code mẫu, dán toàn bộ `admission-sheet.gs`, rồi điền phần đầu file:
   - `TIERS`: mã hạng vé, tên, giá (đ), số ghế, ví dụ `standard: { name: "Vé thường", price: 100000, capacity: 120 }`;
   - `MAX_PER_ORDER`: số vé tối đa mỗi đơn;
   - `EVENT`: ngày, giờ, địa điểm in trên email vé (ô để trống thì dòng đó không hiện).
3. Chọn hàm **`setup`**, bấm **Run** một lần và đồng ý các quyền (Sheet, gửi email, trigger). Hàm này tạo tab "Đơn vé" và cài trigger gửi vé.
4. **Deploy → New deployment → Web app**: Execute as **Me**, Who has access **Anyone**. Copy **Web app URL** (đuôi `/exec`).
5. Trên Vercel: Settings → Environment Variables → thêm `NEXT_PUBLIC_ADM_FORM_URL` = URL đó.
6. Trong repo, sửa [`lib/admission-config.ts`](../lib/admission-config.ts):
   - `tiers`: **cùng mã, giá và số ghế** như `TIERS` trong script (trang hiển thị theo file này, còn script là bên thu tiền và chặn số ghế);
   - `maxPerOrder` bằng `MAX_PER_ORDER`;
   - `bank`: `bin` (mã ngân hàng VietQR), `bankName`, `account`, `holder`;
   - `time`, `venue` nếu đã chốt; bỏ `dateTentative` khi ngày đã chắc chắn;
   - `status: "open"`.
7. Commit, push và chờ Vercel deploy xong. Biến `NEXT_PUBLIC_` chỉ có hiệu lực từ lần build sau khi thêm.

Mã BIN một số ngân hàng (kiểm tra lại trên app ngân hàng trước khi dùng): Vietcombank 970436 · VietinBank 970415 · BIDV 970418 · Agribank 970405 · Techcombank 970407 · MB 970422 · ACB 970416 · VPBank 970432 · TPBank 970423 · Sacombank 970403.

## Cập nhật script đã deploy (bản v3, 08/12: mã giảm giá, tối đa 10 vé/đơn)
1. Sheet → **Extensions → Apps Script** → xoá hết code cũ, dán toàn bộ `admission-sheet.gs` mới, lưu.
2. **Không cần chạy `setup`** lần này (không có quyền mới). Cột "Mã giảm giá" tự thêm vào cuối tab "Đơn vé" ở đơn đầu tiên sau khi cập nhật.
3. **Deploy → Manage deployments → bút chì → Version: New version → Deploy** (URL không đổi).
4. Mở `URL?action=availability`: phải thấy `"v":3`. Sau đó mới push web.

Mã giảm giá trong script lưu dưới dạng mã băm SHA-256 (repo công khai nên không ghi mã thật). Thêm mã mới: trong Apps Script sửa chữ trong hàm `promoHash`, chạy hàm đó, chép chuỗi trong Execution log vào `PROMOS` kèm giá; thêm cùng chuỗi đó vào `promos` trong `lib/admission-config.ts`.

## Cập nhật script đã deploy (bản 02/12: trường học, ảnh chuyển khoản, combo)
1. Sheet → **Extensions → Apps Script** → xoá hết code cũ, dán toàn bộ `admission-sheet.gs` mới, lưu.
2. Chọn hàm **`setup`** → **Run** → cho phép quyền mới (Google Drive).
3. Tab "Đơn vé" phải có thêm 3 cột ở cuối: "Trường / Đại học", "Link ảnh CK", "Ảnh chuyển khoản". Đơn cũ giữ nguyên.
4. **Deploy → Manage deployments → bút chì → Version: New version → Deploy** (URL không đổi).
5. Mở `URL?action=availability`: phải thấy `"v":2`.

**Không chèn, xoá hay kéo đổi chỗ cột trong Sheet**: script ghi theo vị trí cột.

## Bắt buộc thử trước khi công bố
- Tự đặt một đơn thật bằng email của mình. **Quét mã QR bằng app ngân hàng** và kiểm tra app hiện đúng tên chủ tài khoản, số tiền và nội dung `ADM…`. Không cần chuyển tiền.
- Chọn "Đã thanh toán" cho đơn đó, kiểm tra email vé về đúng (xem cả mục thư rác).
- Thử xong thì **xoá hẳn các dòng thử** trong tab "Đơn vé" (chuột phải số dòng → Delete row). Đổi sang "Đã huỷ" chỉ trả lại ghế, còn mã đơn và mã vé đã dùng vẫn bị tính; xoá dòng thì đơn thật đầu tiên mới là `ADM0001` và vé `ADM-001`.

## Vận hành hằng ngày
- **Đối soát:** khớp nội dung chuyển khoản `ADM….` và số tiền với cột "Mã đơn" và "Tổng tiền" → chọn **Đã thanh toán**. Thiếu tiền hoặc sai nội dung thì ghi vào cột "Ghi chú" và liên hệ người mua qua SĐT.
- **Huỷ đơn không thanh toán:** chọn **Đã huỷ** để ghế trở lại. Hạn thanh toán do BTC tự quyết và báo cho người mua; web không tự huỷ đơn.
- **Gửi lại vé:** chọn dòng → menu **The Admission → Gửi lại vé (dòng đang chọn)**.
- **Tạm dừng bán:** đặt `SALES_OPEN = false` trong script rồi **Deploy → Manage deployments → Edit → New version**. Muốn trang báo "Hết vé" hoặc "Đã đóng bán" thì đổi `status` thành `"soldout"` hoặc `"closed"` trong `lib/admission-config.ts` rồi push.
- **Soát vé tại cửa:** tìm mã `ADM-…` trong Sheet (Ctrl+F); đánh dấu đã vào ở cột "Ghi chú".
- **Sửa script về sau:** Deploy → Manage deployments → Edit → **New version** (URL giữ nguyên).

## Giới hạn
- Gmail thường gửi được khoảng **100 email mỗi ngày** qua Apps Script (Google Workspace khoảng 1.500). Mỗi đơn đã thanh toán tốn một email. Nếu quá giới hạn, cột "Ghi chú" báo lỗi; hôm sau dùng menu "Gửi lại vé".
- Lỗi gửi email được ghi vào cột "Ghi chú" của đơn đó.

## Thử trên máy (không đụng Sheet thật)
```bash
node scripts/mock-admission-sheet.mjs 4011          # server giả, cùng API
NEXT_PUBLIC_ADM_FORM_URL=http://localhost:4011 npm run build && npm start
```
Cho `lib/admission-config.ts` một hạng vé và tài khoản thử **chỉ trên máy** (không commit). Danh sách đơn giả xem ở http://localhost:4011/orders.
