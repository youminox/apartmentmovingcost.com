import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { SITE_URL, LEGAL_OWNER, LEGAL_LOCATION, LEGAL_EMAIL } from "@/lib/content";

export const metadata: Metadata = {
  title: "Cookie Policy | ApartmentMovingCost.com",
  description:
    "Cookie and local storage policy for ApartmentMovingCost.com.",
  alternates: { canonical: `${SITE_URL}/cookie-policy/` },
};

export default function CookiePolicyPage() {
  return (
    <SimplePage
      title="Cookie Policy"
      description="How ApartmentMovingCost.com uses browser local storage and third-party cookies."
      slug="cookie-policy"
    >
      <h2>1. Essential Local Storage</h2>
      <p>
        Our AI Moving Estimator widget stores an anonymous random identifier (
        <code>amc_visitor_id</code> and <code>amc_chat_session_id</code>) in
        your browser&apos;s <code>localStorage</code> so your conversation
        history persists while you browse between guides.
      </p>
      <h2>2. Advertising &amp; Affiliate Attribution Cookies</h2>
      <ul>
        <li>
          <strong>Amazon Associates (<code>apartmentmovingcost-20</code>):</strong>{" "}
          When you click an outbound link to Amazon.com, Amazon places a
          standard 24-hour attribution cookie to credit qualifying purchases.
        </li>
        <li>
          <strong>Google AdSense:</strong> Google may use cookies to serve ads
          based on your prior visits to this or other websites. You can opt out
          of personalized advertising at Google Ads Settings.
        </li>
      </ul>
      <h2>3. Contact</h2>
      <p>
        Questions regarding cookies may be directed to{" "}
        <strong>{LEGAL_OWNER}</strong> ({LEGAL_LOCATION}) at{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>
    </SimplePage>
  );
}
