import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import {
  SITE_URL,
  LEGAL_OWNER,
  LEGAL_LOCATION,
  LEGAL_EMAIL,
  AFFILIATE_DISCLOSURE,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "Affiliate Disclosure | ApartmentMovingCost.com",
  description:
    "FTC and Amazon Associates affiliate disclosure for ApartmentMovingCost.com (tag: apartmentmovingcost-20).",
  alternates: { canonical: `${SITE_URL}/affiliate-disclosure/` },
};

export default function AffiliateDisclosurePage() {
  return (
    <SimplePage
      title="Affiliate Disclosure"
      description="Transparency on how ApartmentMovingCost.com earns commissions from Amazon.com."
      slug="affiliate-disclosure"
    >
      <h2>Amazon Associates Program</h2>
      <p>
        <strong>{AFFILIATE_DISCLOSURE}</strong>
      </p>
      <p>
        ApartmentMovingCost.com, owned and operated by{" "}
        <strong>{LEGAL_OWNER}</strong> ({LEGAL_LOCATION},{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>), participates in the
        Amazon Services LLC Associates Program using US affiliate tracking ID{" "}
        <code>apartmentmovingcost-20</code>.
      </p>
      <h2>How Affiliate Links Work</h2>
      <p>
        When you click a &ldquo;Check Price on Amazon&rdquo; button or product
        card on our moving guides, calculator, or AI chat assistant, you are
        directed to Amazon.com. If you complete a qualifying purchase of moving
        boxes, packing tape, furniture blankets, mattress bags, lifting straps,
        or dollies, Amazon pays a small referral commission at zero additional
        cost to you.
      </p>
      <h2>Pricing &amp; Availability Notice</h2>
      <p>
        Product pricing, bundle counts, and stock availability on Amazon.com
        change frequently. We intentionally never publish fabricated star
        ratings or hardcoded prices—always verify live specs and pack counts
        directly on Amazon.com before ordering.
      </p>
    </SimplePage>
  );
}
