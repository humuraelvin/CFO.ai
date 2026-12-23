"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { formatDistanceToNowStrict } from "date-fns";
import { Bot, Coins, Landmark, PiggyBank, Play, Plus, Trash2 } from "lucide-react";
import type { Rule, RuleKind, Schedule, TokenSymbol } from "@/lib/types";
import { useWallet, type RuleInput } from "@/lib/store";
import { fmtUsd, isAddressLike, RULE_KIND_META, SCHEDULE_LABEL, shortAddr, usdOf } from "@/lib/wallet";
import { Badge, Button, EmptyState, Field, Input, Modal, Select, Toggle } from "./ui";

const KIND_ICON: Record<RuleKind, React.ReactNode> = {
  sweep: <PiggyBank className="size-4" />,
  bill: <Landmark className="size-4" />,
  dca: <Coins className="size-4" />,
};

export type RulePrefill = Partial<RuleInput>;

export function RuleCard({ rule, now }: { rule: Rule; now: number }) {
  const { toggleRule, deleteRule, runRuleNow } = useWallet();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const amount = rule.kind === "sweep" ? `${rule.amount}% of USDC` : `${rule.amount} ${rule.token}`;
  const usd = rule.kind === "sweep" ? null : fmtUsd(usdOf(rule.token, rule.amount));
  const next = rule.nextRun <= now ? "due now" : `in ${formatDistanceToNowStrict(rule.nextRun)}`;

  return (
    <div className={clsx("card p-4 transition-opacity sm:p-5", !rule.active && "opacity-60")}>
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-line-strong bg-white/[0.04] text-accent">{KIND_ICON[rule.kind]}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate text-sm font-medium text-fg">{rule.name}</span>
            <Badge tone={rule.active ? "accent" : "neutral"}>{rule.active ? "active" : "paused"}</Badge>
          </div>
          <div className="mt-0.5 text-xs text-muted">
            {RULE_KIND_META[rule.kind].label} · {SCHEDULE_LABEL[rule.schedule]} · {rule.kind === "bill" ? shortAddr(rule.target) : rule.target}
          </div>
        </div>
        <Toggle checked={rule.active} onChange={() => toggleRule(rule.id)} label={`${rule.active ? "Pause" : "Resume"} ${rule.name}`} />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl border border-line bg-black/20 px-3 py-2.5 text-xs">
        <div>
          <div className="text-dim">Amount</div>
          <div className="tabular mt-0.5 font-medium text-fg">{amount}</div>
          {usd && <div className="tabular text-dim">{usd}</div>}
        </div>
        <div>
          <div className="text-dim">Next run</div>
          <div className="mt-0.5 font-medium text-fg">{rule.active ? next : "paused"}</div>
        </div>
        <div>
          <div className="text-dim">Executed</div>
          <div className="tabular mt-0.5 font-medium text-fg">{rule.runs}×</div>
          {rule.lastRun && <div className="text-dim">last {formatDistanceToNowStrict(rule.lastRun, { addSuffix: true })}</div>}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <Button size="sm" variant="secondary" onClick={() => runRuleNow(rule.id)}>
          <Play className="size-3.5" /> Run now
        </Button>
        {confirmDelete ? (
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted">Remove rule?</span>
            <Button size="sm" variant="danger" onClick={() => deleteRule(rule.id)}>
              Remove
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>
              Keep
            </Button>
          </div>
        ) : (
          <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(true)} aria-label={`Remove ${rule.name}`}>
            <Trash2 className="size-3.5" /> Remove
          </Button>
        )}
      </div>
    </div>
  );
}

export function RuleModal({ open, onClose, prefill }: { open: boolean; onClose: () => void; prefill?: RulePrefill }) {
  const { createRule, state } = useWallet();
  const [kind, setKind] = useState<RuleKind>("sweep");
  const [name, setName] = useState("");
  const [token, setToken] = useState<TokenSymbol>("USDC");
  const [amount, setAmount] = useState("");
  const [schedule, setSchedule] = useState<Schedule>("monthly");
  const [target, setTarget] = useState("");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!open) return;
    setKind(prefill?.kind ?? "sweep");
    setName(prefill?.name ?? "");
    setToken(prefill?.token ?? "USDC");
    setAmount(prefill?.amount != null ? String(prefill.amount) : "");
    setSchedule(prefill?.schedule ?? "monthly");
    setTarget(prefill?.target ?? "");
    setTouched(false);
  }, [open, prefill]);

  // Sensible defaults when switching kind.
  const pickKind = (k: RuleKind) => {
    setKind(k);
    if (k === "sweep") {
      setToken("USDC");
      setTarget("Savings vault");
      if (!amount) setAmount("10");
    } else if (k === "dca") {
      setToken("USDC");
      setTarget("ETH via Uniswap v3");
      if (!amount) setAmount("100");
      setSchedule("weekly");
    } else {
      setTarget("");
    }
  };

  const amt = parseFloat(amount);
  const amountError = touched
    ? !(amt > 0)
      ? "Enter a positive amount."
      : kind === "sweep" && amt > 90
        ? "Sweep at most 90%."
        : kind !== "sweep" && amt > state.balances[token]
          ? `Exceeds your ${token} balance; the rule will skip until you top up.`
          : undefined
    : undefined;
  const targetError = touched && kind === "bill" && !isAddressLike(target) ? "Enter a 0x address or ENS name." : undefined;
  const nameError = touched && name.trim().length < 3 ? "Give the rule a name." : undefined;
  const valid = amt > 0 && name.trim().length >= 3 && (kind !== "bill" || isAddressLike(target)) && (kind !== "sweep" || amt <= 90);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!valid) return;
    createRule({
      kind,
      name: name.trim(),
      token,
      amount: amt,
      schedule,
      target: kind === "sweep" ? "Savings vault" : kind === "dca" ? "ETH via Uniswap v3" : target.trim(),
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="New autopilot rule" width="max-w-lg">
      <form className="space-y-4" onSubmit={submit}>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Rule type">
          {(Object.keys(RULE_KIND_META) as RuleKind[]).map((k) => (
            <button
              type="button"
              key={k}
              role="radio"
              aria-checked={kind === k}
              onClick={() => pickKind(k)}
              className={clsx(
                "focus-ring flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-colors",
                kind === k ? "border-accent/50 bg-accent-soft" : "border-line hover:border-line-strong",
              )}
            >
              <span className={clsx(kind === k ? "text-accent" : "text-muted")}>{KIND_ICON[k]}</span>
              <span className="text-sm font-medium text-fg">{RULE_KIND_META[k].label}</span>
            </button>
          ))}
        </div>
        <p className="-mt-1 text-xs text-dim">{RULE_KIND_META[kind].blurb}</p>

        <Field label="Name" error={nameError}>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={kind === "bill" ? "Rent" : kind === "dca" ? "Weekly ETH buy" : "Payday sweep"} maxLength={48} />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label={kind === "sweep" ? "Percent of USDC" : "Amount"} error={amountError}>
            <div className="relative">
              <Input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={kind === "sweep" ? "10" : "100"} />
              <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs text-dim">{kind === "sweep" ? "%" : token}</span>
            </div>
          </Field>
          <Field label="Schedule">
            <Select value={schedule} onChange={(e) => setSchedule(e.target.value as Schedule)}>
              {(Object.keys(SCHEDULE_LABEL) as Schedule[]).map((s) => (
                <option key={s} value={s}>
                  {SCHEDULE_LABEL[s]}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        {kind === "bill" && (
          <div className="grid grid-cols-[1fr_auto] gap-3">
            <Field label="Pay to" error={targetError}>
              <Input value={target} onChange={(e) => setTarget(e.target.value)} placeholder="0x… or landlord.eth" spellCheck={false} />
            </Field>
            <Field label="Asset">
              <Select value={token} onChange={(e) => setToken(e.target.value as TokenSymbol)} className="w-28">
                <option value="USDC">USDC</option>
                <option value="ETH">ETH</option>
                <option value="CFO">CFO</option>
              </Select>
            </Field>
          </div>
        )}

        <div className="rounded-xl border border-line bg-black/20 px-3 py-2.5 text-xs text-muted">
          <Bot className="mr-1.5 inline size-3.5 text-accent" />
          {kind === "sweep" && amt > 0 && `First run moves about ${fmtUsd((state.balances.USDC * amt) / 100)} into the vault.`}
          {kind === "dca" && amt > 0 && `Buys ${fmtUsd(amt)} of ETH ${SCHEDULE_LABEL[schedule].toLowerCase()} via Uniswap v3, 0.3% max slippage.`}
          {kind === "bill" && amt > 0 && `Pays ${amt} ${token} ${SCHEDULE_LABEL[schedule].toLowerCase()}; you get an alert before each run.`}
          {!(amt > 0) && "Every execution is signed by your agent and verifiable onchain."}
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            <Plus className="size-4" /> Create rule
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export function AutopilotPanel({ now, onCreate }: { now: number; onCreate: () => void }) {
  const { state } = useWallet();
  const active = state.rules.filter((r) => r.active).length;
  const runs = state.rules.reduce((s, r) => s + r.runs, 0);
  const sorted = [...state.rules].sort((a, b) => Number(b.active) - Number(a.active) || a.nextRun - b.nextRun);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl">Autopilot</h2>
          <p className="mt-1 text-sm text-muted">
            {active} active rule{active === 1 ? "" : "s"} · {runs} onchain executions · vault {fmtUsd(state.savingsVault)} · {state.stakedEth} ETH staked
          </p>
        </div>
        <Button variant="primary" onClick={onCreate}>
          <Plus className="size-4" /> New rule
        </Button>
      </div>
      {sorted.length === 0 ? (
        <EmptyState
          icon={<Bot className="size-5" />}
          title="No rules yet"
          body="Create a savings sweep, a recurring bill or a DCA plan and your agent will execute it on schedule."
          action={
            <Button variant="primary" onClick={onCreate}>
              <Plus className="size-4" /> Create your first rule
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {sorted.map((r) => (
            <RuleCard key={r.id} rule={r} now={now} />
          ))}
        </div>
      )}
    </div>
  );
}
