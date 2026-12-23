import type {
  Rule,
  RuleKind,
  Schedule,
  Token,
  TokenSymbol,
  Tx,
  TxKind,
  WalletState,
} from "./types";

export const STORAGE_KEY = "cfo-ai:wallet:v1";
export const DEMO_ADDRESS = "0x7a3F9c21e4B8d06A5C9f1E2b7D4a8c3F5E6B9d02";

export const TOKENS: Record<TokenSymbol, Token> = {
  ETH: { symbol: "ETH", name: "Ether", price: 3412.18, change24h: 2.34, color: "#8aa4ff", decimals: 4 },
  USDC: { symbol: "USDC", name: "USD Coin", price: 1.0, change24h: 0.01, color: "#4ade80", decimals: 2 },
  CFO: { symbol: "CFO", name: "CFO Token", price: 0.42, change24h: -1.12, color: "#f6c66b", decimals: 2 },
};

export const TOKEN_LIST: Token[] = [TOKENS.ETH, TOKENS.USDC, TOKENS.CFO];

export const DAY = 86_400_000;

const SCHEDULE_MS: Record<Schedule, number> = {
  daily: DAY,
  weekly: 7 * DAY,
  biweekly: 14 * DAY,
  monthly: 30 * DAY,
};

export const SCHEDULE_LABEL: Record<Schedule, string> = {
  daily: "Every day",
  weekly: "Every week",
  biweekly: "Every two weeks",
  monthly: "Every month",
};

export const RULE_KIND_META: Record<RuleKind, { label: string; blurb: string }> = {
  sweep: { label: "Savings sweep", blurb: "Move a share of your balance into the savings vault on a schedule." },
  bill: { label: "Bill pay", blurb: "Pay a recurring bill to a fixed address, on time, every time." },
  dca: { label: "DCA buy", blurb: "Convert a fixed USDC amount into ETH at a steady cadence." },
};

export function uid(prefix = "id"): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

export function fakeHash(seed?: string): string {
  const alphabet = "0123456789abcdef";
  let s = "0x";
  let x = seed ? hashStr(seed) : Math.floor(Math.random() * 2 ** 31);
  for (let i = 0; i < 64; i++) {
    x = (Math.imul(x, 1103515245) + 12345) & 0x7fffffff;
    s += alphabet[(x >>> 13) & 15];
  }
  return s;
}

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function shortAddr(a: string, n = 4): string {
  if (!a) return "";
  if (a.endsWith(".eth")) return a;
  return `${a.slice(0, 2 + n)}…${a.slice(-n)}`;
}

export function isAddressLike(v: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(v.trim()) || /^[a-z0-9-]{3,}\.eth$/i.test(v.trim());
}

export const fmtUsd = (n: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);

export const fmtUsdCompact = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);

export const fmtAmount = (n: number, symbol: TokenSymbol) => {
  const d = TOKENS[symbol].decimals;
  return `${new Intl.NumberFormat("en-US", { minimumFractionDigits: symbol === "ETH" ? 2 : 2, maximumFractionDigits: d }).format(n)} ${symbol}`;
};

export const usdOf = (symbol: TokenSymbol, amount: number) => amount * TOKENS[symbol].price;

export function totalUsd(balances: Record<TokenSymbol, number>): number {
  return (Object.keys(balances) as TokenSymbol[]).reduce((s, k) => s + usdOf(k, balances[k]), 0);
}

// ---------------------------------------------------------------------------
// Seed data
// ---------------------------------------------------------------------------

interface SeedTx {
  daysAgo: number;
  kind: TxKind;
  token: TokenSymbol;
  amount: number;
  counterparty: string;
  note: string;
  category: string;
  automated?: boolean;
  ruleKey?: "sweep" | "rent" | "dca";
}

const SEED_TXS: SeedTx[] = [
  { daysAgo: 29, kind: "receive", token: "USDC", amount: 4200, counterparty: "Northwind Labs", note: "Salary · November", category: "Income" },
  { daysAgo: 29, kind: "sweep", token: "USDC", amount: -420, counterparty: "Savings vault", note: "10% salary sweep", category: "Savings", automated: true, ruleKey: "sweep" },
  { daysAgo: 28, kind: "bill", token: "USDC", amount: -1450, counterparty: "0x9bC4…f1a7", note: "Rent · Unit 4B", category: "Housing", automated: true, ruleKey: "rent" },
  { daysAgo: 27, kind: "send", token: "USDC", amount: -62.4, counterparty: "amara.eth", note: "Dinner split", category: "Food" },
  { daysAgo: 26, kind: "dca", token: "USDC", amount: -150, counterparty: "Uniswap v3", note: "Weekly ETH buy", category: "Investing", automated: true, ruleKey: "dca" },
  { daysAgo: 26, kind: "dca", token: "ETH", amount: 0.0451, counterparty: "Uniswap v3", note: "Weekly ETH buy", category: "Investing", automated: true, ruleKey: "dca" },
  { daysAgo: 24, kind: "send", token: "USDC", amount: -38.9, counterparty: "0x2fA1…c09e", note: "Groceries", category: "Food" },
  { daysAgo: 23, kind: "bill", token: "USDC", amount: -14.99, counterparty: "0x51aa…7b3d", note: "Streaming subscription", category: "Subscriptions" },
  { daysAgo: 22, kind: "send", token: "ETH", amount: -0.12, counterparty: "kofi.eth", note: "Freelance design work", category: "Services" },
  { daysAgo: 21, kind: "receive", token: "CFO", amount: 1250, counterparty: "CFO.ai rewards", note: "Autopilot streak reward", category: "Rewards" },
  { daysAgo: 19, kind: "dca", token: "USDC", amount: -150, counterparty: "Uniswap v3", note: "Weekly ETH buy", category: "Investing", automated: true, ruleKey: "dca" },
  { daysAgo: 19, kind: "dca", token: "ETH", amount: 0.0462, counterparty: "Uniswap v3", note: "Weekly ETH buy", category: "Investing", automated: true, ruleKey: "dca" },
  { daysAgo: 18, kind: "send", token: "USDC", amount: -120, counterparty: "0x7d3B…e8c2", note: "Electricity", category: "Utilities" },
  { daysAgo: 17, kind: "send", token: "USDC", amount: -86.5, counterparty: "0xA0b8…4c11", note: "Groceries", category: "Food" },
  { daysAgo: 15, kind: "stake", token: "ETH", amount: -0.5, counterparty: "Lido", note: "Stake ETH · 3.4% APR", category: "Investing", automated: true },
  { daysAgo: 14, kind: "receive", token: "USDC", amount: 900, counterparty: "sora.eth", note: "Invoice #112 paid", category: "Income" },
  { daysAgo: 14, kind: "sweep", token: "USDC", amount: -90, counterparty: "Savings vault", note: "10% income sweep", category: "Savings", automated: true, ruleKey: "sweep" },
  { daysAgo: 12, kind: "dca", token: "USDC", amount: -150, counterparty: "Uniswap v3", note: "Weekly ETH buy", category: "Investing", automated: true, ruleKey: "dca" },
  { daysAgo: 12, kind: "dca", token: "ETH", amount: 0.0439, counterparty: "Uniswap v3", note: "Weekly ETH buy", category: "Investing", automated: true, ruleKey: "dca" },
  { daysAgo: 11, kind: "send", token: "USDC", amount: -45, counterparty: "0x3c9E…aa20", note: "Gym membership", category: "Health" },
  { daysAgo: 10, kind: "bill", token: "USDC", amount: -58, counterparty: "0x51aa…7b3d", note: "Mobile plan", category: "Utilities" },
  { daysAgo: 9, kind: "send", token: "USDC", amount: -210, counterparty: "amara.eth", note: "Concert tickets", category: "Entertainment" },
  { daysAgo: 8, kind: "swap", token: "CFO", amount: -400, counterparty: "Uniswap v3", note: "Swap CFO → USDC", category: "Investing" },
  { daysAgo: 8, kind: "swap", token: "USDC", amount: 166.2, counterparty: "Uniswap v3", note: "Swap CFO → USDC", category: "Investing" },
  { daysAgo: 7, kind: "send", token: "USDC", amount: -73.2, counterparty: "0xA0b8…4c11", note: "Groceries", category: "Food" },
  { daysAgo: 5, kind: "dca", token: "USDC", amount: -150, counterparty: "Uniswap v3", note: "Weekly ETH buy", category: "Investing", automated: true, ruleKey: "dca" },
  { daysAgo: 5, kind: "dca", token: "ETH", amount: 0.0441, counterparty: "Uniswap v3", note: "Weekly ETH buy", category: "Investing", automated: true, ruleKey: "dca" },
  { daysAgo: 4, kind: "receive", token: "ETH", amount: 0.0172, counterparty: "Lido", note: "Staking rewards", category: "Rewards" },
  { daysAgo: 3, kind: "send", token: "USDC", amount: -29.5, counterparty: "0x2fA1…c09e", note: "Coffee & lunch", category: "Food" },
  { daysAgo: 2, kind: "send", token: "USDC", amount: -340, counterparty: "0x8E17…30bd", note: "Flight · LIS", category: "Travel" },
  { daysAgo: 1, kind: "receive", token: "USDC", amount: 250, counterparty: "kofi.eth", note: "Refund", category: "Income" },
];

export function createSeedState(now = Date.now()): WalletState {
  const createdAt = now - 30 * DAY;
  const rules: Rule[] = [
    {
      id: "rule_sweep",
      kind: "sweep",
      name: "Salary savings sweep",
      token: "USDC",
      amount: 10,
      schedule: "monthly",
      target: "Savings vault",
      active: true,
      nextRun: now + 1 * DAY,
      lastRun: now - 14 * DAY,
      runs: 2,
      createdAt,
    },
    {
      id: "rule_rent",
      kind: "bill",
      name: "Rent · Unit 4B",
      token: "USDC",
      amount: 1450,
      schedule: "monthly",
      target: "0x9bC4a1e07D2f5B6c8E9a0F3d4c5B6a7E8F9a0f1a7",
      active: true,
      nextRun: now + 2 * DAY,
      lastRun: now - 28 * DAY,
      runs: 6,
      createdAt,
    },
    {
      id: "rule_dca",
      kind: "dca",
      name: "Weekly ETH accumulation",
      token: "USDC",
      amount: 150,
      schedule: "weekly",
      target: "ETH via Uniswap v3",
      active: true,
      nextRun: now + 2 * DAY,
      lastRun: now - 5 * DAY,
      runs: 11,
      createdAt,
    },
  ];
  const ruleIds = { sweep: "rule_sweep", rent: "rule_rent", dca: "rule_dca" } as const;

  const txs: Tx[] = SEED_TXS.map((s, i) => {
    const timestamp = now - s.daysAgo * DAY - ((i * 7919) % 36_000_000);
    return {
      id: `seed_${i}`,
      hash: fakeHash(`seed_${i}`),
      kind: s.kind,
      token: s.token,
      amount: s.amount,
      usd: Math.abs(s.amount) * TOKENS[s.token].price,
      counterparty: s.counterparty,
      note: s.note,
      category: s.category,
      timestamp,
      status: "confirmed" as const,
      automated: !!s.automated,
      ruleId: s.ruleKey ? ruleIds[s.ruleKey] : undefined,
    };
  }).sort((a, b) => b.timestamp - a.timestamp);

  return {
    version: 1,
    mode: "simulated",
    address: DEMO_ADDRESS,
    balances: { ETH: 1.8427, USDC: 2318.65, CFO: 850 },
    txs,
    rules,
    savingsVault: 1860,
    stakedEth: 0.5,
    riskLevel: "balanced",
    monthlyBudget: 3200,
    createdAt,
  };
}

// ---------------------------------------------------------------------------
// Persistence
// ---------------------------------------------------------------------------

export function loadState(): WalletState {
  if (typeof window === "undefined") return createSeedState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WalletState;
      if (parsed && parsed.version === 1 && parsed.balances && Array.isArray(parsed.txs)) return parsed;
    }
  } catch {
    /* corrupt storage: fall through to seed */
  }
  return createSeedState();
}

export function saveState(state: WalletState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* quota or private mode: ignore */
  }
}

// ---------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------

export function nextRunAfter(from: number, schedule: Schedule): number {
  return from + SCHEDULE_MS[schedule];
}

/** Execute a rule once against the given state. Returns the new state and the txs it produced. */
export function executeRule(state: WalletState, rule: Rule, at = Date.now()): { state: WalletState; txs: Tx[]; skipped?: string } {
  const balances = { ...state.balances };
  const produced: Tx[] = [];
  const base = {
    status: "confirmed" as const,
    automated: true,
    ruleId: rule.id,
    timestamp: at,
  };

  if (rule.kind === "sweep") {
    const amt = Math.round(balances.USDC * (rule.amount / 100) * 100) / 100;
    if (amt < 1) return { state, txs: [], skipped: "Balance too small to sweep." };
    balances.USDC -= amt;
    produced.push({
      ...base,
      id: uid("tx"),
      hash: fakeHash(),
      kind: "sweep",
      token: "USDC",
      amount: -amt,
      usd: amt,
      counterparty: "Savings vault",
      note: `${rule.amount}% savings sweep`,
      category: "Savings",
    });
    const next = { ...state, balances, savingsVault: state.savingsVault + amt };
    return { state: finalize(next, rule, produced, at), txs: produced };
  }

  if (rule.kind === "bill") {
    if (balances[rule.token] < rule.amount) return { state, txs: [], skipped: `Insufficient ${rule.token} for ${rule.name}.` };
    balances[rule.token] -= rule.amount;
    produced.push({
      ...base,
      id: uid("tx"),
      hash: fakeHash(),
      kind: "bill",
      token: rule.token,
      amount: -rule.amount,
      usd: usdOf(rule.token, rule.amount),
      counterparty: shortAddr(rule.target),
      note: rule.name,
      category: "Bills",
    });
    return { state: finalize({ ...state, balances }, rule, produced, at), txs: produced };
  }

  // dca: USDC -> ETH
  if (balances.USDC < rule.amount) return { state, txs: [], skipped: `Insufficient USDC for ${rule.name}.` };
  const slippage = 1 - 0.003;
  const eth = Math.round(((rule.amount * slippage) / TOKENS.ETH.price) * 1e6) / 1e6;
  balances.USDC -= rule.amount;
  balances.ETH += eth;
  const outId = uid("tx");
  produced.push(
    {
      ...base,
      id: outId,
      hash: fakeHash(),
      kind: "dca",
      token: "USDC",
      amount: -rule.amount,
      usd: rule.amount,
      counterparty: "Uniswap v3",
      note: rule.name,
      category: "Investing",
    },
    {
      ...base,
      id: uid("tx"),
      hash: fakeHash(),
      kind: "dca",
      token: "ETH",
      amount: eth,
      usd: rule.amount * slippage,
      counterparty: "Uniswap v3",
      note: rule.name,
      category: "Investing",
      timestamp: at + 1,
    },
  );
  return { state: finalize({ ...state, balances }, rule, produced, at), txs: produced };
}

function finalize(state: WalletState, rule: Rule, produced: Tx[], at: number): WalletState {
  return {
    ...state,
    txs: [...produced, ...state.txs].sort((a, b) => b.timestamp - a.timestamp),
    rules: state.rules.map((r) =>
      r.id === rule.id ? { ...r, lastRun: at, runs: r.runs + 1, nextRun: nextRunAfter(Math.max(at, r.nextRun), r.schedule) } : r,
    ),
  };
}

/** Run every active rule whose nextRun is in the past (used on load so returning visitors see autopilot activity). */
export function runDueRules(state: WalletState, now = Date.now()): { state: WalletState; ran: number } {
  let s = state;
  let ran = 0;
  for (const rule of state.rules) {
    if (!rule.active) continue;
    let guard = 0;
    let current = s.rules.find((r) => r.id === rule.id)!;
    while (current.nextRun <= now && guard < 12) {
      const res = executeRule(s, current, current.nextRun);
      if (res.skipped) {
        s = { ...s, rules: s.rules.map((r) => (r.id === rule.id ? { ...r, nextRun: nextRunAfter(r.nextRun, r.schedule) } : r)) };
      } else {
        s = res.state;
        ran += 1;
      }
      current = s.rules.find((r) => r.id === rule.id)!;
      guard++;
    }
  }
  return { state: s, ran };
}

// ---------------------------------------------------------------------------
// Portfolio series (derived from tx history + a deterministic price walk)
// ---------------------------------------------------------------------------

export interface PortfolioPoint {
  t: number;
  label: string;
  total: number;
  ETH: number;
  USDC: number;
  CFO: number;
}

function priceSeries(symbol: TokenSymbol, days: number): number[] {
  const end = TOKENS[symbol].price;
  const vol = symbol === "ETH" ? 0.021 : symbol === "CFO" ? 0.034 : 0.0004;
  let x = hashStr(symbol) || 1;
  const steps: number[] = [];
  for (let i = 0; i < days; i++) {
    x = (Math.imul(x, 1103515245) + 12345) & 0x7fffffff;
    const r = (x / 0x7fffffff - 0.5) * 2;
    steps.push(r * vol);
  }
  // build backwards from the current price so the series ends exactly at `end`
  const out = new Array<number>(days + 1);
  out[days] = end;
  for (let i = days - 1; i >= 0; i--) out[i] = out[i + 1] / (1 + steps[i]);
  return out;
}

export function portfolioSeries(state: WalletState, days = 30, now = Date.now()): PortfolioPoint[] {
  const prices = { ETH: priceSeries("ETH", days), USDC: priceSeries("USDC", days), CFO: priceSeries("CFO", days) };
  const points: PortfolioPoint[] = [];
  for (let d = days; d >= 0; d--) {
    const t = now - d * DAY;
    const bal = { ...state.balances };
    for (const tx of state.txs) if (tx.timestamp > t) bal[tx.token] -= tx.amount; // un-apply later txs
    const idx = days - d;
    const ETH = Math.max(0, bal.ETH) * prices.ETH[idx];
    const USDC = Math.max(0, bal.USDC) * prices.USDC[idx];
    const CFO = Math.max(0, bal.CFO) * prices.CFO[idx];
    points.push({
      t,
      label: new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      total: ETH + USDC + CFO,
      ETH,
      USDC,
      CFO,
    });
  }
  return points;
}

// ---------------------------------------------------------------------------
// Analytics helpers used by the assistant and the dashboard
// ---------------------------------------------------------------------------

export function spendingByCategory(txs: Tx[], sinceMs: number): { category: string; usd: number }[] {
  const m = new Map<string, number>();
  for (const tx of txs) {
    if (tx.timestamp < sinceMs) continue;
    if (tx.amount >= 0) continue;
    if (tx.kind === "swap" || tx.kind === "dca" || tx.kind === "sweep" || tx.kind === "stake") continue;
    m.set(tx.category, (m.get(tx.category) ?? 0) + tx.usd);
  }
  return [...m.entries()].map(([category, usd]) => ({ category, usd })).sort((a, b) => b.usd - a.usd);
}

export function flows(txs: Tx[], sinceMs: number) {
  let inflow = 0;
  let outflow = 0;
  let invested = 0;
  let saved = 0;
  for (const tx of txs) {
    if (tx.timestamp < sinceMs) continue;
    if (tx.kind === "swap") continue;
    if (tx.kind === "dca") {
      if (tx.amount < 0) invested += tx.usd;
      continue;
    }
    if (tx.kind === "stake") {
      invested += tx.usd;
      continue;
    }
    if (tx.kind === "sweep") {
      saved += tx.usd;
      continue;
    }
    if (tx.amount > 0) inflow += tx.usd;
    else outflow += tx.usd;
  }
  return { inflow, outflow, invested, saved, net: inflow - outflow - invested - saved };
}
