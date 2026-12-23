"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { ArrowUp, Bot, Sparkles } from "lucide-react";
import { answer, SUGGESTED_PROMPTS, type AssistantAction } from "@/lib/assistant";
import { useWallet } from "@/lib/store";
import { uid } from "@/lib/wallet";
import { Button } from "./ui";

interface Message {
  id: string;
  role: "user" | "cfo";
  text: string;
  actions?: AssistantAction[];
  typing?: boolean;
}

const WELCOME: Message = {
  id: "welcome",
  role: "cfo",
  text: "I am your CFO. I read this wallet's balances, history and autopilot rules and answer in plain language, then act when you say so. What do you want to know?",
};

export function Assistant({ onAction, compact = false }: { onAction: (a: AssistantAction) => void; compact?: boolean }) {
  const { state } = useWallet();
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const ask = (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    setInput("");
    setBusy(true);
    const typingId = uid("typing");
    setMessages((m) => [...m, { id: uid("u"), role: "user", text: q }, { id: typingId, role: "cfo", text: "", typing: true }]);
    const reply = answer(q, state);
    const delay = 450 + Math.min(900, reply.text.length * 4);
    window.setTimeout(() => {
      setMessages((m) => m.map((x) => (x.id === typingId ? { id: uid("c"), role: "cfo", text: reply.text, actions: reply.actions } : x)));
      setBusy(false);
      inputRef.current?.focus();
    }, delay);
  };

  const showSuggestions = messages.length <= 1;

  return (
    <div className={clsx("card flex flex-col", compact ? "h-[560px]" : "h-[calc(100dvh-14rem)] min-h-[520px]")}>
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        <span className="relative flex size-9 items-center justify-center rounded-full bg-accent-soft text-accent">
          <Bot className="size-4" />
          <span className="pulse-dot absolute -right-0.5 -top-0.5 size-2 rounded-full bg-accent" />
        </span>
        <div>
          <div className="text-sm font-medium">CFO assistant</div>
          <div className="text-xs text-dim">Reads your wallet · proposes actions · never moves funds without confirmation</div>
        </div>
      </div>

      <div ref={listRef} className="scrollbar-thin flex-1 space-y-4 overflow-y-auto px-5 py-5" role="log" aria-live="polite">
        {messages.map((m) => (
          <div key={m.id} className={clsx("flex", m.role === "user" ? "justify-end" : "justify-start")}>
            <div
              className={clsx(
                "max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                m.role === "user" ? "rounded-br-md bg-accent text-accent-ink" : "rounded-bl-md border border-line bg-black/25 text-fg",
              )}
            >
              {m.typing ? (
                <span className="flex items-center gap-1 py-1" aria-label="CFO is thinking">
                  <Dot delay="0ms" /> <Dot delay="150ms" /> <Dot delay="300ms" />
                </span>
              ) : (
                <>
                  <p className="whitespace-pre-line">{m.text}</p>
                  {m.actions && m.actions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {m.actions.map((a, i) => (
                        <Button key={i} size="sm" variant={a.type === "navigate" ? "secondary" : "primary"} onClick={() => onAction(a)}>
                          {a.type !== "navigate" && <Sparkles className="size-3.5" />}
                          {a.label}
                        </Button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
        {showSuggestions && (
          <div className="flex flex-wrap gap-2 pt-1">
            {SUGGESTED_PROMPTS.map((p) => (
              <button
                key={p}
                onClick={() => ask(p)}
                className="focus-ring rounded-full border border-line-strong bg-white/[0.03] px-3 py-1.5 text-xs text-muted transition-colors hover:border-accent/40 hover:text-fg"
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      <form
        className="border-t border-line p-3"
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
      >
        <div className="flex items-center gap-2 rounded-full border border-line-strong bg-black/30 pl-4 pr-1.5 transition-colors focus-within:border-accent/60">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='Try "send 25 USDC to amara.eth"'
            aria-label="Message your CFO"
            className="h-11 flex-1 bg-transparent text-sm outline-none placeholder:text-dim"
          />
          <button
            type="submit"
            disabled={!input.trim() || busy}
            aria-label="Send message"
            className="focus-ring flex size-8 items-center justify-center rounded-full bg-accent text-accent-ink transition-opacity disabled:opacity-35"
          >
            <ArrowUp className="size-4" />
          </button>
        </div>
      </form>
    </div>
  );
}

function Dot({ delay }: { delay: string }) {
  return <span className="inline-block size-1.5 animate-bounce rounded-full bg-muted" style={{ animationDelay: delay }} />;
}
