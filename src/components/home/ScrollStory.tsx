"use client";

import { useEffect, useRef } from "react";

const STEPS = [
  {
    n: "01",
    t: "Size Your Bedrooms & Cubic Feet",
    d: "Calculate exact cubic footage (250 to 1,250+ cu ft), box counts, and whether you need a 10-ft, 15-ft, 20-ft, or 26-ft truck.",
  },
  {
    n: "02",
    t: "Account for Walk-Up Stairs & Elevators",
    d: "Factor in 2nd- to 5th-floor stair flights, freight elevator booking windows, long-carry corridors, and building COI certificates.",
  },
  {
    n: "03",
    t: "Compare Movers vs. DIY Rental Truck",
    d: "Audit side-by-side labor, truck mileage, fuel, and materials—or choose a hybrid rental truck with 2-hour loading helpers.",
  },
  {
    n: "04",
    t: "Order Boxes, Blankets & Bags on Amazon",
    d: "Skip 2x–3x mover box markups by ordering 32/48-ECT boxes, heavy-duty tape, 85-lb quilted pads, and 5-mil mattress bags.",
  },
];

export default function ScrollStory() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ctx: { revert: () => void } | null = null;
    let cancelled = false;
    let io: IntersectionObserver | null = null;

    const init = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        const q = gsap.utils.selector(el);
        if (reduce) {
          gsap.set(q(".step"), { opacity: 1 });
          gsap.set(q(".bar"), { scaleX: 1 });
          gsap.set(q(".zone"), { opacity: 1 });
          return;
        }
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "+=1700",
            scrub: 0.7,
            pin: q(".pin")[0],
            anticipatePin: 1,
          },
        });
        tl.to(q(".bar"), { scaleX: 1, duration: 3 }, 0)
          .to(q(".step-0"), { opacity: 1, duration: 0.3 }, 0)
          .to(q(".step-0 .dot"), { backgroundColor: "#0284c7", color: "#fff" }, 0)
          .to(q(".zone-1"), { opacity: 1, duration: 0.5 }, 0.2)
          .to(q(".step-1"), { opacity: 1, duration: 0.3 }, 0.8)
          .to(q(".step-1 .dot"), { backgroundColor: "#10b981", color: "#fff" }, 0.8)
          .to(q(".zone-2"), { opacity: 1, duration: 0.5 }, 1.0)
          .to(q(".step-2"), { opacity: 1, duration: 0.3 }, 1.6)
          .to(q(".step-2 .dot"), { backgroundColor: "#f59e0b", color: "#fff" }, 1.6)
          .to(q(".zone-3"), { opacity: 1, duration: 0.5 }, 1.8)
          .to(q(".step-3"), { opacity: 1, duration: 0.3 }, 2.3)
          .to(q(".step-3 .dot"), { backgroundColor: "#84cc16", color: "#071923" }, 2.3)
          .to(q(".zone-4"), { opacity: 1, duration: 0.5 }, 2.4);
      }, el);
    };

    io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io?.disconnect();
          init();
        }
      },
      { rootMargin: "600px 0px" }
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io?.disconnect();
      ctx?.revert();
    };
  }, []);

  return (
    <section
      id="relocation-blueprint"
      ref={root}
      className="relative bg-gradient-to-b from-white via-occsky to-white"
    >
      <div className="pin flex min-h-[100svh] items-center overflow-hidden py-12 lg:py-16">
        <div className="wrap grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <span className="eyebrow">Apartment Move Blueprint</span>
            <h2 className="section-title mt-3">
              Four steps. <span className="text-occblue">Zero moving-day traps.</span>
            </h2>
            <div className="mt-4 h-1.5 w-full max-w-sm overflow-hidden rounded bg-[var(--line)]">
              <div className="bar h-full origin-left scale-x-0 bg-gradient-to-r from-[#0284c7] via-[#10b981] to-[#84cc16]" />
            </div>
            <ol className="mt-6 space-y-3 sm:mt-8 sm:space-y-4">
              {STEPS.map((s, i) => (
                <li
                  key={s.n}
                  className={`step step-${i} flex gap-4`}
                  style={{ opacity: 0.72 }}
                >
                  <span className="dot grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white font-display font-extrabold text-occink shadow-md">
                    {s.n}
                  </span>
                  <div>
                    <p className="font-display text-lg font-bold sm:text-xl">
                      {s.t}
                    </p>
                    <p className="text-sm text-[var(--muted)] sm:text-base">
                      {s.d}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="relative mx-auto w-full max-w-[440px]">
            <svg
              viewBox="0 0 420 360"
              className="w-full drop-shadow-[0_30px_50px_rgba(7,25,35,0.18)]"
              role="img"
              aria-label="Animated apartment moving blueprint showing cubic volume, stairs and elevator access, movers vs DIY truck, and Amazon packing supplies"
            >
              <rect
                x="10"
                y="10"
                width="400"
                height="340"
                rx="28"
                fill="#071923"
                stroke="#1e3a4c"
                strokeWidth="3"
              />
              <g stroke="rgba(56,189,248,0.12)" strokeWidth="1">
                {[70, 140, 210, 280, 350].map((x) => (
                  <line key={`vx-${x}`} x1={x} y1="24" x2={x} y2="336" />
                ))}
                {[80, 150, 220, 290].map((y) => (
                  <line key={`hy-${y}`} x1="24" y1={y} x2="396" y2={y} />
                ))}
              </g>
              {/* Zone 1 */}
              <g className="zone zone-1" opacity="0.25">
                <rect
                  x="30"
                  y="32"
                  width="210"
                  height="145"
                  rx="14"
                  fill="#0284c7"
                  fillOpacity="0.25"
                  stroke="#38bdf8"
                  strokeWidth="2"
                />
                <text x="48" y="60" fill="#e0f2fe" fontSize="13" fontWeight="700">
                  1. BEDROOMS &amp; VOLUME
                </text>
                <text x="48" y="82" fill="#7dd3fc" fontSize="11">
                  250–980 cu ft · 10ft–26ft truck
                </text>
              </g>
              {/* Zone 2 */}
              <g className="zone zone-2" opacity="0.25">
                <rect
                  x="255"
                  y="32"
                  width="135"
                  height="145"
                  rx="14"
                  fill="#10b981"
                  fillOpacity="0.25"
                  stroke="#34d399"
                  strokeWidth="2"
                />
                <text x="270" y="60" fill="#d1fae5" fontSize="13" fontWeight="700">
                  2. STAIRS &amp; COI
                </text>
                <text x="270" y="82" fill="#6ee7b7" fontSize="11">
                  +$55–$95 / flight
                </text>
              </g>
              {/* Zone 3 */}
              <g className="zone zone-3" opacity="0.25">
                <rect
                  x="30"
                  y="192"
                  width="170"
                  height="136"
                  rx="14"
                  fill="#f59e0b"
                  fillOpacity="0.22"
                  stroke="#fbbf24"
                  strokeWidth="2"
                />
                <text x="46" y="220" fill="#fef3c7" fontSize="13" fontWeight="700">
                  3. MOVERS VS. DIY
                </text>
                <text x="46" y="242" fill="#fcd34d" fontSize="11">
                  Labor + Truck + Gas math
                </text>
              </g>
              {/* Zone 4 */}
              <g className="zone zone-4" opacity="0.25">
                <rect
                  x="215"
                  y="192"
                  width="175"
                  height="136"
                  rx="14"
                  fill="#84cc16"
                  fillOpacity="0.22"
                  stroke="#bef264"
                  strokeWidth="2"
                />
                <text x="230" y="220" fill="#ecfccb" fontSize="13" fontWeight="700">
                  4. AMAZON BOX KIT
                </text>
                <text x="230" y="242" fill="#bef264" fontSize="11">
                  Save 50%+ on boxes &amp; pads
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
