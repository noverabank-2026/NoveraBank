import { DownloadBanner } from "@/components/home/download-banner";
import { FeatureGrid } from "@/components/home/feature-grid";
import { HomeBottomNavigation } from "@/components/home/home-bottom-navigation";
import { HomeHero } from "@/components/home/home-hero";
import { MoneySection } from "@/components/home/money-section";
import { SpendingOverview } from "@/components/home/spending-overview";

export function MobileHomePage() {
  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#f7f8fb]">
      <div className="relative min-h-screen w-full bg-white">
        <HomeHero />

        <div className="relative z-20">
          <FeatureGrid />

          <div className="space-y-0">
            <MoneySection />

            <SpendingOverview />

            <DownloadBanner />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="h-[max(76px,calc(68px+env(safe-area-inset-bottom)))] bg-white"
        />

        <HomeBottomNavigation />
      </div>
    </main>
  );
}