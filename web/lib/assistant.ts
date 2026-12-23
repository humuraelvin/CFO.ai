import type { RuleKind, Schedule, TokenSymbol, WalletState } from "./types";
import { DAY, RULE_KIND_META, SCHEDULE_LABEL, TOKENS, flows, fmtUsd, isAddressLike, spendingByCategory, totalUsd, usdOf } from "./wallet";

export type AssistantAction =
  | { type: "send"; token: TokenSymbol; amount: number; to: string; label: string }
  | { type: "rule"; kind: RuleKind; name: string; token: TokenSymbol; amount: number; schedule: Schedule; target: string; label: string }
  | { type: "navigate"; tab: "overview" | "activity" | "autopilot"; label: string };

export interface AssistantReply {
  text: string;
  actions?: AssistantAction[];
}

export const SUGGESTED_PROMPTS = [
  "Where did my money go this month?",
  "How is my portfolio doing?",
  "Send 25 USDC to amara.eth",
  "Save 15% of my income every month",
  "What bills are coming up?",
  "Should I buy more ETH?",
];

const tokenFromWord = (w: string): TokenSymbol | null => {
  const u = w.toUpperCase();
  if (u === "ETH" || u === "ETHER") return "ETH";
  if (u === "USDC" || u === "USD" || u === "DOLLARS" || u === "$") return "USDC";
  if (u === "CFO") return "CFO";
  return null;
};

const scheduleFromText = (t: string): Schedule => {
  if (/\b(daily|every day|each day)\b/.test(t)) return "daily";
  if (/\b(biweekly|every two weeks|every 2 weeks|fortnight)/.test(t)) return "biweekly";
  if (/\b(weekly|every week|each week)\b/.test(t)) return "weekly";
  return "monthly";
};

export function answer(input: string, state: WalletState, now = Date.now()): AssistantReply {
  const t = input.trim().toLowerCase();
  const since30 = now - 30 * DAY;
  const total = totalUsd(state.balances);

  if (!t) return { text: "Ask me about your spending, your portfolio, or tell me to move money. I act on the data in this wallet." };

  // --- Send intent: "send 25 usdc to amara.eth" / "pay 0.1 eth to 0x..." -------------------------------
  const sendMatch = t.match(/\b(send|pay|transfer)\s+\$?([\d.,]+)\s*(eth|ether|usdc|usd|dollars|cfo)?\s*(?:to|->)\s*([a-z0-9.\-]+)/i);
  if (sendMatch) {
    const amount = parseFloat(sendMatch[2].replace(/,/g, ""));
    const token = tokenFromWord(sendMatch[3] ?? "usdc") ?? "USDC";
    const to = sendMatch[4];
    if (!isAddressLike(to)) {
      return { text: `I can prepare that, but "${to}" does not look like a valid address or ENS name. Try a 0x address or something like amara.eth.` };
    }
    if (!(amount > 0)) return { text: "The amount has to be a positive number." };
    if (state.balances[token] < amount) {
      return {
        text: `You only hold ${state.balances[token].toFixed(TOKENS[token].decimals)} ${token}, so ${amount} ${token} would not clear. Want to send a smaller amount, or swap first?`,
      };
    }
    const usd = usdOf(token, amount);
    const after = state.balances[token] - amount;
    return {
      text: `Ready: ${amount} ${token} (${fmtUsd(usd)}) to ${to}. Estimated network fee ≈ $0.42. After this you would hold ${after.toFixed(TOKENS[token].decimals)} ${token}. I will ask you to confirm before anything moves.`,
      actions: [{ type: "send", token, amount, to, label: `Review & send ${amount} ${token}` }],
    };
  }

  // --- Savings sweep rule intent ---------------------------------------------------------------------
  const sweepMatch = t.match(/\b(save|sweep|put away|set aside)\s+(\d{1,2})\s*%/);
  if (sweepMatch) {
    const pct = Math.min(90, Math.max(1, parseInt(sweepMatch[2], 10)));
    const schedule = scheduleFromText(t);
    const est = (state.balances.USDC * pct) / 100;
    return {
      text: `I can create a savings sweep that moves ${pct}% of your USDC balance into the vault ${SCHEDULE_LABEL[schedule].toLowerCase()}. On today's balance that is about ${fmtUsd(est)} per run. Your vault already holds ${fmtUsd(state.savingsVault)}.`,
      actions: [
        { type: "rule", kind: "sweep", name: `${pct}% savings sweep`, token: "USDC", amount: pct, schedule, target: "Savings vault", label: `Create ${pct}% sweep` },
      ],
    };
  }

  // --- DCA rule intent -------------------------------------------------------------------------------
  const dcaMatch = t.match(/\b(dca|buy|accumulate|invest)\s+\$?([\d.,]+)\s*(usdc|usd|dollars)?\s*(?:of|in|into|worth of)?\s*(eth|ether)/);
  if (dcaMatch) {
    const amount = parseFloat(dcaMatch[2].replace(/,/g, ""));
    const schedule = scheduleFromText(t);
    return {
      text: `A ${SCHEDULE_LABEL[schedule].toLowerCase()} ETH buy of ${fmtUsd(amount)} would accumulate roughly ${((amount / TOKENS.ETH.price) * (schedule === "weekly" ? 52 : schedule === "daily" ? 365 : schedule === "biweekly" ? 26 : 12)).toFixed(3)} ETH per year at today's price (${fmtUsd(TOKENS.ETH.price)}). Steady buys smooth out volatility; I will route each one through Uniswap v3 with 0.3% max slippage.`,
      actions: [{ type: "rule", kind: "dca", name: `${SCHEDULE_LABEL[schedule]} ETH buy`, token: "USDC", amount, schedule, target: "ETH via Uniswap v3", label: `Create ${fmtUsd(amount)} DCA` }],
    };
  }

  // --- Spending ----------------------------------------------------------------------------------------
  if (/\b(spend|spent|spending|where did|money go|expenses?|outflow|burn)\b/.test(t)) {
    const cats = spendingByCategory(state.txs, since30);
    const f = flows(state.txs, since30);
    const top = cats.slice(0, 4);
    const pct = state.monthlyBudget ? Math.round((f.outflow / state.monthlyBudget) * 100) : 0;
    const lines = top.map((c) => `• ${c.category}: ${fmtUsd(c.usd)} (${Math.round((c.usd / Math.max(1, f.outflow)) * 100)}%)`).join("\n");
    const biggest = top[0];
    let advice = "";
    if (biggest && biggest.category === "Housing") advice = "Housing dominates, which is normal; the discretionary categories are where a sweep would bite least.";
    else if (biggest) advice = `${biggest.category} is your largest discretionary line. A 10% cut there frees ${fmtUsd(biggest.usd * 0.1)} a month.`;
    return {
      text: `In the last 30 days you spent ${fmtUsd(f.outflow)} across ${cats.length} categories, ${pct}% of your ${fmtUsd(state.monthlyBudget, 0)} budget. Top lines:\n${lines}\n\nYou also moved ${fmtUsd(f.saved)} into savings and ${fmtUsd(f.invested)} into ETH and staking on autopilot. ${advice}`,
      actions: [{ type: "navigate", tab: "activity", label: "Open activity" }],
    };
  }

  // --- Bills / upcoming --------------------------------------------------------------------------------
  if (/\b(bills?|upcoming|due|next payment|scheduled|rent)\b/.test(t)) {
    const upcoming = state.rules
      .filter((r) => r.active)
      .sort((a, b) => a.nextRun - b.nextRun)
      .slice(0, 4);
    if (upcoming.length === 0) return { text: "Nothing is scheduled. Create a bill-pay or DCA rule in Autopilot and I will run it for you.", actions: [{ type: "navigate", tab: "autopilot", label: "Open autopilot" }] };
    const lines = upcoming
      .map((r) => {
        const days = Math.max(0, Math.round((r.nextRun - now) / DAY));
        const when = days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`;
        const amt = r.kind === "sweep" ? `${r.amount}% of USDC` : `${r.amount} ${r.token}`;
        return `• ${r.name}: ${amt}, ${when}`;
      })
      .join("\n");
    const committed = upcoming.filter((r) => r.kind !== "sweep").reduce((s, r) => s + usdOf(r.token, r.amount), 0);
    const ok = state.balances.USDC >= committed;
    return {
      text: `Coming up on autopilot:\n${lines}\n\nThat commits ${fmtUsd(committed)} against ${fmtUsd(state.balances.USDC)} USDC on hand, so you are ${ok ? "fully covered" : "short; top up USDC or pause a rule"}.`,
      actions: [{ type: "navigate", tab: "autopilot", label: "Manage rules" }],
    };
  }

  // --- Portfolio ---------------------------------------------------------------------------------------
  if (/\b(portfolio|balance|net worth|holdings|how am i|doing|worth|assets?)\b/.test(t)) {
    const parts = (Object.keys(state.balances) as TokenSymbol[])
      .map((k) => ({ k, usd: usdOf(k, state.balances[k]) }))
      .sort((a, b) => b.usd - a.usd);
    const alloc = parts.map((p) => `${p.k} ${Math.round((p.usd / Math.max(1, total)) * 100)}%`).join(" · ");
    const ethShare = (parts.find((p) => p.k === "ETH")?.usd ?? 0) / Math.max(1, total);
    let note = "";
    if (state.riskLevel === "conservative" && ethShare > 0.5) note = "That is heavier in ETH than your conservative profile suggests; consider trimming into USDC.";
    else if (state.riskLevel === "aggressive" && ethShare < 0.5) note = "You are sitting on a lot of stablecoins for an aggressive profile; a larger DCA would put that cash to work.";
    else note = "Allocation is in line with your balanced profile.";
    return {
      text: `Your wallet holds ${fmtUsd(total)} in liquid assets (${alloc}), plus ${fmtUsd(state.savingsVault)} in the savings vault and ${state.stakedEth} ETH staked with Lido earning ~3.4%. ETH is ${TOKENS.ETH.change24h >= 0 ? "up" : "down"} ${Math.abs(TOKENS.ETH.change24h)}% today. ${note}`,
      actions: [{ type: "navigate", tab: "overview", label: "View portfolio" }],
    };
  }

  // --- Buy more ETH? -----------------------------------------------------------------------------------
  if (/\b(should i|buy more|good time|dip|eth price)\b/.test(t)) {
    const dca = state.rules.find((r) => r.kind === "dca" && r.active);
    return {
      text: dca
        ? `I would not try to time it. Your ${dca.name.toLowerCase()} already buys ${fmtUsd(dca.amount)} of ETH ${SCHEDULE_LABEL[dca.schedule].toLowerCase()}, which averages your entry. If you want more exposure, raise the amount rather than making one large buy.`
        : `Rather than a lump sum, set up a recurring buy. A weekly ${fmtUsd(100)} DCA at today's ${fmtUsd(TOKENS.ETH.price)} builds about ${(5200 / TOKENS.ETH.price).toFixed(2)} ETH a year without timing risk.`,
      actions: dca ? [{ type: "navigate", tab: "autopilot", label: "Adjust DCA" }] : [{ type: "rule", kind: "dca", name: "Weekly ETH buy", token: "USDC", amount: 100, schedule: "weekly", target: "ETH via Uniswap v3", label: "Create weekly $100 DCA" }],
    };
  }

  // --- Savings / vault --------------------------------------------------------------------------------
  if (/\b(savings?|vault|emergency|runway)\b/.test(t)) {
    const f = flows(state.txs, since30);
    const months = f.outflow > 0 ? (state.savingsVault + state.balances.USDC) / f.outflow : 0;
    return {
      text: `Your vault holds ${fmtUsd(state.savingsVault)}. With ${fmtUsd(state.balances.USDC)} USDC on hand and a 30-day burn of ${fmtUsd(f.outflow)}, that is ${months.toFixed(1)} months of runway. Most advisers suggest 3 to 6; want me to raise the sweep?`,
      actions: [{ type: "rule", kind: "sweep", name: "15% savings sweep", token: "USDC", amount: 15, schedule: "monthly", target: "Savings vault", label: "Create 15% monthly sweep" }],
    };
  }

  // --- Autopilot overview ------------------------------------------------------------------------------
  if (/\b(autopilot|rules?|automation|automate)\b/.test(t)) {
    const active = state.rules.filter((r) => r.active);
    const runs = state.rules.reduce((s, r) => s + r.runs, 0);
    return {
      text: `${active.length} of ${state.rules.length} rules are active and they have executed ${runs} times onchain. Rule types available: ${(Object.keys(RULE_KIND_META) as RuleKind[]).map((k) => RULE_KIND_META[k].label.toLowerCase()).join(", ")}. Tell me something like "save 10% every month" or "buy 50 USDC of ETH weekly".`,
      actions: [{ type: "navigate", tab: "autopilot", label: "Open autopilot" }],
    };
  }

  // --- Risk --------------------------------------------------------------------------------------------
  if (/\b(risk|profile|conservative|aggressive|balanced)\b/.test(t)) {
    return {
      text: `Your risk profile is ${state.riskLevel}. It shapes what I recommend: conservative keeps most value in USDC and the vault, balanced targets roughly half ETH, aggressive leans into ETH and staking. Change it from the header menu any time.`,
    };
  }

  // --- Greetings / help ------------------------------------------------------------------------------
  if (/^(hi|hello|hey|yo|help|what can you do)\b/.test(t)) {
    return {
      text: `Hi. I am your CFO. I read this wallet's balances, history and autopilot rules and turn them into plain answers and actions. Try "where did my money go", "send 25 USDC to amara.eth", or "save 10% every month".`,
    };
  }

  return {
    text: `I did not catch an action in that. I can explain your spending, portfolio and upcoming bills, move funds ("send 0.1 ETH to kofi.eth"), or set up autopilot rules ("save 10% monthly", "buy 50 USDC of ETH weekly").`,
  };
}
