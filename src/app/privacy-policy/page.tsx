import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { SITE_URL, LEGAL_OWNER, LEGAL_LOCATION, LEGAL_EMAIL } from "@/lib/content";

export const metadata: Metadata = {
  title: "Privacy Policy | ApartmentMovingCost.com",
  description:
    "Privacy Policy for ApartmentMovingCost.com covering calculator usage, AI chat session storage, CCPA/CPRA rights, and Peru Law No. 29733 compliance.",
  alternates: { canonical: `${SITE_URL}/privacy-policy/` },
};

export default function PrivacyPolicyPage() {
  return (
    <SimplePage
      title="Privacy Policy"
      description="Last updated: November 26, 2026."
      slug="privacy-policy"
    >
      <h2>1. Data Controller</h2>
      <p>
        This website (<strong>ApartmentMovingCost.com</strong>) is owned and
        operated by <strong>{LEGAL_OWNER}</strong>, domiciled in{" "}
        <strong>{LEGAL_LOCATION}</strong>, contact email{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>
      <h2>2. Information Collected</h2>
      <ul>
        <li>
          <strong>Calculator &amp; Comparison Tool Inputs:</strong> Moving cost
          calculations run locally in your browser; your apartment size, city,
          and stair inputs inside the calculator are never sold to moving
          brokers or lead-generation call centers.
        </li>
        <li>
          <strong>AI Moving Estimator Chat:</strong> When you send a message in
          our AI chat assistant, an anonymous browser visitor ID, the current
          page URL, and your chat message are processed via Supabase and OpenAI
          to generate your moving cost estimate. Please do not enter sensitive
          personal, financial, or exact street address data in the chat.
        </li>
        <li>
          <strong>Advertising &amp; Affiliate Links:</strong> Google AdSense and
          Amazon Associates (<code>apartmentmovingcost-20</code>) may place
          cookies or read standard referral headers when you view advertisements
          or click outbound links to Amazon.com.
        </li>
      </ul>
      <h2>3. US State Privacy Rights (CCPA/CPRA) &amp; Peru Law No. 29733</h2>
      <p>
        We do not sell personal information. California residents (under the
        CCPA/CPRA) and individuals covered under Peru&apos;s Personal Data
        Protection Law (Law No. 29733) may request access, correction, or
        deletion of any chat session logs associated with their visitor ID by
        emailing <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>
    </SimplePage>
  );
}
