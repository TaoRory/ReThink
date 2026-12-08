# The Admission — web sự kiện tại `/theadmission`

Plan đã được owner duyệt ngày 28/11/2026. Tick ô khi xong và ghi commit.

## Đã chốt
- **Sự kiện:** "Interactive Social Court — Phiên tòa xã hội tương tác", ngày **18/12/2026** (feedback 29/11; trước là 19/12; owner bảo bỏ chữ "dự kiến" ngày 04/12). Thời lượng đang đổi, chờ Jay (trước là 90 phút). Khán giả là bồi thẩm đoàn xét một vụ gian lận tuyển sinh đại học.
- **Bán vé:** chuyển khoản VietQR, đơn ghi vào Google Sheet, BTC đối soát rồi hệ thống gửi email vé có mã (ADM-001…).
- **Thông tin chưa có** (giá, hạng vé, số ghế, địa điểm, giờ): để "Sẽ công bố"/"Sắp mở bán", điền vào `lib/admission-config.ts` khi có.
- **Cốt truyện:** theo storyline mới trong `../TheAdmission/Feedbacks/` (4 tờ hồ sơ, chỉ tới đơn tố cáo và kết quả kiểm tra; phần còn lại giữ kín cho phiên tòa).
- **Không đưa lên web:** slide nội bộ (mục lục, vai trò các ban, timeline làm việc) và ảnh đen trắng trong slide (không rõ nguồn).

## Nguồn và file
- KV, chỉ đọc: `../TheAdmission/KV/`. Phần lớn "SVG" là PNG nhúng → `scripts/optimize-admission.mjs` render ra `public/theadmission/*.webp` (510 KB). Hai mắt bên là vector thật, nhúng trong `components/admission/SideEye.tsx`.
- Copy: `lib/i18n-admission.ts` (vi nguyên văn từ brief; en và phần dịch các phương án phán quyết do mình viết, **chờ owner duyệt**).
- Cấu hình "bây giờ": `lib/admission-config.ts`.
- Theme: `app/admission.css` (scope `.adm`, tiền tố `adm-`, chỉ tải ở route này).
- Trang: `components/admission/AdmissionPage.tsx`, hero ở `HeroScene.tsx` (GSAP ScrollTrigger, nạp động).
- Header đổi theo route: `components/SiteNav.tsx` (`adm`).

## Tiến độ
- [x] 1. Khung: route vi/en, theme, header, config, copy, tài nguyên.
- [x] 2. Hero "Con mắt": KV dựng lại thành lớp, mắt bên nhìn theo chuột, cuộn để lao vào con ngươi, mí mắt mở lúc vào trang. **→ chờ owner xem ở localhost.**
- [x] 3. Các cảnh cuộn: Lệnh triệu tập (Jury Card lật), Hồ sơ vụ án (cuộn ngang, đóng dấu Red Flag), Cán cân (hai câu hỏi), 90 phút (đồng hồ + thanh tiến độ trên điện thoại), Điểm nhấn (mắt nhìn theo), Phán quyết của bạn (tương tác, lưu trên máy).
  - Layout cao (hồ sơ, cán cân) bật bằng cờ `data-adm-motion` trên `<html>` đặt trước khi vẽ → không nhảy trang khi GSAP tải xong. Đo CPU ×4: trung vị 17ms/khung, 1/850 khung > 50ms.
- [x] 4. Bán vé: `components/admission/Tickets.tsx` + `lib/vietqr.ts` (VietQR tạo trên trình duyệt, CRC đã kiểm), `docs/admission-sheet.gs`, `docs/admission-tickets.md`, server giả `scripts/mock-admission-sheet.mjs`.
  - Đã test trọn luồng với server giả: lỗi trống/sai, giới hạn số vé theo ghế, đặt thành công + QR, giữ đơn khi tải lại, trùng email, tranh ghế, mất mạng. **Chưa quét QR bằng app ngân hàng thật** — owner làm khi có tài khoản.
- [x] 5. Hoàn thiện: điện thoại, giảm chuyển động, hiệu năng (CPU ×4), `npm run check:adm`, link menu (thế chỗ Halloween) + chân trang, OG.
- [x] 5b. Vòng góp ý 28/11 của owner (hero ổn; phần dưới "box basic, chưa ra chất phiên toà"):
  - Hero chỉ còn tên sự kiện + format + gợi ý cuộn (bỏ dòng ngày và hai nút; nút Mua vé ở header).
  - Linh thiếu tay: file SVG của designer không có cánh tay trên → vẽ bù trong `scripts/optimize-admission.mjs` theo màu lấy từ avatar.
  - Ngôn ngữ chung cho mọi khối: viền ánh cầu vồng (từ tia sáng trong KV), ảnh KV trên mặt vật thể, chi tiết in ấn (mã vạch, số, dấu).
  - Jury Card thành thẻ đeo cổ có dây; tờ hồ sơ có kẹp giấy, dòng bôi đen "niêm phong"; chặng 90 phút có mốc phút; 4 điểm nhấn mang ảnh KV; lá phiếu A/B/C; phần vé là một tấm vé có cuống.
- [x] 5c. Feedback BTC 29/11 (`../TheAdmission/Feedbacks/Sửa web_video cho The Admission.docx`):
  - Trang 3: đoạn mô tả mới; 7 chặng → 5 chặng; 19/12 → 18/12. Thời lượng ẩn (`durationMin: null`) tới khi Jay chốt, điền số là hiện lại trên Jury Card, vé và dải số.
  - Trang 4: storyline mới nguyên văn, chia 4 tờ hồ sơ (không tiêu đề từng tờ vì BTC không đặt); dấu "Đơn tố cáo ẩn danh" ở tờ 01 thay "Red flag"; bỏ câu dẫn "Bốn mốc…". Tờ 01–02 đáp xuống trước khi hàng bắt đầu trượt.
  - Trang 5: bỏ nhãn "Câu hỏi của phiên tòa", thay hai câu hỏi.
  - Trang 6: xóa cả phần chương trình 90 phút (`FlowClock.tsx`, CSS `adm-clock-*`/`adm-flow-*`) vì lộ trước thông tin; muốn dùng lại thì lấy từ commit `6fc7609`.
  - Trang 7: tiêu đề + 4 điểm nhấn mới ("Audience Interaction" → "Jury Decision").
  - Chưa rõ, chờ BTC: "5 lần bỏ phiếu" (lấy từ brief cũ); phần "Phán quyết của bạn" với 3 phương án A/B/C có lộ trước không.
- [x] 5d. Thông tin vé (owner, 30/11): 50.000đ · 50 vé · Student Hub VinUniversity; giờ bắt đầu owner cập nhật sau. Một hạng vé, tên "Vé tham dự" (mình đặt), tối đa 4 vé/đơn (mặc định của mình, chưa được xác nhận). Đã điền vào `lib/admission-config.ts` và `TIERS` của `docs/admission-sheet.gs`. Vẫn `status: "soon"`: còn thiếu tài khoản nhận tiền và Sheet.
- [x] 5e. Owner 01/12: bỏ cả phần cán cân + hai câu hỏi (`Weighing.tsx` đã xoá; lấy lại từ commit `7d0465a`); thêm khối "Lưu ý" (5 dòng, nguyên văn owner) dưới tấm vé. Nhãn "Lưu ý" và bản tiếng Anh là của mình.
- [x] 5f. Owner 01/12: giờ **17:30 – 19:00** (config + `EVENT.time` trong script). `durationMin` vẫn `null`: không tự suy thời lượng từ khung giờ.
- [x] 5g. Owner 01/12: đã cài Sheet + Apps Script + biến Vercel `NEXT_PUBLIC_ADM_FORM_URL`; gửi ảnh VietQR Techcombank → đọc ra BIN 970407, STK 6818687068 (QR không có tên chủ TK nên dòng đó ẩn tới khi có). `status: "open"`. Mã QR do chính trang tạo đã được giải mã lại: khớp BIN, STK, số tiền, nội dung và CRC.
- [x] 5h. Owner 02/12: form bán vé hiện rõ số vé còn lại (khối "Số vé còn lại" x/50 + thanh; tự cập nhật mỗi phút khi form đang trên màn hình và khi quay lại tab; sắp hết ≤20%; hết vé khoá nút; lỗi tải có nút Thử lại). Đơn vị đổi "ghế" → "vé". Không cần sửa Apps Script. Đã thử đủ trạng thái với server giả.
- [x] 5i. Owner 02/12 (xưng "chị"): thêm ô Trường/Đại học (bắt buộc), tải ảnh chuyển khoản sau khi đặt (ảnh vào ô Sheet, cách làm như Halloween), combo "từ 3 vé còn 45k/vé" (owner viết "trên 3 vé" + "combo 3" → làm là từ 3 vé; owner **xác nhận 03/12: từ 3 vé trở lên**). Script v2 (3 cột mới ở cuối, tương thích trang cũ). Thứ tự: owner cập nhật script (v=2) TRƯỚC, rồi mới push web.
- [x] 5j. Owner 04/12: bỏ chữ "dự kiến" cạnh ngày (`dateTentative: false`), cả vi và en. Không cần sửa Apps Script (email vé vốn chỉ ghi "18/12/2026").
- [x] 5k. Owner 08/12: mã giảm giá (mã thật owner giữ, không ghi vào repo công khai) → 45.000đ/vé với mọi số lượng (lúc đầu ghi 40k rồi sửa thành 45k); tối đa 10 vé/đơn (trước là 4). Giá = rẻ nhất trong giá gốc, combo, mã. Mã chỉ lưu dạng SHA-256 ở trang và script (repo công khai). Script v3: kiểm lại mã, ghi cột 17 "Mã giảm giá", mã sai trả `promo`. Thứ tự: owner cập nhật script (v=3) TRƯỚC, rồi mới push web.
- [ ] 6. Chờ owner: tên chủ tài khoản; đặt đơn thử + quét QR bằng app ngân hàng + đánh dấu "Đã thanh toán" xem email vé; xoá dòng thử.

## Luật
- Chỉ animate `transform`/`opacity` (`clip-path` cho hiệu ứng một lần). Vòng lặp nằm trên `<img>` bên trong, tween cuộn nằm trên lớp ngoài.
- Giảm chuyển động / tắt JS: trang tĩnh đủ nội dung.
- Không bịa số liệu; không hiện tỉ lệ bình chọn giả.
- Không gửi đơn thử vào Sheet thật; test bằng server giả lập.

## Cần owner
- Giá, hạng vé, số ghế, số vé tối đa mỗi đơn · địa điểm, giờ, xác nhận ngày · tài khoản nhận tiền · tài khoản Google giữ Sheet.
- Tuỳ chọn từ designer: lớp nền toà án tách riêng, bóng các thẩm phán, wordmark "The Admission".
