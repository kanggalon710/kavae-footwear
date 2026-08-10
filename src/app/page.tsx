import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { CartDrawer } from "@/components/shared/cart-drawer";
import { WhatsAppButton } from "@/components/shared/whatsapp-button";
import { TickRail } from "@/components/shared/tick-rail";
import { MotionProvider } from "@/components/shared/motion-provider";
import { HeroSection } from "@/components/domain/homepage/hero-section";
import { Ticker } from "@/components/domain/homepage/ticker";
import { FeaturedProducts } from "@/components/domain/homepage/featured-products";
import { CraftProcess } from "@/components/domain/homepage/craft-process";
import { ArtisanStory } from "@/components/domain/homepage/artisan-story";
import { CustomerReviews } from "@/components/domain/homepage/customer-reviews";
import { TrustFeatures } from "@/components/domain/homepage/trust-features";
import { LocationSection } from "@/components/domain/homepage/location-section";
import { ProductModal } from "@/components/domain/catalog/product-modal";

export default function HomePage() {
  return (
    <MotionProvider>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          <HeroSection />
          <Ticker />
          <FeaturedProducts />
          <CraftProcess />
          <ArtisanStory />
          <TickRail dari={22} />
          <CustomerReviews />
          <TrustFeatures />
          <LocationSection />
        </main>
        <Footer />
        <CartDrawer />
        <ProductModal />
        <WhatsAppButton />
      </div>
    </MotionProvider>
  );
}
