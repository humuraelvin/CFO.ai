"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import type { TokenSymbol } from "@/lib/types";
import { useWallet } from "@/lib/store";
import { TOKEN_LIST } from "@/lib/wallet";
import { Button, Modal, Select } from "./ui";

/** Deterministic 7x7 identicon so the address has a visual fingerprint without a QR library. */
function Identicon({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const out: boolean[] = [];
    for (let y = 0; y < 7; y++) {
      const row: boolean[] = [];
      for (let x = 0; x < 4; x++) {
        h = (Math.imul(h, 1103515245) + 12345) & 0x7fffffff;
        row.push(h % 3 !== 0);
      }
      out.push(...row, row[2], row[1], row[0]);
    }
    return out;
  }, [seed]);
  return (
    <svg viewBox="0 0 7 7" width={112} height={112} className="rounded-xl border border-line bg-black/30 p-2" aria-hidden>
      {cells.map((on, i) => on && <rect key={i} x={i % 7} y={Math.floor(i / 7)} width={1} height={1} fill="#7cf5c0" />)}
    </svg>
  );
}

export function ReceiveModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, connected, simulateIncoming } = useWallet();
  const address = connected?.address ?? state.address;
  const [copied, setCopied] = useState(false);
  const [token, setToken] = useState<TokenSymbol>("USDC");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  };

  const simulate = () => {
    const amount = token === "ETH" ? 0.05 : token === "USDC" ? 120 : 300;
    simulateIncoming(token, amount, "sora.eth");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Receive">
      <div className="flex flex-col items-center gap-4 text-center">
        <Identicon seed={address} />
        <div className="w-full">
          <div className="text-xs text-dim">Your {connected ? "connected" : "simulated"} address on Base</div>
          <div className="mt-1 break-all rounded-xl border border-line bg-black/20 px-3 py-2 font-mono text-xs text-muted">{address}</div>
        </div>
        <Button variant="secondary" onClick={copy} className="w-full">
          {copied ? (
            <>
              <Check className="size-4 text-accent" /> Copied
            </>
          ) : (
            <>
              <Copy className="size-4" /> Copy address
            </>
          )}
        </Button>
        <div className="w-full border-t border-line pt-4 text-left">
          <div className="text-xs font-medium text-muted">Demo helper</div>
          <p className="mt-1 text-xs text-dim">Nothing can reach a simulated wallet, so simulate an incoming transfer to see balances and history update.</p>
          <div className="mt-3 flex gap-2">
            <Select value={token} onChange={(e) => setToken(e.target.value as TokenSymbol)} className="h-10 w-28">
              {TOKEN_LIST.map((t) => (
                <option key={t.symbol} value={t.symbol}>
                  {t.symbol}
                </option>
              ))}
            </Select>
            <Button variant="primary" onClick={simulate} className="flex-1">
              Simulate deposit
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
