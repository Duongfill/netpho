import type { Metadata } from "next";
import { FREESHIP_THRESHOLD, SHIPPING_ZONES } from "@/lib/shipping";
import { formatVND } from "@/lib/format";

export const metadata: Metadata = { title: "Vận chuyển & đổi trả" };

export default function PolicyPage() {
  return (
    <div className="container-page max-w-3xl py-12">
      <h1 className="text-3xl font-extrabold">Vận chuyển &amp; đổi trả</h1>
      <p className="mt-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
        Nội dung mẫu, chủ shop vui lòng rà soát và chỉnh lại theo chính sách thực tế trước khi mở bán.
      </p>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-extrabold">Phí vận chuyển</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-subtext">
          <li>{SHIPPING_ZONES.NOI_THANH.label}: {formatVND(SHIPPING_ZONES.NOI_THANH.fee)}</li>
          <li>{SHIPPING_ZONES.TINH_KHAC.label}: {formatVND(SHIPPING_ZONES.TINH_KHAC.fee)}</li>
          <li>Miễn phí vận chuyển cho đơn hàng từ {formatVND(FREESHIP_THRESHOLD)}.</li>
        </ul>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-extrabold">Thanh toán</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-subtext">
          <li>COD: thanh toán tiền mặt cho nhân viên giao hàng khi nhận đơn.</li>
          <li>Chuyển khoản QR: ghi đúng mã đơn hàng ở nội dung chuyển khoản, shop xác nhận trong giờ làm việc.</li>
        </ul>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-extrabold">Đổi trả</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-subtext">
          <li>Đổi size trong 7 ngày kể từ ngày nhận hàng, sản phẩm còn nguyên tem mác, chưa giặt, chưa qua sử dụng.</li>
          <li>Hỗ trợ đổi/hoàn nếu sản phẩm lỗi do nhà sản xuất hoặc giao sai mẫu.</li>
          <li>Liên hệ qua Instagram / TikTok <b>@netpho.vn</b> kèm mã đơn hàng để được hỗ trợ.</li>
        </ul>
      </section>
    </div>
  );
}
