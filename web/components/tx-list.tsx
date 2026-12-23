"use client";

import clsx from "clsx";
import { ArrowDownLeft, ArrowUpRight, Bot, Coins, Landmark, PiggyBank, Repeat, Sparkles } from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import type { Tx, TxKind } from "@/lib/types";
import { fmtUsd, TOKENS } from "@/lib/wallet";

const KIND_META: Record<TxKind, { label: string; icon: React.ReactNode }> = {
  send: { label: "Sent", icon: <ArrowUpRight className="size-4" /> },
  receive: { label: "Received", icon: <ArrowDownLeft className="size-4" /> },
  swap: { label: "Swap", icon: <Repeat className="size-4" /> },
  sweep: { label: "Savings sweep", icon: <PiggyBank className="size-4" /> },
  bill: { label: "Bill paid", icon: <Landmark className="size-4" /> },
  dca: { label: "DCA buy", icon: <Coins className="size-4" /> },
  stake: { label: "Staked", icon: <Sparkles className="size-4" /> },
};

export function TxRow({ tx, now, onSelect }: { tx: Tx; now: number; onSelect?: (tx: Tx) => void }) {
  const meta = KIND_META[tx.kind];
  const inflow = tx.amount > 0;
  const amountStr = `${inflow ? "+" : "−"}${Math.abs(tx.amount).toLocaleString("en-US", { maximumFractionDigits: TOKENS[tx.token].decimals })} ${tx.token}`;
  const when = tx.timestamp > now - 60_000 ? "just now" : `${formatDistanceToNowStrict(tx.timestamp, { addSuffix: true })}`;
  return (
    <button
      type="button"
      onClick={() => onSelect?.(tx)}
      className="focus-ring group flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-white/[0.04] sm:px-3"
    >
      <span
        className={clsx(
          "flex size-9 shrink-0 items-center justify-center rounded-full border",
          inflow ? "border-accent/30 bg-accent-soft text-accent" : "border-line-strong bg-white/[0.04] text-muted",
        )}
      >
        {meta.icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-fg">{tx.note}</span>
          {tx.automated && (
            <span className="hidden items-center gap-1 rounded-full bg-eth/10 px-1.5 py-px text-[10px] font-medium text-eth sm:inline-flex" title="Executed by autopilot">
              <Bot className="size-3" /> auto
            </span>
          )}
          {tx.status === "pending" && <span className="rounded-full bg-warn/10 px-1.5 py-px text-[10px] font-medium text-warn">pending</span>}
        </span>
        <span className="mt-0.5 block truncate text-xs text-muted">
          {meta.label} · {tx.counterparty} · {when}
        </span>
      </span>
      <span className="text-right">
        <span className={clsx("tabular block text-sm font-medium", inflow ? "text-accent" : "text-fg")}>{amountStr}</span>
        <span className="tabular block text-xs text-dim">{fmtUsd(tx.usd)}</span>
      </span>
    </button>
  );
}

export function TxList({ txs, now, onSelect, limit }: { txs: Tx[]; now: number; onSelect?: (tx: Tx) => void; limit?: number }) {
  const rows = limit ? txs.slice(0, limit) : txs;
  return (
    <div className="divide-y divide-line">
      {rows.map((tx) => (
        <TxRow key={tx.id} tx={tx} now={now} onSelect={onSelect} />
      ))}
    </div>
  );
}
