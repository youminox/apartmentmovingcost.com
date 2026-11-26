import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs, { JsonLd } from "@/components/Breadcrumbs";
import CalculatorWidget from "@/components/CalculatorWidget";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import ClientEffects from "@/components/ClientEffects";
import { SITE_URL, OG_DEFAULT } from "@/lib/content";
import { getContextualAmazonProducts } from "@/lib/amazon";

export const metadata: Metadata = {
  title:
    "Apartment Moving Cost Calculator (2026–2027) | Movers vs. DIY Rental Truck",
  description:
    "Free US apartment moving cost calculator. Compare Full-Service Moving Companies vs. DIY Rental Truck costs by city, distance, bedrooms, furniture load, and stairs or elevator.",
  alternates: {
    canonical: `${SITE_URL}/apartment-moving-cost-calculator/`,
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/apartment-moving-cost-calculator/`,
    images: [{ url: OG_DEFAULT(), width: 1200, height: 800 }],
  },
};

export default function CalculatorPage() {
  return (
    <>
      <Header />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Apartment Moving Cost Calculator",
          url: `${SITE_URL}/apartment-moving-cost-calculator/`,
          applicationCategory: "FinanceApplication",
          operatingSystem: "Any",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      <main className="pt-[68px]">
        <section className="bg-gradient-to-b from-occsky via-white to-white py-12">
          <div className="wrap">
            <Breadcrumbs
              items={[
                {
                  name: "Apartment Moving Cost Calculator",
                  href: "/apartment-moving-cost-calculator/",
                },
              ]}
            />
            <h1 className="mt-4 text-3xl font-extrabold text-occink sm:text-5xl">
              Apartment Moving Cost Calculator
            </h1>
            <p className="mt-3 max-w-2xl text-lg text-[var(--muted)]">
              Compare Full-Service Moving Companies against renting a 10ft–26ft
              DIY moving truck across 150 US cities, with an itemized breakdown
              of labor, transportation, and Amazon packing supplies.
            </p>
          </div>
        </section>

        <section className="wrap pb-16 space-y-10">
          <CalculatorWidget />
          <AmazonAffiliateBox
            variant="showcase"
            sectionTitle="Essential Apartment Moving Supplies on Amazon US"
            sectionSubtitle="Avoid 2×–3× moving company markup on boxes, tape, blankets, and mattress bags by ordering heavy-duty supplies before moving day."
            products={getContextualAmazonProducts({
              pillar: "moving-boxes-and-wardrobe-kits",
              slug: "apartment-moving-cost-calculator",
              count: 3,
            })}
            source="calculator-page"
          />
        </section>
      </main>
      <Footer />
      <ClientEffects />
    </>
  );
}
