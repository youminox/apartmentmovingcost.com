import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import MoversVsDiyTool from "@/components/MoversVsDiyTool";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import ClientEffects from "@/components/ClientEffects";
import { SITE_URL, OG_DEFAULT } from "@/lib/content";
import { getContextualAmazonProducts } from "@/lib/amazon";

export const metadata: Metadata = {
  title:
    "Movers vs. DIY Rental Truck Calculator | Side-by-Side Quote Audit",
  description:
    "Compare Full-Service Apartment Movers vs. Hybrid Moving Labor vs. DIY Rental Truck side-by-side on labor hours, truck mileage, materials, COI, and USDOT licensing.",
  alternates: {
    canonical: `${SITE_URL}/movers-vs-diy-truck-rental-calculator/`,
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/movers-vs-diy-truck-rental-calculator/`,
    images: [{ url: OG_DEFAULT(), width: 1200, height: 800 }],
  },
};

export default function MoversVsDiyPage() {
  return (
    <>
      <Header />
      <main className="pt-[68px]">
        <section className="bg-gradient-to-b from-occsky via-white to-white py-12">
          <div className="wrap">
            <Breadcrumbs
              items={[
                {
                  name: "Movers vs. DIY Rental Truck Comparator",
                  href: "/movers-vs-diy-truck-rental-calculator/",
                },
              ]}
            />
            <h1 className="mt-4 text-3xl font-extrabold text-occink sm:text-5xl">
              Compare Full-Service Movers vs. DIY Truck Rental
            </h1>
            <p className="mt-3 max-w-2xl text-lg text-[var(--muted)]">
              Enter your moving company quotes alongside a hybrid or DIY rental
              truck budget to audit labor hours, travel &amp; mileage fees,
              packing material markups, and building COI protection.
            </p>
          </div>
        </section>

        <section className="wrap pb-16 space-y-10">
          <MoversVsDiyTool />
          <AmazonAffiliateBox
            variant="showcase"
            sectionTitle="DIY Truck & Full-Service Prep Essentials on Amazon US"
            sectionSubtitle="Equip your move with quilted moving blankets, forearm lifting straps, heavy-duty boxes, and dollies to cut labor hours and prevent damage."
            products={getContextualAmazonProducts({
              pillar: "moving-dollies-straps-and-sliders",
              slug: "movers-vs-diy-truck-rental-calculator",
              count: 3,
            })}
            source="movers-vs-diy-page"
          />
        </section>
      </main>
      <Footer />
      <ClientEffects />
    </>
  );
}
