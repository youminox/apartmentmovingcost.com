import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { SITE_URL, LEGAL_OWNER, LEGAL_LOCATION, LEGAL_EMAIL } from "@/lib/content";

export const metadata: Metadata = {
  title: "Terms of Use | ApartmentMovingCost.com",
  description:
    "Terms of Use and legal conditions for ApartmentMovingCost.com, owned and operated by CARLOS LINGAN BORJA.",
  alternates: { canonical: `${SITE_URL}/terms-of-use/` },
};

export default function TermsOfUsePage() {
  return (
    <SimplePage
      title="Terms of Use"
      description="Last updated: November 26, 2026."
      slug="terms-of-use"
    >
      <h2>1. Ownership &amp; Acceptance</h2>
      <p>
        ApartmentMovingCost.com is owned and operated by{" "}
        <strong>{LEGAL_OWNER}</strong>, domiciled in{" "}
        <strong>{LEGAL_LOCATION}</strong> (contact:{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>). By accessing or
        using our calculators, guides, or AI chat estimator, you agree to these
        Terms of Use.
      </p>
      <h2>2. Informational Estimates Only (Not a Moving Carrier or Broker)</h2>
      <p>
        ApartmentMovingCost.com is an independent educational publisher. We are
        not a household goods moving carrier, moving broker, or truck rental
        agency. All dollar figures produced by our calculators, tables, and AI
        chat are statistical US market benchmarks for planning purposes only.
        Always request a written physical or video survey and a signed Binding
        or Not-to-Exceed Estimate from a USDOT/state-licensed carrier before
        booking a move.
      </p>
      <h2>3. Intellectual Property</h2>
      <p>
        All original text, interactive calculators, comparison tools, and visual
        assets on ApartmentMovingCost.com are protected by applicable copyright
        laws. Unauthorized scraping or republication is prohibited.
      </p>
    </SimplePage>
  );
}
