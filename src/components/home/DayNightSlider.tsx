"use client";

import { useCallback, useRef, useState } from "react";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export default function DayNightSlider() {
  const [v, setV] = useState(30);
  const scene = useRef<HTMLDivElement>(null);
  const t = v / 100;
  const diyBlend = clamp((t - 0.35) / 0.5);
  const isDiy = t >= 0.5;

  const fromPointer = useCallback((clientX: number) => {
    const el = scene.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setV(Math.round(clamp((clientX - r.left) / r.width) * 100));
  }, []);

  return (
    <div className="daynight bg-[#071923] shadow-[0_40px_80px_-40px_rgba(7,25,35,0.7)]">
      <div
        ref={scene}
        className="relative aspect-[4/5] cursor-ew-resize select-none sm:aspect-[16/9]"
        onPointerDown={(e) => {
          if (e.pointerType === "mouse") e.preventDefault();
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          fromPointer(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1 || e.pointerType === "touch") {
            if ((e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId))
              fromPointer(e.clientX);
          }
        }}
      >
        <svg
          viewBox="0 0 800 450"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
          aria-hidden
        >
          <defs>
            <linearGradient id="amc-movers" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7dd3fc" />
              <stop offset="1" stopColor="#f0f9ff" />
            </linearGradient>
            <linearGradient id="amc-diy" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#04111a" />
              <stop offset="1" stopColor="#0d2838" />
            </linearGradient>
          </defs>
          <rect width="800" height="450" fill="url(#amc-movers)" />
          <rect width="800" height="450" fill="url(#amc-diy)" opacity={diyBlend} />
          {/* Apartment Building & Moving Truck Silhouette */}
          <g
            fill={isDiy ? "#0b2230" : "#bae6fd"}
            stroke={isDiy ? "#1e3a4c" : "#ffffff"}
            strokeWidth="2"
          >
            <rect x="60" y="65" width="320" height="315" rx="14" />
            <rect x="420" y="155" width="320" height="190" rx="16" />
            <line x1="165" y1="65" x2="165" y2="380" />
            <line x1="275" y1="65" x2="275" y2="380" />
            <line x1="60" y1="170" x2="380" y2="170" />
            <line x1="60" y1="275" x2="380" y2="275" />
          </g>
          <rect
            x="0"
            y="380"
            width="800"
            height="70"
            fill={isDiy ? "#071923" : "#e2e8f0"}
          />
          <rect
            x="80"
            y="250"
            width="640"
            height="105"
            rx="16"
            fill={isDiy ? "rgba(7,25,35,0.9)" : "rgba(255,255,255,0.94)"}
          />
          <text
            x="110"
            y="288"
            fill={isDiy ? "#bef264" : "#0369a1"}
            fontSize="20"
            fontWeight="800"
          >
            {isDiy
              ? "DIY 15-Ft Rental Truck + Amazon Packing Kit ($210–$420 for 1BR)"
              : "Full-Service Moving Company Crew ($550–$1,050 for 1BR)"}
          </text>
          <text
            x="110"
            y="322"
            fill={isDiy ? "#e2e8f0" : "#334155"}
            fontSize="14.5"
            fontWeight="600"
          >
            {isDiy
              ? "Save 50%–62% · Pay only base truck + $0.99–$1.49/mi + gas + $95–$145 Amazon box/pad kit"
              : "Zero heavy lifting · 2–3 pros disassemble beds, pad furniture & supply $1M–$2M building COI"}
          </text>
        </svg>

        <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          <span className="rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-extrabold text-occink shadow">
            {isDiy ? "🚚 DIY Rental Truck Mode" : "👷 Full-Service Movers Mode"}{" "}
            ({v}%)
          </span>
          <span className="rounded-full bg-[#071923]/85 px-3.5 py-1.5 text-xs font-bold text-[#bef264]">
            Drag slider to compare
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4 border-t border-white/15 bg-[#071923] px-5 py-4 text-white">
        <span className="text-xs font-bold text-sky-300 shrink-0">
          👷 Full-Service Movers
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={v}
          onChange={(e) => setV(Number(e.target.value))}
          aria-label="Slide between Full-Service Movers and DIY Rental Truck"
        />
        <span className="text-xs font-bold text-[#bef264] shrink-0">
          🚚 DIY Truck + Amazon Kit
        </span>
      </div>
    </div>
  );
}
