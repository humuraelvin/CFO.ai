import Image from 'next/image';

export default function Features() {
  const features = [
    {
      title: "Autonomous Portfolio Manager",
      description:
        "Your AI agent monitors all wallets, tokens, NFTs, and DeFi positions, making decisions and adjustments onchain in real-time.",
    },
    {
      title: "Onchain Smart Swaps & Staking",
      description:
        "Command your agent to swap tokens, stake funds, or optimize yields. It executes transactions automatically according to your rules, verified onchain.",
      icon: (
        <div className="absolute bottom-4 left-8 w-8 h-8 p-1.5 bg-white border border-[#DEE2DE] rounded-lg flex items-center justify-center">
          <Image 
            src="/uniswap.svg" 
            alt="Uniswap" 
            width={20} 
            height={20} 
            className="w-5 h-5"
          />
        </div>
      )
    },
    {
      title: "Automated Bill & Payment Agent",
      description:
        "Set rules for recurring payments, transfers, or donations. Your agent handles them securely and transparently onchain.",
    },
    {
      title: "AI-Powered Alerts & Strategy",
      description:
        "Agents track markets, pools, and DAO proposals. Get real-time strategy suggestions, alerts on dips, yield opportunities, and actionable insights.",
    },
    {
      title: "Inter-Agent Collaboration",
      description:
        "Your AI agents can interact with other agents, DeFi protocols, or DAOs to maximize your outcomes, all fully autonomous and verifiable.",
    },
    {
      title: "Prompt-Driven Actions",
      description:
        "Just tell your agent: 'Swap 20% USDC to ETH, stake half in Lido' — it interprets your instructions and acts safely onchain.",
    },
  ]

  return (
    <main className="min-h-screen font-albert py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-[22px] font-medium text-[#2C2C2C] text-center mb-16 text-balance" style={{ letterSpacing: '-0.48px' }}>
          Here's what your Onchain AI Agents can do
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white rounded-[16px] border border-[#DEE2DE] p-8 pb-16 flex flex-col justify-between min-h-[195px] relative"
            >
              <div>
                <h2 className="text-[15px] font-medium mb-3 text-[#2C2C2C]" style={{ letterSpacing: '-0.15px' }}>{feature.title}</h2>
                <p className="text-[13.9px] leading-[21px] font-medium text-[#646464]">{feature.description}</p>
              </div>
              {feature.icon}
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
