"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  PRICING_DATA,
  calculateMovingEstimate,
  type ApartmentSizeKey,
  type DistanceKey,
  type AccessKey,
  type FurnitureLoadKey,
} from "@/lib/pricing";
import citiesData from "@/data/cities.json";
import { getContextualAmazonProducts } from "@/lib/amazon";
import AmazonAffiliateBox from "./AmazonAffiliateBox";
import OpenChatButton from "./OpenChatButton";

const SIZE_LIST = Object.entries(PRICING_DATA.apartmentSizes) as Array<
  [
    ApartmentSizeKey,
    {
      label: string;
      shortLabel: string;
      sqFtRange: string;
      cubicFeet: number;
      crewSize: number;
    },
  ]
>;

const DIST_LIST = Object.entries(PRICING_DATA.distances) as Array<
  [DistanceKey, { label: string; shortLabel: string; miles: number }]
>;

const ACCESS_LIST = Object.entries(PRICING_DATA.accessTypes) as Array<
  [AccessKey, { label: string; shortLabel: string; note: string }]
>;

const LOAD_LIST = Object.entries(PRICING_DATA.furnitureLoads) as Array<
  [FurnitureLoadKey, { label: string; multiplier: number; note: string }]
>;

export default function CalculatorWidget({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [size, setSize] = useState<ApartmentSizeKey>("1-bedroom");
  const [distance, setDistance] = useState<DistanceKey>("local-15");
  const [access, setAccess] = useState<AccessKey>("stairs-2nd");
  const [furnitureLoad, setFurnitureLoad] =
    useState<FurnitureLoadKey>("standard");
  const [citySlug, setCitySlug] = useState<string>("national");
  const [includeLongCarry, setIncludeLongCarry] = useState<boolean>(false);
  const [includeSectionalOrKingBed, setIncludeSectionalOrKingBed] =
    useState<boolean>(false);
  const [includeHeavyAppliances, setIncludeHeavyAppliances] =
    useState<boolean>(false);
  const [includeFullMoverPacking, setIncludeFullMoverPacking] =
    useState<boolean>(false);
  const [includeDiyLoadingHelpers, setIncludeDiyLoadingHelpers] =
    useState<boolean>(false);

  const selectedCity = useMemo(
    () => citiesData.find((c) => c.slug === citySlug) || null,
    [citySlug]
  );

  const est = useMemo(
    () =>
      calculateMovingEstimate({
        size,
        distance,
        access,
        furnitureLoad,
        cityMultiplier: selectedCity?.costMultiplier ?? 1.0,
        cityName: selectedCity
          ? `${selectedCity.city}, ${selectedCity.stateCode}`
          : "US National Average",
        includeLongCarry,
        includeSectionalOrKingBed,
        includeHeavyAppliances,
        includeFullMoverPacking,
        includeDiyLoadingHelpers,
      }),
    [
      size,
      distance,
      access,
      furnitureLoad,
      selectedCity,
      includeLongCarry,
      includeSectionalOrKingBed,
      includeHeavyAppliances,
      includeFullMoverPacking,
      includeDiyLoadingHelpers,
    ]
  );

  const boxProducts = useMemo(
    () =>
      getContextualAmazonProducts({
        apartmentSize: size,
        slug: `calculator-${size}-${access}`,
        count: 3,
      }),
    [size, access]
  );

  const chatPrompt = `Estimate & compare my apartment move: ${est.shortSizeLabel} (${est.sqFtRange}, ~${est.cubicFeet} cu ft), ${PRICING_DATA.distances[distance].label}, ${PRICING_DATA.accessTypes[access].label}, ${PRICING_DATA.furnitureLoads[furnitureLoad].label} in ${est.input.cityName}. Calculator shows Full-Service Movers at $${est.movers.total[0].toLocaleString()}-$${est.movers.total[1].toLocaleString()} vs DIY Rental Truck at $${est.diy.total[0].toLocaleString()}-$${est.diy.total[1].toLocaleString()}. What hidden fees or packing supplies should I prepare?`;

  return (
    <div id="calculator" className="space-y-8">
      <div className="rounded-3xl border border-[var(--line)] bg-white p-5 sm:p-8 shadow-[0_28px_70px_-35px_rgba(2,132,199,0.28)]">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Controls */}
          <div className="space-y-6">
            <div>
              <span className="font-display text-xs font-bold uppercase tracking-wider text-occslate">
                1. Apartment Size &amp; Bedrooms
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {SIZE_LIST.map(([key, info]) => {
                  const active = size === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSize(key)}
                      className={`rounded-xl border px-3 py-2.5 text-left text-xs transition cursor-pointer ${
                        active
                          ? "border-occblue bg-sky-50 font-bold text-occink shadow-xs"
                          : "border-[var(--line)] bg-white text-slate-700 hover:border-sky-300"
                      }`}
                    >
                      <span className="block leading-tight">
                        {info.shortLabel}
                      </span>
                      <span className="mt-0.5 block text-[10px] font-semibold text-occbluedeep">
                        {info.sqFtRange} · {info.crewSize} movers
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="calc-city"
                  className="font-display text-xs font-bold uppercase tracking-wider text-occslate"
                >
                  2. US City Market (150 Metros)
                </label>
                <select
                  id="calc-city"
                  value={citySlug}
                  onChange={(e) => setCitySlug(e.target.value)}
                  className="mt-2 h-10 w-full rounded-xl border border-[var(--line)] bg-white px-3 text-sm font-semibold text-occink"
                >
                  <option value="national">
                    US National Average (1.00x)
                  </option>
                  {citiesData.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.city}, {c.stateCode} ({c.costMultiplier.toFixed(2)}x)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="calc-distance"
                  className="font-display text-xs font-bold uppercase tracking-wider text-occslate"
                >
                  3. Move Distance
                </label>
                <select
                  id="calc-distance"
                  value={distance}
                  onChange={(e) => setDistance(e.target.value as DistanceKey)}
                  className="mt-2 h-10 w-full rounded-xl border border-[var(--line)] bg-white px-3 text-sm font-semibold text-occink"
                >
                  {DIST_LIST.map(([key, info]) => (
                    <option key={key} value={key}>
                      {info.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="font-display text-xs font-bold uppercase tracking-wider text-occslate">
                4. Stairs vs. Elevator Access
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {ACCESS_LIST.map(([key, info]) => {
                  const active = access === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setAccess(key)}
                      className={`rounded-xl border px-3 py-2 text-left text-xs transition cursor-pointer ${
                        active
                          ? "border-occblue bg-sky-50 font-bold text-occink shadow-xs"
                          : "border-[var(--line)] bg-white text-slate-700 hover:border-sky-300"
                      }`}
                    >
                      <span className="block leading-tight">
                        {info.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="font-display text-xs font-bold uppercase tracking-wider text-occslate">
                5. Furniture Load Volume
              </span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {LOAD_LIST.map(([key, info]) => {
                  const active = furnitureLoad === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFurnitureLoad(key)}
                      className={`rounded-xl border px-3 py-2 text-left text-xs transition cursor-pointer ${
                        active
                          ? "border-occink bg-occink text-white font-bold"
                          : "border-[var(--line)] bg-white text-slate-700 hover:border-occblue"
                      }`}
                    >
                      <span className="block leading-tight">
                        {info.label.split("/")[0].trim()}
                      </span>
                      <span className="mt-0.5 block text-[10px] opacity-80">
                        {info.multiplier.toFixed(2)}x volume
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="font-display text-xs font-bold uppercase tracking-wider text-occslate">
                6. Optional Move Add-Ons &amp; Packing Options
              </span>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {[
                  [
                    includeLongCarry,
                    setIncludeLongCarry,
                    "Long Carry (>75 ft from truck to door)",
                  ],
                  [
                    includeSectionalOrKingBed,
                    setIncludeSectionalOrKingBed,
                    "Large Sectional Sofa / King Bed Disassembly",
                  ],
                  [
                    includeHeavyAppliances,
                    setIncludeHeavyAppliances,
                    "Washer/Dryer or Peloton / Heavy Gym Gear",
                  ],
                  [
                    includeFullMoverPacking,
                    setIncludeFullMoverPacking,
                    "Movers Pack All Boxes (Full Packing Service)",
                  ],
                  [
                    includeDiyLoadingHelpers,
                    setIncludeDiyLoadingHelpers,
                    "Add 2-Hr Loading Helpers to DIY Rental Truck",
                  ],
                ].map(([checked, setter, label]) => (
                  <label
                    key={String(label)}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--line)] px-3 py-2 text-xs font-medium text-slate-700 hover:bg-occsky/60"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(checked)}
                      onChange={(e) =>
                        (setter as (v: boolean) => void)(e.target.checked)
                      }
                      className="h-4 w-4 accent-sky-600"
                    />
                    <span>{String(label)}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Live Side-by-Side Comparison Output: Movers vs DIY */}
          <div className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-[#071923] via-[#0d2838] to-[#0a2f3a] p-6 text-white shadow-2xl">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#bef264]">
                  {est.shortSizeLabel} · {est.input.cityName}
                </span>
                <span className="text-xs font-semibold text-sky-300">
                  ~{est.cubicFeet} cu ft · {est.weightLbs.toLocaleString()} lbs
                </span>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {/* Full-Service Movers */}
                <div className="rounded-2xl border border-white/15 bg-white/5 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-sky-200">
                    Full-Service Movers ({est.crewSize} Crew)
                  </p>
                  <p className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-white">
                    ${est.movers.total[0].toLocaleString()}–$
                    {est.movers.total[1].toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-white/70">
                    {est.estimatedMoverHours[0]}–{est.estimatedMoverHours[1]}{" "}
                    hrs · ${est.hourlyCrewRate[0]}–${est.hourlyCrewRate[1]}/hr
                  </p>
                  <dl className="mt-3 space-y-1 border-t border-white/10 pt-2.5 text-[11px]">
                    <div className="flex justify-between">
                      <dt className="text-white/65">1. Labor &amp; Stairs:</dt>
                      <dd className="font-bold">
                        ${est.movers.labor[0]}–${est.movers.labor[1]}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-white/65">2. Truck &amp; Travel:</dt>
                      <dd className="font-bold">
                        ${est.movers.transportation[0]}–$
                        {est.movers.transportation[1]}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-white/65">3. Packing Materials:</dt>
                      <dd className="font-bold">
                        ${est.movers.materials[0]}–${est.movers.materials[1]}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* DIY Rental Truck */}
                <div className="rounded-2xl border border-[#bef264]/35 bg-[#bef264]/10 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#bef264]">
                    DIY Rental Truck ({est.recommendedTruck.split(" ")[0]})
                  </p>
                  <p className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#bef264]">
                    ${est.diy.total[0].toLocaleString()}–$
                    {est.diy.total[1].toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-white/80">
                    You save{" "}
                    <strong className="text-[#bef264]">
                      ${est.netDiySavings[0].toLocaleString()}–$
                      {est.netDiySavings[1].toLocaleString()}
                    </strong>
                  </p>
                  <dl className="mt-3 space-y-1 border-t border-white/10 pt-2.5 text-[11px]">
                    <div className="flex justify-between">
                      <dt className="text-white/70">1. DIY / Helper Labor:</dt>
                      <dd className="font-bold">
                        ${est.diy.labor[0]}–${est.diy.labor[1]}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-white/70">
                        2. Truck, Miles &amp; Gas:
                      </dt>
                      <dd className="font-bold">
                        ${est.diy.transportation[0]}–$
                        {est.diy.transportation[1]}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-white/70">3. Amazon Box &amp; Pad Kit:</dt>
                      <dd className="font-bold">
                        ${est.diy.materials[0]}–${est.diy.materials[1]}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Recommended Packing Supply Quantities */}
              <div className="mt-4 rounded-2xl border border-white/15 bg-white/5 p-3.5 text-xs">
                <p className="font-display text-xs font-extrabold uppercase tracking-wider text-[#bef264]">
                  Recommended Amazon US Packing Supply Kit ({est.shortSizeLabel})
                </p>
                <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3 text-[11px] text-white/85">
                  <span>
                    📦{" "}
                    <strong>
                      {est.materialsKit.smallBoxes +
                        est.materialsKit.mediumBoxes +
                        est.materialsKit.largeBoxes}
                    </strong>{" "}
                    Corrugated Boxes
                  </span>
                  <span>
                    👔 <strong>{est.materialsKit.wardrobeBoxes}</strong>{" "}
                    Wardrobe Boxes
                  </span>
                  <span>
                    🏷️ <strong>{est.materialsKit.tapeRolls}</strong> Heavy-Duty
                    Tape Rolls
                  </span>
                  <span>
                    🛡️ <strong>{est.materialsKit.movingBlankets}</strong>{" "}
                    Moving Blankets
                  </span>
                  <span>
                    🛏️ <strong>{est.materialsKit.mattressBags}</strong>{" "}
                    Mattress Bags
                  </span>
                  <span>
                    🚛 <strong>{est.recommendedTruck}</strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <OpenChatButton
                prompt={chatPrompt}
                className="btn btn-lime shine w-full text-sm"
              >
                Ask AI Moving Estimator About This Move →
              </OpenChatButton>
              <Link
                href="/movers-vs-diy-truck-rental-calculator/"
                className="btn btn-glass w-full text-xs"
              >
                Audit 3 Moving Company Quotes vs. DIY Truck Rental
              </Link>
            </div>
          </div>
        </div>
      </div>

      {!compact && (
        <AmazonAffiliateBox
          variant="inline"
          sectionTitle={`Recommended Moving Boxes, Blankets & Mattress Bags for a ${est.shortSizeLabel}`}
          sectionSubtitle="Skip 2x–3x mover box markups by ordering your corrugated box bundle, packing tape, blankets, and mattress bags directly on Amazon US."
          products={boxProducts}
          source={`calc-${size}`}
        />
      )}
    </div>
  );
}
