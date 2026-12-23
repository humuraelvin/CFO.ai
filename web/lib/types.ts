export type TokenSymbol = "ETH" | "USDC" | "CFO";

export interface Token {
  symbol: TokenSymbol;
  name: string;
  price: number;
  change24h: number;
  color: string;
  decimals: number;
}

export type TxKind = "send" | "receive" | "swap" | "sweep" | "bill" | "dca" | "stake";
export type TxStatus = "confirmed" | "pending";

export interface Tx {
  id: string;
  hash: string;
  kind: TxKind;
  token: TokenSymbol;
  /** Signed token amount: negative = outflow, positive = inflow. */
  amount: number;
  /** USD value at execution time, always positive. */
  usd: number;
  counterparty: string;
  note: string;
  category: string;
  timestamp: number;
  status: TxStatus;
  ruleId?: string;
  automated: boolean;
}

export type RuleKind = "sweep" | "bill" | "dca";
export type Schedule = "daily" | "weekly" | "biweekly" | "monthly";

export interface Rule {
  id: string;
  kind: RuleKind;
  name: string;
  token: TokenSymbol;
  /** For bill/dca: fixed amount. For sweep: percent of incoming USDC above the floor. */
  amount: number;
  schedule: Schedule;
  target: string;
  active: boolean;
  nextRun: number;
  lastRun?: number;
  runs: number;
  createdAt: number;
}

export type WalletMode = "simulated" | "connected";

export interface WalletState {
  version: number;
  mode: WalletMode;
  address: string;
  balances: Record<TokenSymbol, number>;
  txs: Tx[];
  rules: Rule[];
  savingsVault: number;
  stakedEth: number;
  riskLevel: "conservative" | "balanced" | "aggressive";
  monthlyBudget: number;
  createdAt: number;
}
