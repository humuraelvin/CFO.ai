import Link from "next/link";
import { ArrowRight, Bot, Coins, Landmark, MessageSquare, PiggyBank, ShieldCheck, Sparkles, Workflow } from "lucide-react";
import { Logo } from "@/components/logo";

const FEATURES = [
  {
    icon: <Bot className="size-5" />,
    title: "Autonomous portfolio manager",
    body: "Your agent watches every wallet, token and DeFi position and adjusts onchain in real time, within the risk profile you set.",
  },
  {
    icon: <Coins className="size-5" />,
    title: "Smart swaps and staking",
    body: "Tell it to swap, stake or chase yield. It executes through Uniswap and Lido according to your rules, verified onchain.",
  },
  {
    icon: <Landmark className="size-5" />,
    title: "Bills, paid on time",
    body: "Rent, subscriptions, transfers and donations run on a schedule. You get an alert before each one and a receipt after.",
  },
  {
    icon: <PiggyBank className="size-5" />,
    title: "Savings that sweep themselves",
    body: "A share of every paycheck moves into your vault before you can spend it. Runway grows without willpower.",
  },
  {
    icon: <MessageSquare className="size-5" />,
    title: "Prompt-driven actions",
    body: "\u201cSend 25 USDC to amara.eth\u201d or \u201csave 10% every month\u201d. The CFO interprets it, shows the plan and acts only when you confirm.",
  },
  {
    icon: <ShieldCheck className="size-5" />,
    title: "Transparent by design",
    body: "Every action the agent takes is a signed onchain transaction you can audit. Full control stays with you.",
  },
];

const STEPS = [
  { n: "01", title: "Connect or simulate", body: "Bring your own wallet or explore a seeded demo wallet, no keys required." },
  { n: "02", title: "Set your goals", body: "Pick a risk profile, a budget and the rules you want running: sweeps, bills, DCA." },
  { n: "03", title: "Let autopilot run", body: "The agent executes on schedule and your CFO explains every move in plain language." },
];

export default function Home() {
  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      <div className="grid-bg pointer-events-none absolute inset-x-0 top-0 h-[720px]" aria-hidden />
      <div className="glow pointer-events-none absolute inset-x-0 top-0 h-[520px]" aria-hidden />

      <header className="relative z-10 mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" aria-label="CFO.ai home" className="focus-ring rounded-md">
          <Logo />
        </Link>
        <nav className="flex items-center gap-2 sm:gap-6" aria-label="Primary">
          <a href="#features" className="hidden text-sm text-muted hover:text-fg sm:inline">
            Features
          </a>
          <a href="#how" className="hidden text-sm text-muted hover:text-fg sm:inline">
            How it works
          </a>
          <a href="https://github.com/humuraelvin/CFO.ai" target="_blank" rel="noreferrer" className="hidden text-sm text-muted hover:text-fg sm:inline">
            GitHub
          </a>
          <Link href="/app" className="focus-ring inline-flex h-9 items-center gap-2 rounded-full bg-accent px-4 text-sm font-medium text-accent-ink hover:bg-[#92f8cc]">
            Open wallet <ArrowRight className="size-4" />
          </Link>
        </nav>
      </header>

      <main className="relative z-10">
        {/* Hero */}
        <section className="mx-auto w-full max-w-6xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white/[0.04] py-1 pl-1.5 pr-3 font-mono text-[11px] uppercase tracking-wider text-muted">
              <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-accent-ink">Demo</span> early access · simulated wallet
            </span>
            <h1 className="font-display mt-7 text-balance text-5xl leading-[1.02] text-fg sm:text-6xl md:text-7xl">
              Talk to your money. <span className="text-accent">See it work for you.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-balance text-lg text-muted">
              CFO.ai is an AI-powered onchain wallet that acts as your personal financial autopilot: it tracks your assets, pays your bills, sweeps savings and
              accumulates ETH on a schedule, with every action verifiable onchain.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/app" className="focus-ring inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-[15px] font-medium text-accent-ink hover:bg-[#92f8cc]">
                Try the demo wallet <ArrowRight className="size-4" />
              </Link>
              <a href="#features" className="focus-ring inline-flex h-12 items-center rounded-full border border-line-strong bg-white/[0.04] px-6 text-[15px] text-fg hover:bg-white/[0.08]">
                See what it does
              </a>
            </div>
          </div>

          {/* Product preview */}
          <div className="mx-auto mt-16 max-w-4xl">
            <div className="card overflow-hidden p-0">
              <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
                <span className="size-2.5 rounded-full bg-white/10" />
                <span className="size-2.5 rounded-full bg-white/10" />
                <span className="size-2.5 rounded-full bg-white/10" />
                <span className="ml-3 font-mono text-[11px] text-dim">cfo-ai.vercel.app/app</span>
              </div>
              <div className="grid gap-4 p-4 sm:grid-cols-[1.4fr_1fr] sm:p-6">
                <div className="rounded-2xl border border-line bg-black/20 p-5">
                  <div className="text-[11px] font-medium uppercase tracking-wide text-dim">Portfolio value</div>
                  <div className="tabular mt-1.5 font-display text-3xl sm:text-4xl">$8,963.40</div>
                  <div className="tabular mt-1 text-sm text-accent">▲ $412.18 (4.82%) past 30d</div>
                  <PreviewSparkline />
                </div>
                <div className="space-y-3">
                  <div className="rounded-2xl border border-line bg-black/20 p-4">
                    <div className="flex items-center gap-2 text-xs text-muted">
                      <Bot className="size-3.5 text-accent" /> Autopilot · next run in 2 days
                    </div>
                    <div className="mt-2 text-sm font-medium">Weekly ETH accumulation</div>
                    <div className="tabular text-xs text-dim">150 USDC → ETH via Uniswap v3 · 11 runs</div>
                  </div>
                  <div className="rounded-2xl border border-accent/25 bg-accent-soft/60 p-4">
                    <div className="flex items-center gap-2 text-xs text-muted">
                      <MessageSquare className="size-3.5 text-accent" /> CFO assistant
                    </div>
                    <p className="mt-2 text-sm leading-relaxed">
                      You spent <span className="tabular text-fg">$2,382</span> this month, 92% of budget. Housing is 61%; a 10% cut in Food frees $29 a month.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-2xl">
            <div className="font-mono text-[11px] uppercase tracking-wider text-accent">Capabilities</div>
            <h2 className="font-display mt-3 text-3xl sm:text-4xl">Here is what your onchain agent can do</h2>
            <p className="mt-3 text-muted">Built for people with little or no crypto experience. Complex DeFi tasks become one tap and a clear result.</p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="card p-6">
                <span className="flex size-10 items-center justify-center rounded-full border border-line-strong bg-white/[0.04] text-accent">{f.icon}</span>
                <h3 className="mt-5 text-[15px] font-medium">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
          <div className="card grid gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-accent">How it works</div>
              <h2 className="font-display mt-3 text-3xl sm:text-4xl">Three steps to autopilot</h2>
              <p className="mt-3 text-muted">
                The demo wallet runs entirely in your browser with seeded balances. If you have a browser wallet installed, you can connect it to read your real
                address and ETH balance.
              </p>
              <Link href="/app" className="focus-ring mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-accent-ink hover:bg-[#92f8cc]">
                Open the wallet <ArrowRight className="size-4" />
              </Link>
            </div>
            <ol className="space-y-3">
              {STEPS.map((s) => (
                <li key={s.n} className="flex gap-4 rounded-2xl border border-line bg-black/20 p-5">
                  <span className="font-mono text-sm text-accent">{s.n}</span>
                  <div>
                    <div className="font-medium">{s.title}</div>
                    <p className="mt-1 text-sm text-muted">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Stack */}
        <section className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6">
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs text-dim">
            <span className="inline-flex items-center gap-1.5">
              <Workflow className="size-3.5" /> Turborepo monorepo
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5" /> Hardhat · Solidity 0.8
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="size-3.5" /> Next.js · TypeScript · Tailwind
            </span>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-dim sm:flex-row sm:px-6">
          <Logo size={20} />
          <span>Demo build · no real funds · built by humuraelvin</span>
        </div>
      </footer>
    </div>
  );
}

function PreviewSparkline() {
  const pts = [38, 40, 36, 42, 44, 41, 47, 45, 50, 48, 53, 57, 55, 60, 58, 63, 66, 64, 70, 72];
  const w = 320;
  const h = 90;
  const max = Math.max(...pts);
  const min = Math.min(...pts);
  const d = pts.map((p, i) => `${(i / (pts.length - 1)) * w},${h - ((p - min) / (max - min)) * (h - 10) - 5}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-4 h-24 w-full" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="lp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7cf5c0" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#7cf5c0" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${h} ${d} ${w},${h}`} fill="url(#lp)" />
      <polyline points={d} fill="none" stroke="#7cf5c0" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
