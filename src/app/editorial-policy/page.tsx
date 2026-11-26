import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { SITE_URL, LEGAL_OWNER, LEGAL_LOCATION, LEGAL_EMAIL } from "@/lib/content";

export const metadata: Metadata = {
  title: "Editorial Policy & Pricing Methodology | ApartmentMovingCost.com",
  description:
    "How ApartmentMovingCost.com researches US apartment moving rates, stair surcharges, DIY truck rental costs, and packing supply specs.",
  alternates: { canonical: `${SITE_URL}/editorial-policy/` },
};

export default function EditorialPolicyPage() {
  return (
    <SimplePage
      title="Editorial Policy & Methodology"
      description="How we model US apartment moving rates, DIY truck rentals, and packing supply recommendations."
      slug="editorial-policy"
    >
      <h2>1. Unified US Moving Cost Model</h2>
      <p>
        Every guide on ApartmentMovingCost.com draws from a single transparent
        dataset (<code>pricing.json</code> and <code>cities.json</code>) that
        models hourly crew rates ($120–$315/hr for 2 to 4 movers), travel time,
        walk-up stair flights, freight elevator staging, cubic footage (250 to
        1,280 cu ft), and DIY rental truck base rates plus mileage and 10-MPG
        fuel costs across 150 US metro markets.
      </p>
      <h2>2. Product Selection Standards</h2>
      <p>
        When recommending moving boxes, packing tape, quilted moving blankets,
        mattress bags, and dollies sold on Amazon US, we evaluate objective
        physical specifications: Edge Crush Test (32 ECT vs. 48 ECT double-wall),
        tape thickness in mils (2.7 to 3.4 mil), blanket weight per dozen (65 lb
        to 90 lb/dz), polyethylene bag thickness (4 mil to 6 mil / 180 GSM tarp),
        and dolly weight capacity.
      </p>
      <h2>3. Editorial Responsibility</h2>
      <p>
        Published and reviewed under the direction of{" "}
        <strong>{LEGAL_OWNER}</strong> ({LEGAL_LOCATION} ·{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>).
      </p>
    </SimplePage>
  );
}
