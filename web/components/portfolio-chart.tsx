"use client";

import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import clsx from "clsx";
import type { WalletState } from "@/lib/types";
import { fmtUsd, fmtUsdCompact, portfolioSeries } from "@/lib/wallet";

const RANGES = [
  { key: "7d", days: 7 },
  { key: "30d", days: 30 },
  { key: "90d", days: 90 },
] as const;

type RangeKey = (typeof RANGES)[number]["key"];

interface TooltipPayload {
  payload?: { label: string; total: number; ETH: number; USDC: number; CFO: number };
}

function ChartTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayload[] }) {
  const p = payload?.[0]?.payload;
  if (!active || !p) return null;
  return (
    <div className="rounded-xl border border-line-strong bg-elev/95 px-3 py-2.5 text-xs shadow-xl backdrop-blur">
      <div className="mb-1.5 text-dim">{p.label}</div>
      <div className="tabular font-display text-base text-fg">{fmtUsd(p.total)}</div>
      <div className="mt-1.5 space-y-0.5 text-muted">
        <div className="flex justify-between gap-6">
          <span className="text-eth">ETH</span>
          <span className="tabular">{fmtUsd(p.ETH)}</span>
        </div>
        <div className="flex justify-between gap-6">
          <span className="text-usdc">USDC</span>
          <span className="tabular">{fmtUsd(p.USDC)}</span>
        </div>
        <div className="flex justify-between gap-6">
          <span className="text-cfo">CFO</span>
          <span className="tabular">{fmtUsd(p.CFO)}</span>
        </div>
      </div>
    </div>
  );
}

export function PortfolioChart({ state, now }: { state: WalletState; now: number }) {
  const [range, setRange] = useState<RangeKey>("30d");
  const days = RANGES.find((r) => r.key === range)!.days;
  const data = useMemo(() => portfolioSeries(state, days, now), [state, days, now]);
  const first = data[0]?.total ?? 0;
  const last = data[data.length - 1]?.total ?? 0;
  const delta = last - first;
  const pct = first > 0 ? (delta / first) * 100 : 0;
  const up = delta >= 0;
  const min = Math.min(...data.map((d) => d.total));
  const max = Math.max(...data.map((d) => d.total));
  const pad = (max - min) * 0.25 || 100;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs font-medium uppercase tracking-wide text-dim">Portfolio value</div>
          <div className="tabular mt-1.5 font-display text-3xl text-fg sm:text-4xl">{fmtUsd(last)}</div>
          <div className={clsx("tabular mt-1.5 text-sm", up ? "text-accent" : "text-danger")}>
            {up ? "▲" : "▼"} {fmtUsd(Math.abs(delta))} ({pct.toFixed(2)}%) <span className="text-dim">past {range}</span>
          </div>
        </div>
        <div className="flex rounded-full border border-line-strong bg-black/20 p-0.5" role="tablist" aria-label="Chart range">
          {RANGES.map((r) => (
            <button
              key={r.key}
              role="tab"
              aria-selected={range === r.key}
              onClick={() => setRange(r.key)}
              className={clsx(
                "focus-ring rounded-full px-3 py-1 text-xs font-medium transition-colors",
                range === r.key ? "bg-white/[0.1] text-fg" : "text-muted hover:text-fg",
              )}
            >
              {r.key}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 h-56 w-full sm:h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
            <defs>
              <linearGradient id="pv" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7cf5c0" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#7cf5c0" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.06)" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#5f6b7a", fontSize: 11 }}
              minTickGap={32}
              dy={6}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#5f6b7a", fontSize: 11 }}
              tickFormatter={(v: number) => fmtUsdCompact(v)}
              domain={[Math.max(0, min - pad), max + pad]}
              width={52}
            />
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: "rgba(255,255,255,0.18)", strokeDasharray: "3 3" }} />
            <Area
              type="monotone"
              dataKey="total"
              stroke="#7cf5c0"
              strokeWidth={2}
              fill="url(#pv)"
              isAnimationActive={false}
              activeDot={{ r: 4, fill: "#7cf5c0", stroke: "#070a0f", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
