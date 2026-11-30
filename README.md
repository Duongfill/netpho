# Nét Phố — website bán quần áo

Website thương mại điện tử cho local brand thời trang **Nét Phố** (nam & nữ), xây bằng Next.js 16 (App Router), Prisma 7 + SQLite, Tailwind CSS 4.

> `index.html` ở thư mục gốc là **bản prototype giao diện** ban đầu (một file, Tailwind CDN). Nó được giữ nguyên để tham khảo và không liên quan đến ứng dụng Next.js.

## Tính năng (MVP)

**Khách hàng**
- Trang chủ, danh sách sản phẩm có lọc (nam/nữ, danh mục), sắp xếp, tìm kiếm không dấu, phân trang
- Trang sản phẩm: chọn màu/size theo tồn kho, bảng gợi ý size, đánh giá, sản phẩm liên quan
- Giỏ hàng (lưu trên trình duyệt), mã giảm giá, thanh tiến trình freeship
- Thanh toán: **COD** hoặc **chuyển khoản QR (VietQR)**, phí ship cố định theo khu vực
- Mua không cần tài khoản (khách vãng lai tra cứu đơn bằng mã đơn + số điện thoại) hoặc đăng ký/đăng nhập
- Yêu thích (wishlist), đánh giá sản phẩm (có nhãn "Đã mua hàng"), lịch sử đơn hàng

**Quản trị (`/admin`, một vai trò admin)**
- Tổng quan: doanh thu, đơn chờ xử lý, cảnh báo sắp hết hàng
- Đơn hàng: xác nhận → giao → hoàn tất, hủy đơn (tự hoàn kho và lượt dùng mã), đánh dấu đã thanh toán
- Sản phẩm: thêm/sửa, biến thể màu × size với tồn kho, ẩn/hiện
- Mã giảm giá: tạo, bật/tắt

## Chạy thử trên máy

Yêu cầu: Node.js 20+ (đã thử trên Node 24).

```powershell
npm install
copy .env.example .env.local   # rồi sửa SESSION_SECRET và mật khẩu admin
npm run db:migrate             # tạo database SQLite (prisma/dev.db)
npm run db:seed                # nạp dữ liệu mẫu (20 sản phẩm, 2 mã giảm giá, tài khoản admin)
npm run dev                    # http://localhost:3000
```

Tài khoản admin do seed tạo lấy từ `ADMIN_EMAIL` / `ADMIN_PASSWORD` trong `.env.local` (mặc định xem `.env.example`). **Phải đổi mật khẩu mặc định trước khi chạy thật.**

Mã giảm giá mẫu: `NETPHO10` (giảm 10% đơn từ 300.000₫, tối đa 100.000₫), `CHAOBAN30` (giảm 30.000₫ đơn từ 199.000₫).

| Lệnh | Việc làm |
|---|---|
| `npm run dev` | chạy chế độ phát triển |
| `npm run build` / `npm start` | build và chạy production |
| `npm run db:seed` | **xóa toàn bộ dữ liệu** rồi nạp lại dữ liệu mẫu |
| `npm run db:migrate` | áp dụng thay đổi schema |
| `npm run lint` | kiểm tra ESLint |

## Cấu hình

Xem `.env.example`. Quan trọng:

- `SESSION_SECRET`: bắt buộc (>= 32 ký tự) ở production. Thiếu thì server từ chối nhận đơn thay vì chạy không an toàn.
- `NEXT_PUBLIC_BANK_ID`, `NEXT_PUBLIC_BANK_ACCOUNT`, `NEXT_PUBLIC_BANK_ACCOUNT_NAME`: thông tin tài khoản để hiển thị mã VietQR. Chưa điền thì trang đơn hàng báo "chưa cấu hình tài khoản ngân hàng".

## Quy tắc nghiệp vụ

- **Giá và tồn kho luôn do server tính lại** khi xem giỏ và khi đặt hàng; trình duyệt chỉ gửi mã biến thể + số lượng.
- **Phí ship:** 30.000₫ nội thành Hà Nội/TP.HCM, 40.000₫ tỉnh khác, miễn phí từ 499.000₫ (xem `lib/shipping.ts`).
- Trừ kho có điều kiện trong transaction: hai người mua cùng món cuối cùng thì chỉ một đơn thành công.
- Đơn đã hủy/hoàn tất là trạng thái cuối. Hủy đơn hoàn lại kho và lượt dùng mã.

## Giới hạn đã biết

- **SQLite** phù hợp để làm MVP và chạy thử. Khi đơn tăng hoặc cần nhiều người ghi cùng lúc, chuyển sang PostgreSQL (Prisma giúp việc này dễ).
- **Chuyển khoản QR** do admin xác nhận thủ công ("Đánh dấu đã thanh toán"); chưa có webhook ngân hàng.
- **Ảnh sản phẩm:** chưa có tải ảnh lên. Admin dán link ảnh `https://…` (hoặc đặt file trong `public/`). Chưa có ảnh thì dùng hình minh họa vẽ theo màu.
- **Chưa có giới hạn tần suất (rate limit)** cho đăng nhập và tra cứu đơn; nên thêm trước khi mở bán công khai.
- Lọc/tìm kiếm sản phẩm làm trong bộ nhớ (ổn cho vài trăm sản phẩm; hàng nghìn thì nên chuyển xuống truy vấn DB).
- Chưa có: quên mật khẩu, gửi email/SMS thông báo, tích hợp hãng vận chuyển, nhiều vai trò admin.
- Logo hiện là logo chữ tạm (`components/Logo.tsx`); trang `/chinh-sach` là nội dung mẫu cần chủ shop rà soát.

## Cấu trúc

```
app/            trang & server actions (app/actions/*)
  admin/        khu quản trị
components/     UI dùng chung (giỏ hàng, form thanh toán, ...)
lib/            db, phiên đăng nhập, tính giá, ship, truy vấn
prisma/         schema, migrations, seed, dữ liệu mẫu
index.html      prototype giao diện ban đầu (giữ để tham khảo)
```
