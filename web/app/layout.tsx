import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "CFO.ai — your onchain financial autopilot", template: "%s · CFO.ai" },
  description:
    "CFO.ai is an AI-powered onchain wallet that makes crypto effortless: it tracks your assets, pays bills, sweeps savings and accumulates ETH automatically, with every action verifiable onchain.",
  openGraph: {
    title: "CFO.ai — your onchain financial autopilot",
    description: "Talk to your money and see it work for you.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#070a0f",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
