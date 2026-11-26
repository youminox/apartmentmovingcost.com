"use client";

import { useState } from "react";
import { getContextualAmazonProducts } from "@/lib/amazon";
import AmazonAffiliateBox from "./AmazonAffiliateBox";

interface MoverQuoteRow {
  optionName: string;
  mode: "movers" | "hybrid" | "diy";
  hourlyOrBasePrice: number;
  estimatedHours: number;
  travelOrTruckMilesFee: number;
  materialsCost: number;
  hasUsdotAndStateLicense: boolean;
  providesBuildingCoi: boolean;
  bindingNotToExceed: boolean;
  includesStairsAndElevator: boolean;
  fullValueOrTruckWaiver: boolean;
}

const DEFAULT_QUOTES: MoverQuoteRow[] = [
  {
    optionName: "Option A: Full-Service Local Movers",
    mode: "movers",
    hourlyOrBasePrice: 155,
    estimatedHours: 5,
    travelOrTruckMilesFee: 155,
    materialsCost: 185,
    hasUsdotAndStateLicense: true,
    providesBuildingCoi: true,
    bindingNotToExceed: true,
    includesStairsAndElevator: true,
    fullValueOrTruckWaiver: true,
  },
  {
    optionName: "Option B: Hybrid (15-Ft Truck + 2-Hr Helpers)",
    mode: "hybrid",
    hourlyOrBasePrice: 95,
    estimatedHours: 2,
    travelOrTruckMilesFee: 135,
    materialsCost: 115,
    hasUsdotAndStateLicense: true,
    providesBuildingCoi: false,
    bindingNotToExceed: true,
    includesStairsAndElevator: true,
    fullValueOrTruckWaiver: true,
  },
  {
    optionName: "Option C: Pure DIY Rental Truck + Amazon Kit",
    mode: "diy",
    hourlyOrBasePrice: 0,
    estimatedHours: 0,
    travelOrTruckMilesFee: 125,
    materialsCost: 110,
    hasUsdotAndStateLicense: true,
    providesBuildingCoi: false,
    bindingNotToExceed: true,
    includesStairsAndElevator: true,
    fullValueOrTruckWaiver: true,
  },
];

function scoreOption(q: MoverQuoteRow) {
  const labor = q.hourlyOrBasePrice * q.estimatedHours;
  const transport = q.travelOrTruckMilesFee;
  const materials = q.materialsCost;
  const total = labor + transport + materials;

  let protectionScore = 0;
  if (q.hasUsdotAndStateLicense) protectionScore += 25;
  if (q.providesBuildingCoi) protectionScore += 20;
  if (q.bindingNotToExceed) protectionScore += 20;
  if (q.includesStairsAndElevator) protectionScore += 20;
  if (q.fullValueOrTruckWaiver) protectionScore += 15;

  const flags: string[] = [];
  if (!q.hasUsdotAndStateLicense && q.mode === "movers")
    flags.push("Unlicensed mover / rogue broker risk");
  if (!q.providesBuildingCoi)
    flags.push("No $1M–$2M COI for elevator high-rises");
  if (!q.bindingNotToExceed && q.mode === "movers")
    flags.push("Open-ended non-binding estimate");
  if (!q.includesStairsAndElevator)
    flags.push("Stair flight or long-carry fee excluded");
  if (!q.fullValueOrTruckWaiver)
    flags.push("Only $0.60/lb coverage or no truck waiver");

  return { labor, transport, materials, total, protectionScore, flags };
}

export default function MoversVsDiyTool() {
  const [quotes, setQuotes] = useState<MoverQuoteRow[]>(DEFAULT_QUOTES);
  const products = getContextualAmazonProducts({
    pillar: "movers-vs-diy-truck-rental-costs",
    slug: "movers-vs-diy-truck-rental-calculator",
    count: 3,
  });

  const updateRow = <K extends keyof MoverQuoteRow>(
    idx: number,
    key: K,
    val: MoverQuoteRow[K]
  ) => {
    setQuotes((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [key]: val } : row))
    );
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-5 lg:grid-cols-3">
        {quotes.map((q, idx) => {
          const st = scoreOption(q);
          return (
            <div
              key={idx}
              className="card flex flex-col justify-between p-5 sm:p-6"
            >
              <div className="space-y-4">
                <input
                  type="text"
                  value={q.optionName}
                  onChange={(e) => updateRow(idx, "optionName", e.target.value)}
                  aria-label={`Option ${idx + 1} name`}
                  className="w-full rounded-xl border border-[var(--line)] bg-occsky px-3 py-1.5 font-display text-base font-extrabold text-occink"
                />

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <label className="block">
                    <span className="font-bold text-slate-600">
                      Crew Rate ($/Hr)
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={1000}
                      value={q.hourlyOrBasePrice}
                      onChange={(e) =>
                        updateRow(
                          idx,
                          "hourlyOrBasePrice",
                          Number(e.target.value) || 0
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-[var(--line)] px-2.5 py-1.5 font-bold"
                    />
                  </label>
                  <label className="block">
                    <span className="font-bold text-slate-600">
                      Labor Hours
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      step={0.5}
                      value={q.estimatedHours}
                      onChange={(e) =>
                        updateRow(
                          idx,
                          "estimatedHours",
                          Number(e.target.value) || 0
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-[var(--line)] px-2.5 py-1.5 font-bold"
                    />
                  </label>
                  <label className="block">
                    <span className="font-bold text-slate-600">
                      Truck / Travel ($)
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={10000}
                      value={q.travelOrTruckMilesFee}
                      onChange={(e) =>
                        updateRow(
                          idx,
                          "travelOrTruckMilesFee",
                          Number(e.target.value) || 0
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-[var(--line)] px-2.5 py-1.5 font-bold"
                    />
                  </label>
                  <label className="block">
                    <span className="font-bold text-slate-600">
                      Materials ($)
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={5000}
                      value={q.materialsCost}
                      onChange={(e) =>
                        updateRow(
                          idx,
                          "materialsCost",
                          Number(e.target.value) || 0
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-[var(--line)] px-2.5 py-1.5 font-bold"
                    />
                  </label>
                </div>

                <div className="space-y-2 border-t border-[var(--line)] pt-3 text-xs">
                  {[
                    [
                      "hasUsdotAndStateLicense",
                      "USDOT / State HHG License verified",
                    ],
                    [
                      "providesBuildingCoi",
                      "$1M–$2M Building COI certificate included",
                    ],
                    [
                      "bindingNotToExceed",
                      "Written Binding / Not-to-Exceed quote",
                    ],
                    [
                      "includesStairsAndElevator",
                      "Stairs, elevator & long-carry included",
                    ],
                    [
                      "fullValueOrTruckWaiver",
                      "Full Value Protection / Truck Damage Waiver",
                    ],
                  ].map(([key, label]) => (
                    <label
                      key={key}
                      className="flex cursor-pointer items-center gap-2 text-slate-700"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(q[key as keyof MoverQuoteRow])}
                        onChange={(e) =>
                          updateRow(
                            idx,
                            key as keyof MoverQuoteRow,
                            e.target.checked as never
                          )
                        }
                        className="h-4 w-4 accent-sky-600"
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="mt-5 rounded-2xl bg-[#071923] p-4 text-white">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-white/70">All-In Total</span>
                  <span className="font-display text-xl font-extrabold text-[#bef264]">
                    ${Math.round(st.total).toLocaleString()}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1 border-y border-white/10 py-2 text-[11px]">
                  <div>
                    <span className="block text-white/60">Labor</span>
                    <strong>${Math.round(st.labor)}</strong>
                  </div>
                  <div>
                    <span className="block text-white/60">Transport</span>
                    <strong>${Math.round(st.transport)}</strong>
                  </div>
                  <div>
                    <span className="block text-white/60">Materials</span>
                    <strong>${Math.round(st.materials)}</strong>
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs text-white/70">
                    Protection Score
                  </span>
                  <span
                    className={`font-display text-sm font-extrabold ${
                      st.protectionScore >= 80
                        ? "text-emerald-400"
                        : st.protectionScore >= 60
                        ? "text-amber-300"
                        : "text-rose-400"
                    }`}
                  >
                    {st.protectionScore} / 100
                  </span>
                </div>
                {st.flags.length > 0 ? (
                  <ul className="mt-2 space-y-1 text-[11px] text-rose-300">
                    {st.flags.map((f) => (
                      <li key={f}>⚠ {f}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-[11px] text-emerald-300">
                    ✓ Passes licensing, COI, stair &amp; valuation checks
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <AmazonAffiliateBox
        variant="inline"
        sectionTitle="Essential DIY & Hybrid Moving Gear on Amazon US"
        sectionSubtitle="Whether you rent a truck or hire hourly movers, buying your own quilted blankets, lifting straps, and boxes on Amazon US saves 40%–65% over mover supply invoices."
        products={products}
        source="movers-vs-diy-comparator"
      />
    </div>
  );
}
