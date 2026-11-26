import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { SITE_URL, LEGAL_OWNER, LEGAL_LOCATION, LEGAL_EMAIL } from "@/lib/content";

export const metadata: Metadata = {
  title: "About ApartmentMovingCost.com | Publisher & Methodology",
  description:
    "Learn who operates ApartmentMovingCost.com, how our US apartment moving cost benchmarks are modeled, and our editorial standards.",
  alternates: { canonical: `${SITE_URL}/about/` },
};

export default function AboutPage() {
  return (
    <SimplePage
      title="About ApartmentMovingCost.com"
      description="Transparent US apartment moving cost benchmarks, Movers vs. DIY truck comparisons, and packing supply calculators for American renters."
      slug="about"
    >
      <h2>Our Mission</h2>
      <p>
        ApartmentMovingCost.com helps renters across the United States estimate
        realistic apartment relocation budgets before booking a moving company
        or reserving a rental truck. Every price table on this site connects to
        a unified pricing model covering bedroom counts, cubic footage, move
        distance, furniture volume, walk-up stairs vs. freight elevators, and
        150 local US metro labor multipliers.
      </p>
      <h2>Owner &amp; Operator</h2>
      <p>
        This website is owned and operated by <strong>{LEGAL_OWNER}</strong>,
        domiciled in <strong>{LEGAL_LOCATION}</strong>. For editorial inquiries,
        pricing benchmark updates, or questions, contact us directly at{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>
      <h2>How We Sustain This Resource</h2>
      <p>
        All calculators, Movers vs. DIY comparison tools, and 150-city moving
        cost guides are 100% free for renters. We fund ongoing maintenance
        through display advertising and the Amazon Services LLC Associates
        Program (US tracking ID <code>apartmentmovingcost-20</code>),
        recommending corrugated moving boxes, packing tape, quilted furniture
        blankets, mattress bags, lifting straps, and dollies on Amazon.com.
      </p>
    </SimplePage>
  );
}
