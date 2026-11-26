"use client";

import Link from "next/link";
import { useRef } from "react";
import ResponsiveImg from "../ResponsiveImg";

export interface FacilitySlide {
  img: string;
  t: string;
  rate: string;
  d: string;
  href: string;
  alt: string;
}

export default function FacilityCarousel({
  items,
}: {
  items: FacilitySlide[];
}) {
  const track = useRef<HTMLDivElement>(null);
  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("a") as HTMLElement | null;
    el.scrollBy({
      left: dir * ((card?.offsetWidth || 300) + 20),
      behavior: "smooth",
    });
  };

  return (
    <div className="relative">
      <div className="absolute -top-20 right-0 hidden gap-2 sm:flex">
        {[-1, 1].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => go(d as 1 | -1)}
            className="grid h-12 w-12 place-items-center rounded-full border border-[var(--line)] bg-white text-xl text-occink shadow-sm transition hover:border-occblue hover:text-occblue cursor-pointer"
            aria-label={d < 0 ? "Previous apartment size" : "Next apartment size"}
          >
            {d < 0 ? "←" : "→"}
          </button>
        ))}
      </div>
      <div
        ref={track}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-5 overflow-x-auto scroll-smooth px-4 pb-4"
        data-lenis-prevent-horizontal
      >
        {items.map((m, i) => (
          <Link
            key={m.t}
            href={m.href}
            className="card group relative w-[78%] shrink-0 snap-start overflow-hidden sm:w-[44%] lg:w-[calc(25%-15px)]"
            data-reveal
            data-reveal-delay={String(Math.min(i, 3))}
          >
            <div className="relative aspect-[4/5] bg-occink">
              <ResponsiveImg
                src={m.img}
                alt={m.alt}
                width={640}
                height={800}
                sizes="(max-width:640px) 78vw, (max-width:1024px) 44vw, 290px"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071923]/95 via-[#071923]/25 to-transparent" />
              <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold text-occink">
                {m.rate}
              </span>
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <p className="font-display text-2xl font-extrabold leading-tight">
                  {m.t}
                </p>
                <p className="mt-1 text-sm text-white/80">{m.d}</p>
                <span className="mt-3 inline-block text-sm font-semibold text-[#bef264]">
                  View Moving Cost Guide →
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
