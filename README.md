# CFO.AI

## Live demo

**https://cfo-ai-amber.vercel.app** — deployed from the [`web/`](web) folder (Next.js 15, App Router, TypeScript, Tailwind v4, recharts).

The demo runs as a **simulated wallet**: seeded ETH / USDC / CFO balances, a 30-day portfolio chart, transaction history with search and CSV export, send/receive flows with confirmation, autopilot rules (savings sweeps, bill pay, DCA) you can create, pause and run, and a rule-based CFO assistant that explains spending and proposes actions from the local data. Everything is stored in your browser; no real funds or keys are involved. If a browser wallet (`window.ethereum`) is installed, **Connect wallet** reads your real address and ETH balance (read-only).

Run it locally:

```bash
cd web
npm install
npm run dev   # http://localhost:3000
```

The original monorepo (`apps/web` landing page, `hardhat/` contracts, Turborepo + Bun) is kept untouched alongside it.

CFO .AI is an ai-powered onchain wallet that makes crypto effortless for everyone, especially those with little to no experience.

it acts as your personal financial autopilot, tracking your assets, paying bills, swapping tokens, staking funds, and optimizing yield — all automatically according to your goals and risk level.
built for accessibility, transparency, and trust, every action the ai takes is verifiable onchain, giving users confidence and full control. the wallet connects seamlessly with DeFi protocols, DAOs, and other ai agents to maximize your financial outcomes.

our mission is simple, make decentralized finance usable by anyone, turning complex crypto tasks into one tap and clear results.
