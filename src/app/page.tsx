import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ClientEffects from "@/components/ClientEffects";
import SplitHeading from "@/components/SplitHeading";
import ReadingProgress from "@/components/ReadingProgress";
import CalculatorWidget from "@/components/CalculatorWidget";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import OpenChatButton from "@/components/OpenChatButton";
import { JsonLd } from "@/components/Breadcrumbs";
import Hero from "@/components/home/Hero";
import ScrollStory from "@/components/home/ScrollStory";
import TaskOrbit, { type TaskOrbitItem } from "@/components/home/TaskOrbit";
import CostCounters, { type CostStat } from "@/components/home/CostCounters";
import DayNightSlider from "@/components/home/DayNightSlider";
import FacilityCarousel, {
  type FacilitySlide,
} from "@/components/home/FacilityCarousel";
import CityExplorer from "@/components/home/CityExplorer";
import { getContextualAmazonProducts } from "@/lib/amazon";
import {
  SITE_URL,
  ambient,
  getCategories,
  getCities,
  safeHref,
} from "@/lib/content";

const MARQUEE_TOP = [
  "New York, NY · 1.38x",
  "San Francisco, CA · 1.37x",
  "Boston, MA · 1.32x",
  "Chicago, IL · 1.22x",
  "Seattle, WA · 1.26x",
  "Austin, TX · 1.03x",
  "Dallas, TX · 0.99x",
  "Miami, FL · 1.09x",
  "Denver, CO · 1.12x",
  "Atlanta, GA · 1.01x",
];

const MARQUEE_BOTTOM = [
  "Studio to 3-Bedroom Calculators",
  "Walk-Up Stairs vs. Freight Elevator",
  "Full-Service Movers vs. DIY Rental Truck",
  "Corrugated Moving Box Bundles",
  "Heavy-Duty 85-Lb Moving Blankets",
  "5-Mil Queen & King Mattress Bags",
  "Forearm Lifting Straps & Folding Dollies",
  "150 US Metro Rate Guides",
];

const PRICE_DRIVERS = [
  {
    icon: "🛏️",
    t: "Apartment Size & Cubic Feet",
    d: "A studio (~250 cu ft, 2,000 lbs) fits a 10-ft truck with 2 movers for 3–4 hours, while a 2-bedroom (~680 cu ft, 5,400 lbs) requires 3 movers for 5–7.5 hours and a 15–20 ft box truck.",
  },
  {
    icon: "🪜",
    t: "Walk-Up Stairs vs. Elevator",
    d: "Each flight of walk-up stairs adds $55–$95 (or 30–45 minutes of crew carrying time). High-rise buildings require reserved freight elevator windows and a $1M–$5M COI certificate.",
  },
  {
    icon: "🛣️",
    t: "Move Distance & Mileage",
    d: "Local moves under 50 miles bill hourly plus a 1-hour travel fee. Regional and cross-country moves switch to cubic-foot/weight tariffs ($0.42–$0.98/lb) or one-way DIY truck rates.",
  },
  {
    icon: "🛋️",
    t: "Furniture Load & Disassembly",
    d: "Unbolting platform beds, L-shaped sectionals, standing desks, and Pelotons adds 45–90 minutes of labor—or you can pre-disassemble and bag hardware yourself to save $120+.",
  },
  {
    icon: "🏙️",
    t: "City Labor & Parking Permits",
    d: "Mover wages, California Double Drive Time (DDT), and street meter permits push NYC/SF/Boston 32%–38% above the US baseline, while Southern and Midwest metros run 0.85x–0.98x.",
  },
  {
    icon: "📦",
    t: "Boxes, Blankets & Mattress Bags",
    d: "Moving companies mark up wardrobe boxes ($18–$22 each), tape ($10/roll), and mattress bags ($25+). Ordering your complete packing kit on Amazon US cuts material costs by 50%–65%.",
  },
];

const ORBIT_TASKS: TaskOrbitItem[] = [
  {
    k: "crew-labor",
    name: "Hourly Moving Crew",
    icon: "👷",
    role: "$125–$175 / hr (2 movers)",
    d: "Covers loading, furniture blanket wrapping, bed disassembly, truck stacking, and room-by-room placement at your new apartment.",
    href: safeHref("/apartment-moving-cost-guides/hourly-moving-labor-rates-per-mover/"),
  },
  {
    k: "diy-truck",
    name: "DIY Rental Truck",
    icon: "🚚",
    role: "$20–$70 base + $0.99–$1.59/mi",
    d: "Renting a 10-ft to 26-ft box truck yourself: compare daily base rates, per-mile charges, 8–10 MPG fuel burn, and collision damage waivers.",
    href: safeHref("/movers-vs-diy-truck-rental-costs/hiring-movers-vs-renting-a-truck-complete-breakdown/"),
  },
  {
    k: "stairs",
    name: "Walk-Up Stair Flights",
    icon: "🪜",
    role: "+$55–$95 / flight (or +0.75 hr)",
    d: "2nd- to 5th-floor walk-up stairs increase carrying fatigue and crew hours; 2-person forearm lifting straps and stair-climbing dollies cut effort in half.",
    href: safeHref("/walk-up-stairs-and-elevator-moving-costs/3rd-floor-walk-up-2-flights-moving-cost/"),
  },
  {
    k: "elevator-coi",
    name: "Elevator & Building COI",
    icon: "🏢",
    role: "$1M–$5M COI + dock window",
    d: "High-rise landlords require a Certificate of Insurance naming the property manager plus a reserved 2- to 3-hour freight elevator slot.",
    href: safeHref("/moving-quotes-insurance-and-hidden-fees/apartment-building-coi-certificate-of-insurance-guide/"),
  },
  {
    k: "boxes",
    name: "Moving & Wardrobe Boxes",
    icon: "📦",
    role: "20–75 boxes ($65–$235 on Amazon)",
    d: "32-ECT single-wall and 48-ECT double-wall corrugated cartons plus hanging wardrobe boxes with 24-inch metal closet bars.",
    href: safeHref("/moving-boxes-and-wardrobe-kits/best-apartment-moving-box-kits-on-amazon/"),
  },
  {
    k: "tape-bubble",
    name: "Packing Tape & Cushioning",
    icon: "🏷️",
    role: "3–10 rolls + 25 lb newsprint",
    d: "3.0-mil hot-melt and acrylic box-sealing tape, pistol-grip 2-inch tape guns, perforated bubble wrap, and slip-in foam dish pouches.",
    href: safeHref("/packing-tape-bubble-wrap-and-paper/best-heavy-duty-packing-tape-for-moving-boxes/"),
  },
  {
    k: "blankets",
    name: "Moving Blankets & Wrap",
    icon: "🛡️",
    role: "6–24 pads (80\"x72\" quilted)",
    d: "85-lb/dozen double-stitched quilted furniture pads paired with 80-gauge industrial stretch film to prevent dresser scratches and drywall dings.",
    href: safeHref("/moving-blankets-and-mattress-bags/best-heavy-duty-quilted-moving-blankets-on-amazon/"),
  },
  {
    k: "mattress",
    name: "Mattress Bags & Dollies",
    icon: "🛏️",
    role: "5-mil poly or 8-handle tarp bag",
    d: "Tear-proof 5-mil polyethylene sleeves and reusable zippered tarp mattress carriers with 8 stair handles for Queen and King beds.",
    href: safeHref("/moving-blankets-and-mattress-bags/best-queen-and-king-mattress-moving-bags-on-amazon/"),
  },
];

const COST_STATS: CostStat[] = [
  { v: 780, prefix: "$", suffix: " avg", dec: 0, l: "1-Bedroom Local Movers", note: "2 movers · 4–6 hrs + travel", pct: 68 },
  { v: 295, prefix: "$", suffix: " DIY", dec: 0, l: "1-Bedroom DIY Truck + Kit", note: "15-ft truck + miles + Amazon boxes", pct: 42 },
  { v: 145, prefix: "$", suffix: "/hr", dec: 0, l: "Median 2-Mover Hourly Rate", note: "US range $120–$175/hr", pct: 64 },
  { v: 75, prefix: "$", suffix: "/flt", dec: 0, l: "Walk-Up Stair Flight Fee", note: "Typical $55–$95 per flight", pct: 55 },
  { v: 58, prefix: "", suffix: "% saved", dec: 0, l: "Amazon Box & Pad Savings", note: "Vs. mover packing supply invoice", pct: 85 },
  { v: 150, prefix: "", suffix: " cities", dec: 0, l: "US Metro Rate Indexes", note: "0.85x to 1.38x local wage index", pct: 100 },
];

const HOME_FAQ = [
  {
    q: "How much does it cost to move a 1-bedroom apartment in the US?",
    a: "For a local move under 15 miles, hiring a 2-person full-service moving crew for a 1-bedroom apartment (600–850 sq ft) costs $550 to $1,050 (4–6 hours at $125–$175/hr plus a 1-hour travel fee). Renting a 12–15 ft truck and buying your own boxes, tape, blankets, and mattress bag on Amazon costs $210 to $420—saving you $340 to $630.",
  },
  {
    q: "How much more does a 3rd-floor or 4th-floor walk-up apartment move cost?",
    a: "Walk-up stairs add either $55 to $95 per flight above the ground floor or 30 to 45 extra minutes of hourly crew labor per flight. A 3rd-floor walk-up (2 flights) typically adds $110–$190 to a 1-bedroom move, while a 4th- or 5th-floor walk-up often requires adding a 3rd relay mover and adds $185–$340.",
  },
  {
    q: "Is it cheaper to hire a moving company or rent a truck and move yourself?",
    a: "Renting a truck and doing a DIY move saves 50% to 62% on local apartment moves because labor accounts for 65%–75% of a moving company's bill. If you want to avoid heavy stair lifting without paying full-service prices, a hybrid move (renting a 15-ft truck + hiring 2 hours of loading/unloading helpers + an Amazon box kit) saves 35%–45%.",
  },
  {
    q: "How many moving boxes, tape rolls, moving blankets, and mattress bags do I need?",
    a: "A Studio needs 18–24 boxes, 3 tape rolls, 6 moving blankets, and 1 mattress bag. A 1-Bedroom needs 30–37 boxes (including 2 wardrobe boxes), 5 tape rolls, 12 quilted blankets, and 1 Queen mattress bag. A 2-Bedroom needs 48–55 boxes (3 wardrobe boxes), 7 tape rolls, 18 blankets, and 2 mattress bags.",
  },
];

export default function HomePage() {
  const cats = getCategories();
  const cities = getCities();
  const featuredProducts = getContextualAmazonProducts({
    pillar: "moving-boxes-and-wardrobe-kits",
    slug: "home-showcase-boxes-tape-blankets-mattress",
    count: 6,
  });

  const slides: FacilitySlide[] = [
    {
      img: ambient("home-studio-apartment"),
      t: "Studio Apartment",
      rate: "$380–$720 Movers · $150–$310 DIY",
      d: "350–550 sq ft (~250 cu ft) · 2 movers for 3–4 hrs or a 10-ft truck + 22 boxes.",
      href: safeHref("/moving-cost-by-apartment-size/studio-apartment-moving-cost/"),
      alt: "Modern US studio apartment packed with neat corrugated moving boxes and taped cartons",
    },
    {
      img: ambient("home-1br-apartment"),
      t: "1-Bedroom Apartment",
      rate: "$550–$1,050 Movers · $210–$420 DIY",
      d: "600–850 sq ft (~420 cu ft) · 2 movers for 4–6 hrs or a 15-ft truck + 35 boxes.",
      href: safeHref("/moving-cost-by-apartment-size/one-bedroom-apartment-moving-cost/"),
      alt: "Sunlit US 1-bedroom apartment living room with quilted moving blankets and boxes ready for moving day",
    },
    {
      img: ambient("home-2br-apartment"),
      t: "2-Bedroom Apartment",
      rate: "$950–$1,780 Movers · $310–$590 DIY",
      d: "900–1,250 sq ft (~680 cu ft) · 3 movers for 5–7.5 hrs or a 20-ft truck + 52 boxes.",
      href: safeHref("/moving-cost-by-apartment-size/two-bedroom-one-bath-apartment-moving-cost/"),
      alt: "Spacious US 2-bedroom apartment hallway with stacked wardrobe boxes and furniture dolly",
    },
    {
      img: ambient("home-walkup-stairs"),
      t: "3rd–4th Floor Walk-Up",
      rate: "+$110–$320 Stair Flight Surcharge",
      d: "Brownstone & pre-war walk-ups · Forearm lifting straps, 8-handle mattress bags & 3-mover relay.",
      href: safeHref("/walk-up-stairs-and-elevator-moving-costs/3rd-floor-walk-up-2-flights-moving-cost/"),
      alt: "US urban brownstone apartment walk-up staircase with padded moving blankets and strapped boxes",
    },
  ];

  return (
    <>
      <ReadingProgress />
      <Header />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: HOME_FAQ.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />

      <main>
        <Hero />

        {/* Dual Marquee */}
        <section className="border-y border-[var(--line)] bg-occsky py-5 overflow-hidden">
          <div className="marquee">
            <div className="marquee-track text-sm font-bold text-occslate">
              {[...MARQUEE_TOP, ...MARQUEE_TOP].map((m, idx) => (
                <span key={idx} className="whitespace-nowrap">
                  ✦ {m}
                </span>
              ))}
            </div>
          </div>
          <div className="marquee reverse mt-2.5">
            <div className="marquee-track text-xs font-semibold uppercase tracking-wider text-occbluedeep">
              {[...MARQUEE_BOTTOM, ...MARQUEE_BOTTOM].map((m, idx) => (
                <span key={idx} className="whitespace-nowrap">
                  • {m}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Full Interactive Calculator */}
        <section className="wrap py-20">
          <div className="max-w-3xl">
            <span className="eyebrow">Primary Estimation Tool</span>
            <SplitHeading
              text="Apartment Moving Cost"
              accent="Calculator"
              className="section-title mt-3"
            />
            <p className="mt-3 text-lg text-[var(--muted)]">
              Select your apartment size, US city, distance, furniture load, and
              walk-up stairs or elevator access to compare{" "}
              <strong>Full-Service Moving Companies</strong> vs.{" "}
              <strong>DIY Rental Truck</strong> costs—broken down into labor,
              transportation, and packing materials.
            </p>
          </div>
          <div className="mt-8">
            <CalculatorWidget />
          </div>
        </section>

        {/* What Drives the Price — Spotlight Cards */}
        <section className="bg-occsky/60 py-20">
          <div className="wrap">
            <div className="max-w-3xl">
              <span className="eyebrow">How Moving Bills Are Built</span>
              <SplitHeading
                text="Six factors driving every"
                accent="apartment move quote"
                className="section-title mt-3"
              />
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {PRICE_DRIVERS.map((item, idx) => (
                <div
                  key={item.t}
                  className="card spot p-6"
                  data-reveal
                  data-reveal-delay={String(idx % 3)}
                >
                  <span className="text-3xl" aria-hidden>
                    {item.icon}
                  </span>
                  <h3 className="mt-3 font-display text-xl font-extrabold text-occink">
                    {item.t}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                    {item.d}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* GSAP ScrollStory */}
        <ScrollStory />

        {/* Task Orbit */}
        <section className="wrap py-20">
          <TaskOrbit items={ORBIT_TASKS} />
        </section>

        {/* Dark Animated Cost Counters */}
        <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#04283d] via-[#071923] to-[#0d2838] py-20 text-white">
          <div className="wrap">
            <div className="max-w-2xl">
              <span className="chip text-[#bef264]">
                2026–2027 National US Data
              </span>
              <h2 className="section-title mt-4 text-white">
                Real apartment moving math,{" "}
                <span className="text-[#bef264]">not bait-and-switch quotes.</span>
              </h2>
              <p className="mt-3 text-white/75">
                Every guide on {SITE_URL.replace("https://", "")} shares one
                verified US relocation pricing engine so your calculator numbers,
                city benchmarks, and DIY truck comparisons always match.
              </p>
            </div>
            <div className="mt-10">
              <CostCounters data={COST_STATS} />
            </div>
          </div>
        </section>

        {/* Movers vs DIY Slider */}
        <section className="wrap py-20">
          <div className="max-w-3xl mb-8">
            <span className="eyebrow">Relocation Strategy</span>
            <SplitHeading
              text="Full-Service Movers vs."
              accent="DIY Rental Truck + Amazon Kit"
              className="section-title mt-3"
            />
            <p className="mt-3 text-[var(--muted)]">
              Drag the slider to compare hiring a licensed moving crew (with
              building COI, furniture padding, and stair labor included) against
              renting a 15-ft box truck and packing with an Amazon box &amp;
              blanket bundle.
            </p>
          </div>
          <DayNightSlider />
        </section>

        {/* Apartment Type Carousel */}
        <section className="bg-occsky/60 py-20">
          <div className="wrap">
            <div className="max-w-2xl mb-10">
              <span className="eyebrow">By Apartment Size &amp; Access</span>
              <SplitHeading
                text="Moving costs by"
                accent="unit layout"
                className="section-title mt-3"
              />
            </div>
            <FacilityCarousel items={slides} />
          </div>
        </section>

        {/* 13-Silo Bento Grid */}
        <section className="wrap py-20">
          <div className="max-w-3xl">
            <span className="eyebrow">Complete Knowledge Base</span>
            <SplitHeading
              text="1,213 guides across"
              accent="13 specialized silos"
              className="section-title mt-3"
            />
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cats.map((c, idx) => (
              <Link
                key={c.slug}
                href={`/${c.slug}/`}
                className="card spot flex flex-col justify-between p-6"
                data-reveal
                data-reveal-delay={String(idx % 3)}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-occbluedeep">
                      {c.eyebrow}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        c.isTransactional
                          ? "bg-amber-100 text-amber-900"
                          : "bg-occsky text-occink"
                      }`}
                    >
                      {c.targetCount} guides
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-extrabold text-occink">
                    {c.name}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--muted)]">
                    {c.description}
                  </p>
                </div>
                <span className="mt-4 text-xs font-bold text-occblue">
                  Explore {c.shortName} →
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 150 City Explorer */}
        <section className="bg-occsky/60 py-20">
          <div className="wrap">
            <div className="max-w-3xl mb-8">
              <span className="eyebrow">Localized Metro Rates</span>
              <SplitHeading
                text="Apartment moving costs across"
                accent="150 US cities"
                className="section-title mt-3"
              />
            </div>
            <CityExplorer cities={cities} />
          </div>
        </section>

        {/* Movers vs DIY Comparator Callout + Featured Amazon Moving Supplies */}
        <section className="wrap py-20 space-y-12">
          <div className="rounded-3xl bg-gradient-to-r from-[#071923] via-[#0d2838] to-[#0369a1] p-8 sm:p-10 text-white grid gap-6 lg:grid-cols-[1.2fr_auto] lg:items-center">
            <div>
              <span className="chip text-[#bef264]">
                Free Quote &amp; DIY Comparison Matrix
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold">
                Debating between 2 mover quotes, a hybrid move, or a DIY truck?
              </h2>
              <p className="mt-2 text-white/80 max-w-2xl">
                Compare all three side-by-side on hourly labor, truck &amp; fuel
                fees, packing materials, USDOT licensing, building COI
                compliance, and binding estimate protection.
              </p>
            </div>
            <Link
              href="/movers-vs-diy-truck-rental-calculator/"
              className="btn btn-lime shine text-base shrink-0"
              data-magnetic
            >
              Open Movers vs. DIY Tool →
            </Link>
          </div>

          <AmazonAffiliateBox
            variant="showcase"
            sectionTitle="Top Apartment Moving Boxes, Packing Tape, Blankets & Mattress Bags on Amazon US"
            sectionSubtitle="Vetted 32/48-ECT corrugated moving box kits, heavy-duty tape guns, 85-lb quilted furniture pads, and 5-mil/tarp mattress bags."
            products={featuredProducts}
            source="home-showcase"
          />
        </section>

        {/* FAQ + AI Chat CTA */}
        <section className="wrap pb-10">
          <div className="max-w-3xl">
            <span className="eyebrow">Quick Answers</span>
            <h2 className="section-title mt-3">Frequently Asked Questions</h2>
          </div>
          <div className="mt-6 grid gap-3 lg:grid-cols-2">
            {HOME_FAQ.map((f) => (
              <details key={f.q} className="card p-5">
                <summary className="cursor-pointer font-display text-lg font-bold text-occink">
                  {f.q}
                </summary>
                <p className="mt-2.5 text-sm text-[var(--muted)] leading-relaxed">
                  {f.a}
                </p>
              </details>
            ))}
          </div>

          <div className="mt-10 rounded-3xl border border-[var(--line)] bg-occsky p-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-display text-2xl font-extrabold text-occink">
                Moving out of a walk-up or comparing a tricky mover estimate?
              </p>
              <p className="text-sm text-[var(--muted)]">
                Ask our English AI Moving Estimator for instant Movers vs. DIY
                truck math, stair surcharges, and exact Amazon box counts.
              </p>
            </div>
            <OpenChatButton className="btn btn-buy shine shrink-0">
              Chat With AI Moving Estimator →
            </OpenChatButton>
          </div>
        </section>
      </main>

      <Footer />
      <ClientEffects />
    </>
  );
}
