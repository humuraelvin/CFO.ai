"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { formatDistanceToNowStrict } from "date-fns";
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  Bot,
  ChevronDown,
  Download,
  ExternalLink,
  FlaskConical,
  LayoutDashboard,
  MessageSquare,
  Plug,
  RotateCcw,
  Search,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import type { AssistantAction } from "@/lib/assistant";
import { useWallet, WalletProvider } from "@/lib/store";
import type { TokenSymbol, Tx, TxKind } from "@/lib/types";
import { DAY, flows, fmtUsd, shortAddr, spendingByCategory, TOKEN_LIST, TOKENS, totalUsd, usdOf } from "@/lib/wallet";
import { Assistant } from "./assistant";
import { AutopilotPanel, RuleModal, type RulePrefill } from "./autopilot";
import { Logo } from "./logo";
import { PortfolioChart } from "./portfolio-chart";
import { ReceiveModal } from "./receive-modal";
import { SendModal, type SendPrefill } from "./send-modal";
import { Toasts } from "./toasts";
import { TxList } from "./tx-list";
import { Badge, Button, Card, EmptyState, Modal, Stat } from "./ui";

type Tab = "overview" | "activity" | "autopilot" | "assistant";

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: "overview", label: "Overview", icon: <LayoutDashboard className="size-4" /> },
  { key: "activity", label: "Activity", icon: <Activity className="size-4" /> },
  { key: "autopilot", label: "Autopilot", icon: <Bot className="size-4" /> },
  { key: "assistant", label: "Assistant", icon: <MessageSquare className="size-4" /> },
];

export function Dashboard() {
  return (
    <WalletProvider>
      <Shell />
      <Toasts />
    </WalletProvider>
  );
}

function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(t);
  }, []);
  return now;
}

function Shell() {
  const { state, hydrated } = useWallet();
  const now = useNow();
  const [tab, setTab] = useState<Tab>("overview");
  const [sendOpen, setSendOpen] = useState(false);
  const [sendPrefill, setSendPrefill] = useState<SendPrefill | undefined>();
  const [receiveOpen, setReceiveOpen] = useState(false);
  const [ruleOpen, setRuleOpen] = useState(false);
  const [rulePrefill, setRulePrefill] = useState<RulePrefill | undefined>();
  const [selectedTx, setSelectedTx] = useState<Tx | null>(null);

  const openSend = useCallback((prefill?: SendPrefill) => {
    setSendPrefill(prefill);
    setSendOpen(true);
  }, []);
  const openRule = useCallback((prefill?: RulePrefill) => {
    setRulePrefill(prefill);
    setRuleOpen(true);
  }, []);

  const onAssistantAction = useCallback(
    (a: AssistantAction) => {
      if (a.type === "send") openSend({ token: a.token, amount: a.amount, to: a.to, note: "Via CFO assistant" });
      else if (a.type === "rule") openRule({ kind: a.kind, name: a.name, token: a.token, amount: a.amount, schedule: a.schedule, target: a.target });
      else setTab(a.tab);
    },
    [openSend, openRule],
  );

  return (
    <div className="min-h-dvh bg-bg">
      <Header tab={tab} setTab={setTab} />
      <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 sm:px-6 sm:pb-12">
        <DemoBanner />
        {!hydrated ? (
          <LoadingSkeleton />
        ) : (
          <div key={tab} className="fade-up">
            {tab === "overview" && (
              <Overview now={now} onSend={() => openSend()} onReceive={() => setReceiveOpen(true)} onSelectTx={setSelectedTx} goTo={setTab} />
            )}
            {tab === "activity" && <ActivityView now={now} onSelectTx={setSelectedTx} />}
            {tab === "autopilot" && <AutopilotPanel now={now} onCreate={() => openRule()} />}
            {tab === "assistant" && (
              <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
                <Assistant onAction={onAssistantAction} />
                <AssistantSidebar state={state} now={now} />
              </div>
            )}
          </div>
        )}
      </main>
      <MobileTabs tab={tab} setTab={setTab} />
      <SendModal open={sendOpen} onClose={() => setSendOpen(false)} prefill={sendPrefill} />
      <ReceiveModal open={receiveOpen} onClose={() => setReceiveOpen(false)} />
      <RuleModal open={ruleOpen} onClose={() => setRuleOpen(false)} prefill={rulePrefill} />
      <TxDetail tx={selectedTx} onClose={() => setSelectedTx(null)} />
    </div>
  );
}

// ---------------------------------------------------------------------------

function Header({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  const { state, connected, hasProvider, connectWallet, disconnectWallet, resetDemo, setRisk } = useWallet();
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(false);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [menu]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-lg">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="focus-ring rounded-md" aria-label="CFO.ai home">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Sections">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                aria-current={tab === t.key ? "page" : undefined}
                className={clsx(
                  "focus-ring flex h-9 items-center gap-2 rounded-full px-3.5 text-sm transition-colors",
                  tab === t.key ? "bg-white/[0.08] text-fg" : "text-muted hover:text-fg",
                )}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          {connected ? (
            <Button variant="secondary" size="sm" onClick={disconnectWallet} title="Disconnect wallet">
              <span className="size-2 rounded-full bg-accent" /> <span className="font-mono text-xs">{shortAddr(connected.address)}</span>
            </Button>
          ) : hasProvider ? (
            <Button variant="secondary" size="sm" onClick={connectWallet}>
              <Plug className="size-3.5" /> Connect wallet
            </Button>
          ) : (
            <Badge tone="accent" className="hidden sm:inline-flex">
              <FlaskConical className="size-3" /> Simulated wallet
            </Badge>
          )}
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setMenu((m) => !m)}
              aria-haspopup="menu"
              aria-expanded={menu}
              className="focus-ring flex h-9 items-center gap-2 rounded-full border border-line-strong bg-white/[0.04] pl-1.5 pr-2.5 text-sm hover:bg-white/[0.08]"
            >
              <span className="flex size-6 items-center justify-center rounded-full bg-gradient-to-br from-accent to-eth text-[10px] font-semibold text-accent-ink">J</span>
              <ChevronDown className="size-3.5 text-muted" />
            </button>
            {menu && (
              <div role="menu" className="card fade-up absolute right-0 mt-2 w-64 p-2 text-sm">
                <div className="px-3 py-2">
                  <div className="font-medium">Jamie Okafor</div>
                  <div className="font-mono text-xs text-dim">{shortAddr(connected?.address ?? state.address, 6)}</div>
                </div>
                <div className="my-1 border-t border-line" />
                <div className="px-3 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wide text-dim">Risk profile</div>
                <div className="flex gap-1 px-2 pb-2">
                  {(["conservative", "balanced", "aggressive"] as const).map((r) => (
                    <button
                      key={r}
                      role="menuitemradio"
                      aria-checked={state.riskLevel === r}
                      onClick={() => setRisk(r)}
                      className={clsx(
                        "focus-ring flex-1 rounded-lg px-1 py-1.5 text-xs capitalize transition-colors",
                        state.riskLevel === r ? "bg-accent-soft text-accent" : "text-muted hover:bg-white/[0.06] hover:text-fg",
                      )}
                    >
                      {r}
                    </button>
                  ))}
                </div>
                <div className="my-1 border-t border-line" />
                {hasProvider && !connected && (
                  <MenuItem icon={<Plug className="size-4" />} label="Connect wallet" onClick={connectWallet} />
                )}
                <MenuItem icon={<RotateCcw className="size-4" />} label="Reset demo data" onClick={resetDemo} />
                <MenuItem icon={<ExternalLink className="size-4" />} label="View source on GitHub" href="https://github.com/humuraelvin/CFO.ai" />
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function MenuItem({ icon, label, onClick, href }: { icon: React.ReactNode; label: string; onClick?: () => void; href?: string }) {
  const cls = "focus-ring flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-muted hover:bg-white/[0.06] hover:text-fg";
  if (href)
    return (
      <a href={href} target="_blank" rel="noreferrer" role="menuitem" className={cls}>
        {icon} {label}
      </a>
    );
  return (
    <button role="menuitem" onClick={onClick} className={cls}>
      {icon} {label}
    </button>
  );
}

function MobileTabs({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/90 backdrop-blur-lg md:hidden" aria-label="Sections">
      <div className="grid grid-cols-4">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            aria-current={tab === t.key ? "page" : undefined}
            className={clsx("focus-ring flex flex-col items-center gap-1 py-2.5 text-[11px]", tab === t.key ? "text-accent" : "text-muted")}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>
    </nav>
  );
}

function DemoBanner() {
  const { connected } = useWallet();
  return (
    <div className="mb-5 flex items-start gap-3 rounded-2xl border border-accent/20 bg-accent-soft/60 px-4 py-3 text-xs text-muted sm:items-center">
      <FlaskConical className="mt-0.5 size-4 shrink-0 text-accent sm:mt-0" />
      <p>
        <span className="font-medium text-fg">Demo mode.</span>{" "}
        {connected
          ? "Your wallet is connected read-only: the address and ETH balance are real, everything else is simulated and stored in your browser."
          : "This is a simulated wallet with seeded balances and history. Everything you do is stored in your browser; no real funds or keys are involved."}
      </p>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading wallet">
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="card h-24 animate-pulse" />
        ))}
      </div>
      <div className="card h-80 animate-pulse" />
      <div className="card h-64 animate-pulse" />
    </div>
  );
}

// ---------------------------------------------------------------------------

function Overview({
  now,
  onSend,
  onReceive,
  onSelectTx,
  goTo,
}: {
  now: number;
  onSend: () => void;
  onReceive: () => void;
  onSelectTx: (tx: Tx) => void;
  goTo: (t: Tab) => void;
}) {
  const { state, connected } = useWallet();
  const total = totalUsd(state.balances);
  const f = useMemo(() => flows(state.txs, now - 30 * DAY), [state.txs, now]);
  const nextRule = state.rules.filter((r) => r.active).sort((a, b) => a.nextRun - b.nextRun)[0];
  const cats = useMemo(() => spendingByCategory(state.txs, now - 30 * DAY).slice(0, 5), [state.txs, now]);
  const budgetPct = Math.min(100, Math.round((f.outflow / state.monthlyBudget) * 100));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-sm text-muted">Good to see you, Jamie</div>
          <h1 className="font-display text-3xl sm:text-4xl">Your money, on autopilot.</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="primary" onClick={onSend}>
            <ArrowUpRight className="size-4" /> Send
          </Button>
          <Button variant="secondary" onClick={onReceive}>
            <ArrowDownLeft className="size-4" /> Receive
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat label="Liquid balance" value={fmtUsd(total)} sub={`+ ${fmtUsd(state.savingsVault)} in vault`} />
        <Stat label="30-day inflow" value={fmtUsd(f.inflow)} sub="Salary, invoices, refunds" tone="up" />
        <Stat label="30-day spend" value={fmtUsd(f.outflow)} sub={`${budgetPct}% of ${fmtUsd(state.monthlyBudget, 0)} budget`} tone={budgetPct > 90 ? "down" : undefined} />
        <Stat
          label="Autopilot"
          value={`${fmtUsd(f.saved + f.invested)}`}
          sub={nextRule ? `Next: ${nextRule.name} ${nextRule.nextRun <= now ? "due now" : "in " + formatDistanceToNowStrict(nextRule.nextRun)}` : "No rules scheduled"}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <PortfolioChart state={state} now={now} />
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="text-xs font-medium uppercase tracking-wide text-dim">Assets</div>
            {connected && (
              <Badge tone="accent">
                <ShieldCheck className="size-3" /> live ETH
              </Badge>
            )}
          </div>
          <ul className="mt-3 divide-y divide-line">
            {TOKEN_LIST.map((t) => {
              const bal = connected && t.symbol === "ETH" ? connected.ethBalance : state.balances[t.symbol];
              const usd = usdOf(t.symbol, bal);
              const share = total > 0 ? Math.round((usd / total) * 100) : 0;
              return (
                <li key={t.symbol} className="flex items-center gap-3 py-3">
                  <span className="flex size-9 items-center justify-center rounded-full border border-line-strong font-mono text-[11px] font-semibold" style={{ color: t.color }}>
                    {t.symbol.slice(0, 1)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-sm font-medium">
                      {t.name}
                      <span className={clsx("tabular text-xs", t.change24h >= 0 ? "text-accent" : "text-danger")}>
                        {t.change24h >= 0 ? "+" : ""}
                        {t.change24h}%
                      </span>
                    </span>
                    <span className="block text-xs text-muted">
                      {bal.toLocaleString("en-US", { maximumFractionDigits: t.decimals })} {t.symbol} · {fmtUsd(t.price)}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="tabular block text-sm font-medium">{fmtUsd(usd)}</span>
                    <span className="tabular block text-xs text-dim">{share}%</span>
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-white/[0.06]" aria-hidden>
            {TOKEN_LIST.map((t) => (
              <span key={t.symbol} style={{ width: `${total > 0 ? (usdOf(t.symbol, state.balances[t.symbol]) / total) * 100 : 0}%`, background: t.color }} />
            ))}
          </div>
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between rounded-xl border border-line bg-black/20 px-3 py-2.5 text-xs text-muted">
              <span>
                <span className="text-fg">{state.stakedEth} ETH</span> staked with Lido · ~3.4% APR
              </span>
              <span className="tabular text-fg">{fmtUsd(state.stakedEth * TOKENS.ETH.price)}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-line bg-black/20 px-3 py-2.5 text-xs text-muted">
              <span>
                <span className="text-fg">Savings vault</span> · USDC, earning 4.1%
              </span>
              <span className="tabular text-fg">{fmtUsd(state.savingsVault)}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-accent/20 bg-accent-soft/50 px-3 py-2.5 text-xs text-muted">
              <span className="text-fg">Total net worth</span>
              <span className="tabular text-accent">{fmtUsd(total + state.savingsVault + state.stakedEth * TOKENS.ETH.price)}</span>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <div className="text-xs font-medium uppercase tracking-wide text-dim">Recent activity</div>
            <button onClick={() => goTo("activity")} className="focus-ring rounded-md text-xs text-accent hover:underline">
              View all
            </button>
          </div>
          <TxList txs={state.txs} now={now} limit={6} onSelect={onSelectTx} />
        </Card>
        <Card className="p-5">
          <div className="text-xs font-medium uppercase tracking-wide text-dim">Where it went · 30 days</div>
          {cats.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No spending recorded yet.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {cats.map((c) => (
                <li key={c.category}>
                  <div className="flex items-center justify-between text-sm">
                    <span>{c.category}</span>
                    <span className="tabular text-muted">{fmtUsd(c.usd)}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <div className="h-full rounded-full bg-accent/80" style={{ width: `${Math.round((c.usd / cats[0].usd) * 100)}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
          <button onClick={() => goTo("assistant")} className="focus-ring mt-4 flex w-full items-center gap-2 rounded-xl border border-line bg-black/20 px-3 py-2.5 text-left text-xs text-muted hover:border-accent/40 hover:text-fg">
            <MessageSquare className="size-3.5 text-accent" /> Ask your CFO to explain this
          </button>
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------

const KIND_FILTERS: { key: "all" | TxKind | "auto"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "send", label: "Sent" },
  { key: "receive", label: "Received" },
  { key: "auto", label: "Autopilot" },
  { key: "swap", label: "Swaps" },
];

function ActivityView({ now, onSelectTx }: { now: number; onSelectTx: (tx: Tx) => void }) {
  const { state } = useWallet();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof KIND_FILTERS)[number]["key"]>("all");
  const [token, setToken] = useState<"all" | TokenSymbol>("all");

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return state.txs.filter((t) => {
      if (filter === "auto" && !t.automated) return false;
      if (filter !== "all" && filter !== "auto" && t.kind !== filter) return false;
      if (token !== "all" && t.token !== token) return false;
      if (needle && !`${t.note} ${t.counterparty} ${t.category} ${t.kind}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [state.txs, q, filter, token]);

  const exportCsv = () => {
    const head = "date,kind,token,amount,usd,counterparty,note,category,status,hash";
    const body = rows
      .map((t) => [new Date(t.timestamp).toISOString(), t.kind, t.token, t.amount, t.usd.toFixed(2), t.counterparty, JSON.stringify(t.note), t.category, t.status, t.hash].join(","))
      .join("\n");
    const blob = new Blob([`${head}\n${body}`], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cfo-ai-activity.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Group by day
  const groups = useMemo(() => {
    const m = new Map<string, Tx[]>();
    for (const t of rows) {
      const key = new Date(t.timestamp).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
      if (!m.has(key)) m.set(key, []);
      m.get(key)!.push(t);
    }
    return [...m.entries()];
  }, [rows]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl">Activity</h2>
          <p className="mt-1 text-sm text-muted">
            {state.txs.length} transactions · {state.txs.filter((t) => t.automated).length} by autopilot
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={exportCsv} disabled={rows.length === 0}>
          <Download className="size-3.5" /> Export CSV
        </Button>
      </div>
      <Card className="p-3 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-dim" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search notes, counterparties, categories"
              aria-label="Search transactions"
              className="focus-ring h-10 w-full rounded-full border border-line-strong bg-black/30 pl-10 pr-4 text-sm outline-none placeholder:text-dim focus:border-accent/60"
            />
          </div>
          <div className="flex gap-1 overflow-x-auto rounded-full border border-line-strong bg-black/20 p-0.5" role="tablist" aria-label="Filter by kind">
            {KIND_FILTERS.map((f) => (
              <button
                key={f.key}
                role="tab"
                aria-selected={filter === f.key}
                onClick={() => setFilter(f.key)}
                className={clsx("focus-ring whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium", filter === f.key ? "bg-white/[0.1] text-fg" : "text-muted hover:text-fg")}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="flex gap-1 rounded-full border border-line-strong bg-black/20 p-0.5" role="tablist" aria-label="Filter by asset">
            {(["all", "ETH", "USDC", "CFO"] as const).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={token === t}
                onClick={() => setToken(t)}
                className={clsx("focus-ring rounded-full px-3 py-1.5 text-xs font-medium", token === t ? "bg-white/[0.1] text-fg" : "text-muted hover:text-fg")}
              >
                {t === "all" ? "Any" : t}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3">
          {rows.length === 0 ? (
            <EmptyState icon={<Search className="size-5" />} title="No matching transactions" body="Try a different search or clear the filters." />
          ) : (
            groups.map(([day, txs]) => (
              <div key={day} className="mt-3 first:mt-0">
                <div className="px-2 pb-1 text-[11px] font-medium uppercase tracking-wide text-dim sm:px-3">{day}</div>
                <TxList txs={txs} now={now} onSelect={onSelectTx} />
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------

function TxDetail({ tx, onClose }: { tx: Tx | null; onClose: () => void }) {
  return (
    <Modal open={!!tx} onClose={onClose} title="Transaction">
      {tx && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-black/20 p-4">
            <div className="text-xs text-dim">{tx.note}</div>
            <div className={clsx("tabular mt-1 font-display text-3xl", tx.amount > 0 ? "text-accent" : "text-fg")}>
              {tx.amount > 0 ? "+" : "−"}
              {Math.abs(tx.amount).toLocaleString("en-US", { maximumFractionDigits: TOKENS[tx.token].decimals })} <span className="text-muted">{tx.token}</span>
            </div>
            <div className="tabular text-sm text-muted">≈ {fmtUsd(tx.usd)}</div>
          </div>
          <dl className="space-y-2 text-sm">
            <DRow k="Status">
              <Badge tone={tx.status === "confirmed" ? "accent" : "warn"}>{tx.status}</Badge>
            </DRow>
            <DRow k="Type">
              <span className="capitalize">{tx.kind}</span>
              {tx.automated && (
                <span className="ml-2 text-xs text-eth">
                  <Bot className="mr-1 inline size-3" />
                  autopilot
                </span>
              )}
            </DRow>
            <DRow k="Counterparty">{tx.counterparty}</DRow>
            <DRow k="Category">{tx.category}</DRow>
            <DRow k="Date">{new Date(tx.timestamp).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</DRow>
            <DRow k="Network">Base · L2</DRow>
          </dl>
          <div className="rounded-xl border border-line bg-black/20 px-3 py-2">
            <div className="text-[11px] uppercase tracking-wide text-dim">Hash</div>
            <div className="break-all font-mono text-xs text-muted">{tx.hash}</div>
          </div>
          <p className="text-xs text-dim">
            <Wallet className="mr-1 inline size-3" /> Simulated transaction. On a live wallet this links to the block explorer.
          </p>
        </div>
      )}
    </Modal>
  );
}

function DRow({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted">{k}</dt>
      <dd className="text-right text-fg">{children}</dd>
    </div>
  );
}

// ---------------------------------------------------------------------------

function AssistantSidebar({ state, now }: { state: ReturnType<typeof useWallet>["state"]; now: number }) {
  const f = flows(state.txs, now - 30 * DAY);
  const total = totalUsd(state.balances);
  const upcoming = state.rules.filter((r) => r.active).sort((a, b) => a.nextRun - b.nextRun).slice(0, 3);
  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="text-xs font-medium uppercase tracking-wide text-dim">What your CFO sees</div>
        <dl className="mt-3 space-y-2 text-sm">
          <DRow k="Liquid">
            <span className="tabular">{fmtUsd(total)}</span>
          </DRow>
          <DRow k="Vault">
            <span className="tabular">{fmtUsd(state.savingsVault)}</span>
          </DRow>
          <DRow k="30d in / out">
            <span className="tabular">
              <span className="text-accent">{fmtUsd(f.inflow, 0)}</span> / {fmtUsd(f.outflow, 0)}
            </span>
          </DRow>
          <DRow k="Risk">
            <span className="capitalize">{state.riskLevel}</span>
          </DRow>
        </dl>
      </Card>
      <Card className="p-5">
        <div className="text-xs font-medium uppercase tracking-wide text-dim">Next on autopilot</div>
        {upcoming.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Nothing scheduled.</p>
        ) : (
          <ul className="mt-3 space-y-2.5 text-sm">
            {upcoming.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3">
                <span className="truncate">{r.name}</span>
                <span className="shrink-0 text-xs text-dim">{r.nextRun <= now ? "due now" : `in ${formatDistanceToNowStrict(r.nextRun)}`}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card className="p-5 text-xs text-muted">
        <ShieldCheck className="mb-2 size-4 text-accent" />
        The assistant runs entirely in your browser on local wallet data. In production it is backed by an onchain agent whose every action is signed and verifiable.
      </Card>
    </div>
  );
}
