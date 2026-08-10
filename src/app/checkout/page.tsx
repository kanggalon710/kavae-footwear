import type { Metadata } from "next";
import { CheckoutFlow } from "@/components/domain/checkout/checkout-flow";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <main className="min-h-screen bg-bg">
      <CheckoutFlow />
    </main>
  );
}
