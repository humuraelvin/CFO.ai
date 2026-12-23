"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import type { TokenSymbol, Tx } from "@/lib/types";
import { useWallet } from "@/lib/store";
import { fmtUsd, isAddressLike, shortAddr, TOKEN_LIST, TOKENS, usdOf } from "@/lib/wallet";
import { Button, Field, Input, Modal, Select } from "./ui";

export interface SendPrefill {
  token?: TokenSymbol;
  amount?: number;
  to?: string;
  note?: string;
}

const FEE_USD = 0.42;

export function SendModal({ open, onClose, prefill }: { open: boolean; onClose: () => void; prefill?: SendPrefill }) {
  const { state, send } = useWallet();
  const [step, setStep] = useState<"form" | "review" | "sending" | "done">("form");
  const [token, setToken] = useState<TokenSymbol>("USDC");
  const [amount, setAmount] = useState("");
  const [to, setTo] = useState("");
  const [note, setNote] = useState("");
  const [tx, setTx] = useState<Tx | null>(null);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (open) {
      setStep("form");
      setToken(prefill?.token ?? "USDC");
      setAmount(prefill?.amount ? String(prefill.amount) : "");
      setTo(prefill?.to ?? "");
      setNote(prefill?.note ?? "");
      setTx(null);
      setTouched(false);
    }
  }, [open, prefill]);

  const amt = parseFloat(amount);
  const balance = state.balances[token];
  const amountError = touched ? (!(amt > 0) ? "Enter an amount greater than zero." : amt > balance ? `You only hold ${balance.toFixed(TOKENS[token].decimals)} ${token}.` : undefined) : undefined;
  const toError = touched && !isAddressLike(to) ? "Enter a 0x address or an ENS name like amara.eth." : undefined;
  const valid = amt > 0 && amt <= balance && isAddressLike(to);

  const review = () => {
    setTouched(true);
    if (valid) setStep("review");
  };

  const confirm = () => {
    setStep("sending");
    window.setTimeout(() => {
      const t = send({ token, amount: amt, to: to.trim(), note: note.trim() });
      setTx(t);
      setStep("done");
    }, 900);
  };

  return (
    <Modal open={open} onClose={onClose} title={step === "done" ? "Transfer submitted" : step === "review" ? "Review transfer" : "Send"}>
      {step === "form" && (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            review();
          }}
        >
          <div className="grid grid-cols-[1fr_auto] gap-3">
            <Field label="Amount" hint={`Balance ${balance.toLocaleString("en-US", { maximumFractionDigits: TOKENS[token].decimals })} ${token}`} error={amountError}>
              <Input
                inputMode="decimal"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                aria-invalid={!!amountError}
              />
            </Field>
            <Field label="Asset">
              <Select value={token} onChange={(e) => setToken(e.target.value as TokenSymbol)} className="w-28">
                {TOKEN_LIST.map((t) => (
                  <option key={t.symbol} value={t.symbol}>
                    {t.symbol}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="-mt-2 flex items-center justify-between text-xs text-dim">
            <span className="tabular">{amt > 0 ? `≈ ${fmtUsd(usdOf(token, amt))}` : "\u00a0"}</span>
            <div className="flex gap-1.5">
              {[25, 50, 100].map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setAmount(((balance * p) / 100).toFixed(TOKENS[token].decimals))}
                  className="focus-ring rounded-full border border-line px-2 py-0.5 text-[11px] text-muted hover:text-fg"
                >
                  {p === 100 ? "Max" : `${p}%`}
                </button>
              ))}
            </div>
          </div>
          <Field label="Recipient" error={toError}>
            <Input placeholder="0x… or name.eth" value={to} onChange={(e) => setTo(e.target.value)} aria-invalid={!!toError} spellCheck={false} />
          </Field>
          <Field label="Note" hint="optional">
            <Input placeholder="What is this for?" value={note} onChange={(e) => setNote(e.target.value)} maxLength={60} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Review <ArrowRight className="size-4" />
            </Button>
          </div>
        </form>
      )}

      {(step === "review" || step === "sending") && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-black/20 p-4">
            <div className="text-xs text-dim">You send</div>
            <div className="tabular mt-1 font-display text-3xl">
              {amt.toLocaleString("en-US", { maximumFractionDigits: TOKENS[token].decimals })} <span className="text-muted">{token}</span>
            </div>
            <div className="tabular text-sm text-muted">≈ {fmtUsd(usdOf(token, amt))}</div>
          </div>
          <dl className="space-y-2 text-sm">
            <Row k="To" v={<span className="font-mono text-xs">{to.length > 24 ? shortAddr(to, 6) : to}</span>} />
            {note && <Row k="Note" v={note} />}
            <Row k="Network" v="Base · L2" />
            <Row k="Est. fee" v={<span className="tabular">{fmtUsd(FEE_USD)}</span>} />
            <Row k="Balance after" v={<span className="tabular">{(balance - amt).toFixed(TOKENS[token].decimals)} {token}</span>} />
          </dl>
          <p className="text-xs text-dim">Simulated wallet: this transfer is recorded in your browser only. No real funds move.</p>
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="ghost" onClick={() => setStep("form")} disabled={step === "sending"}>
              Back
            </Button>
            <Button variant="primary" onClick={confirm} disabled={step === "sending"}>
              {step === "sending" ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Signing…
                </>
              ) : (
                "Confirm & send"
              )}
            </Button>
          </div>
        </div>
      )}

      {step === "done" && tx && (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-accent-soft text-accent">
            <CheckCircle2 className="size-7" />
          </div>
          <div>
            <div className="font-display text-xl">
              {amt.toLocaleString("en-US", { maximumFractionDigits: TOKENS[token].decimals })} {token} on its way
            </div>
            <p className="mt-1 text-sm text-muted">To {to.length > 24 ? shortAddr(to, 6) : to}. It will confirm in a few seconds.</p>
          </div>
          <div className="rounded-xl border border-line bg-black/20 px-3 py-2 text-left">
            <div className="text-[11px] uppercase tracking-wide text-dim">Transaction hash</div>
            <div className="truncate font-mono text-xs text-muted">{tx.hash}</div>
          </div>
          <Button variant="primary" className="w-full" onClick={onClose}>
            Done
          </Button>
        </div>
      )}
    </Modal>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted">{k}</dt>
      <dd className="text-right text-fg">{v}</dd>
    </div>
  );
}
