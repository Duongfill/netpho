import type { Metadata } from "next";
import { CheckoutForm } from "@/components/CheckoutForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Thanh toán", robots: { index: false } };

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  return (
    <div className="container-page py-10">
      <h1 className="mb-8 text-3xl font-extrabold">Thanh toán</h1>
      <CheckoutForm
        loggedIn={!!user}
        defaults={{ name: user?.name ?? "", phone: user?.phone ?? "", email: user?.email ?? "" }}
      />
    </div>
  );
}
