import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { SITE_URL, LEGAL_OWNER, LEGAL_LOCATION, LEGAL_EMAIL } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact Us | ApartmentMovingCost.com",
  description:
    "Contact CARLOS LINGAN BORJA (Lima, Peru · info@charlielingan.com), publisher of ApartmentMovingCost.com.",
  alternates: { canonical: `${SITE_URL}/contact/` },
};

export default function ContactPage() {
  return (
    <SimplePage
      title="Contact Us"
      description="Direct contact details for editorial inquiries, rate feedback, and legal notices."
      slug="contact"
    >
      <h2>Publisher &amp; Legal Contact</h2>
      <ul>
        <li>
          <strong>Owner &amp; Operator:</strong> {LEGAL_OWNER}
        </li>
        <li>
          <strong>Domicile:</strong> {LEGAL_LOCATION}
        </li>
        <li>
          <strong>Email:</strong>{" "}
          <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>
        </li>
      </ul>
      <h2>Editorial Feedback &amp; City Rate Updates</h2>
      <p>
        If you are a licensed US household goods carrier, property manager, or
        renter who would like to report updated municipal parking permit fees,
        high-rise COI rules, or local hourly crew rates in one of our 150
        indexed US cities, please email{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a> with your city and
        documentation.
      </p>
    </SimplePage>
  );
}
