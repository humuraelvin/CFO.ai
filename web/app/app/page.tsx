import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard";

export const metadata: Metadata = {
  title: "Wallet",
  description: "Your CFO.ai wallet: balances, activity, autopilot rules and the CFO assistant.",
};

export default function AppPage() {
  return <Dashboard />;
}
