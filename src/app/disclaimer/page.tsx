import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { SITE_URL, LEGAL_OWNER, LEGAL_LOCATION, LEGAL_EMAIL } from "@/lib/content";

export const metadata: Metadata = {
  title: "Pricing & Relocation Disclaimer | ApartmentMovingCost.com",
  description:
    "Important disclaimer regarding moving estimates, FMCSA tariff rules, and Amazon product recommendations on ApartmentMovingCost.com.",
  alternates: { canonical: `${SITE_URL}/disclaimer/` },
};

export default function DisclaimerPage() {
  return (
    <SimplePage
      title="Pricing & Relocation Disclaimer"
      description="Important notice on how to use our apartment moving cost estimates."
      slug="disclaimer"
    >
      <h2>Not a Binding Moving Quote</h2>
      <p>
        Actual moving company quotes depend on your exact inventory cube sheet,
        seasonal calendar date (end-of-month and summer peak demand), building
        COI insurance requirements, walk-up stair geometry, street parking distance,
        and carrier availability. Always obtain at least three written estimates
        from licensed carriers and verify USDOT/FMCSA registration at{" "}
        <code>protectyourmove.gov</code>.
      </p>
      <h2>Safe Lifting &amp; Truck Operation</h2>
      <p>
        Carrying heavy furniture or appliances on apartment walk-up stairs and
        driving 10-ft to 26-ft box trucks carry inherent physical and clearance
        hazards. Always check overhead garage/bridge clearances (never drive a
        box truck into an apartment underground parking deck or restricted
        parkway) and hire licensed professionals for heavy items.
      </p>
      <h2>Legal Notice</h2>
      <p>
        Operated by <strong>{LEGAL_OWNER}</strong>, domiciled in{" "}
        <strong>{LEGAL_LOCATION}</strong> · Email:{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>
    </SimplePage>
  );
}
