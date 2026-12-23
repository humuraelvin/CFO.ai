"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Rule, RuleKind, Schedule, TokenSymbol, Tx, WalletState } from "./types";
import {
  createSeedState,
  executeRule,
  fakeHash,
  loadState,
  nextRunAfter,
  runDueRules,
  saveState,
  shortAddr,
  uid,
  usdOf,
} from "./wallet";

export interface Toast {
  id: string;
  title: string;
  body?: string;
  tone: "success" | "info" | "warn";
}

interface EthereumProvider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
}

declare global {
  interface Window {
    ethereum?: EthereumProvider;
  }
}

export interface ConnectedInfo {
  address: string;
  chainId: number;
  ethBalance: number;
}

export interface SendInput {
  token: TokenSymbol;
  amount: number;
  to: string;
  note: string;
}

export interface RuleInput {
  kind: RuleKind;
  name: string;
  token: TokenSymbol;
  amount: number;
  schedule: Schedule;
  target: string;
}

interface WalletContextValue {
  state: WalletState;
  hydrated: boolean;
  connected: ConnectedInfo | null;
  hasProvider: boolean;
  toasts: Toast[];
  dismissToast: (id: string) => void;
  notify: (t: Omit<Toast, "id">) => void;
  send: (input: SendInput) => Tx;
  simulateIncoming: (token: TokenSymbol, amount: number, from: string) => Tx;
  createRule: (input: RuleInput) => Rule;
  toggleRule: (id: string) => void;
  deleteRule: (id: string) => void;
  runRuleNow: (id: string) => { ok: boolean; message: string };
  setRisk: (risk: WalletState["riskLevel"]) => void;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  resetDemo: () => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<WalletState>(() => createSeedState(0));
  const [hydrated, setHydrated] = useState(false);
  const [connected, setConnected] = useState<ConnectedInfo | null>(null);
  const [hasProvider, setHasProvider] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const stateRef = useRef(state);
  stateRef.current = state;

  const notify = useCallback((t: Omit<Toast, "id">) => {
    const id = uid("toast");
    setToasts((prev) => [...prev, { ...t, id }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 5200);
  }, []);

  const dismissToast = useCallback((id: string) => setToasts((prev) => prev.filter((x) => x.id !== id)), []);

  // Hydrate from localStorage after mount, then run any autopilot rules that came due while away.
  useEffect(() => {
    const loaded = loadState();
    const { state: next, ran } = runDueRules(loaded);
    setState(next);
    setHydrated(true);
    setHasProvider(typeof window !== "undefined" && !!window.ethereum);
    if (ran > 0) {
      window.setTimeout(
        () =>
          notify({
            tone: "info",
            title: `Autopilot ran ${ran} rule${ran === 1 ? "" : "s"} while you were away`,
            body: "See Activity for the details.",
          }),
        400,
      );
    }
  }, [notify]);

  useEffect(() => {
    if (hydrated) saveState(state);
  }, [state, hydrated]);

  const commit = useCallback((updater: (s: WalletState) => WalletState) => {
    setState((s) => updater(s));
  }, []);

  const send = useCallback(
    (input: SendInput): Tx => {
      const tx: Tx = {
        id: uid("tx"),
        hash: fakeHash(),
        kind: "send",
        token: input.token,
        amount: -input.amount,
        usd: usdOf(input.token, input.amount),
        counterparty: shortAddr(input.to),
        note: input.note || "Transfer",
        category: "Transfers",
        timestamp: Date.now(),
        status: "pending",
        automated: false,
      };
      commit((s) => ({
        ...s,
        balances: { ...s.balances, [input.token]: s.balances[input.token] - input.amount },
        txs: [tx, ...s.txs],
      }));
      // Confirm after a short, realistic delay.
      window.setTimeout(() => {
        commit((s) => ({ ...s, txs: s.txs.map((t) => (t.id === tx.id ? { ...t, status: "confirmed" } : t)) }));
        notify({ tone: "success", title: "Transfer confirmed", body: `${input.amount} ${input.token} to ${shortAddr(input.to)}` });
      }, 2400);
      return tx;
    },
    [commit, notify],
  );

  const simulateIncoming = useCallback(
    (token: TokenSymbol, amount: number, from: string): Tx => {
      const tx: Tx = {
        id: uid("tx"),
        hash: fakeHash(),
        kind: "receive",
        token,
        amount,
        usd: usdOf(token, amount),
        counterparty: from,
        note: "Incoming transfer",
        category: "Income",
        timestamp: Date.now(),
        status: "confirmed",
        automated: false,
      };
      commit((s) => ({ ...s, balances: { ...s.balances, [token]: s.balances[token] + amount }, txs: [tx, ...s.txs] }));
      notify({ tone: "success", title: "Funds received", body: `+${amount} ${token} from ${from}` });
      return tx;
    },
    [commit, notify],
  );

  const createRule = useCallback(
    (input: RuleInput): Rule => {
      const now = Date.now();
      const rule: Rule = {
        id: uid("rule"),
        ...input,
        active: true,
        nextRun: nextRunAfter(now, input.schedule),
        runs: 0,
        createdAt: now,
      };
      commit((s) => ({ ...s, rules: [rule, ...s.rules] }));
      notify({ tone: "success", title: "Autopilot rule created", body: rule.name });
      return rule;
    },
    [commit, notify],
  );

  const toggleRule = useCallback(
    (id: string) => {
      commit((s) => ({ ...s, rules: s.rules.map((r) => (r.id === id ? { ...r, active: !r.active } : r)) }));
    },
    [commit],
  );

  const deleteRule = useCallback(
    (id: string) => {
      commit((s) => ({ ...s, rules: s.rules.filter((r) => r.id !== id) }));
      notify({ tone: "info", title: "Rule removed" });
    },
    [commit, notify],
  );

  const runRuleNow = useCallback(
    (id: string) => {
      const s = stateRef.current;
      const rule = s.rules.find((r) => r.id === id);
      if (!rule) return { ok: false, message: "Rule not found." };
      const res = executeRule(s, rule, Date.now());
      if (res.skipped) {
        notify({ tone: "warn", title: "Rule skipped", body: res.skipped });
        return { ok: false, message: res.skipped };
      }
      setState(res.state);
      notify({ tone: "success", title: `${rule.name} executed`, body: `${res.txs.length} transaction${res.txs.length === 1 ? "" : "s"} confirmed onchain.` });
      return { ok: true, message: "Executed." };
    },
    [notify],
  );

  const setRisk = useCallback((riskLevel: WalletState["riskLevel"]) => commit((s) => ({ ...s, riskLevel })), [commit]);

  const connectWallet = useCallback(async () => {
    const eth = window.ethereum;
    if (!eth) {
      notify({ tone: "warn", title: "No wallet detected", body: "Install MetaMask or another EIP-1193 wallet to connect. Simulated mode keeps working." });
      return;
    }
    try {
      const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[];
      const address = accounts?.[0];
      if (!address) throw new Error("No account returned");
      const chainHex = (await eth.request({ method: "eth_chainId" })) as string;
      const balHex = (await eth.request({ method: "eth_getBalance", params: [address, "latest"] })) as string;
      const ethBalance = Number(BigInt(balHex)) / 1e18;
      setConnected({ address, chainId: parseInt(chainHex, 16), ethBalance });
      commit((s) => ({ ...s, mode: "connected" }));
      notify({ tone: "success", title: "Wallet connected", body: `${shortAddr(address)} · read-only` });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Connection rejected";
      notify({ tone: "warn", title: "Could not connect", body: message });
    }
  }, [commit, notify]);

  const disconnectWallet = useCallback(() => {
    setConnected(null);
    commit((s) => ({ ...s, mode: "simulated" }));
    notify({ tone: "info", title: "Back to simulated wallet" });
  }, [commit, notify]);

  const resetDemo = useCallback(() => {
    const fresh = createSeedState();
    setState(fresh);
    setConnected(null);
    notify({ tone: "info", title: "Demo data reset", body: "Balances, history and rules were restored to the seed." });
  }, [notify]);

  const value = useMemo<WalletContextValue>(
    () => ({
      state,
      hydrated,
      connected,
      hasProvider,
      toasts,
      dismissToast,
      notify,
      send,
      simulateIncoming,
      createRule,
      toggleRule,
      deleteRule,
      runRuleNow,
      setRisk,
      connectWallet,
      disconnectWallet,
      resetDemo,
    }),
    [state, hydrated, connected, hasProvider, toasts, dismissToast, notify, send, simulateIncoming, createRule, toggleRule, deleteRule, runRuleNow, setRisk, connectWallet, disconnectWallet, resetDemo],
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet(): WalletContextValue {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside WalletProvider");
  return ctx;
}
