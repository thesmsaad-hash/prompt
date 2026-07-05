"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  CreditCard,
  Check,
  Coins,
  ArrowUpRight,
  Sparkles,
  Zap,
  HelpCircle,
  Plus
} from "lucide-react";

export default function BillingPage() {
  const { user, addCredits } = useAuth();
  const [loadingPackId, setLoadingPackId] = useState<string | null>(null);

  const plans = [
    {
      name: "Free",
      price: "$0",
      description: "Ideal for prompt engineering experimentations.",
      features: [
        "100 initial credits",
        "Visual Loop Builder canvas access",
        "Import & Export JSON templates",
        "Public Marketplace publishing",
      ],
      cta: "Current Plan",
      featured: false,
    },
    {
      name: "Pro",
      price: "$29/mo",
      description: "Supercharge workflows with advanced pipelines.",
      features: [
        "500 credits per month",
        "Access to advanced mock models",
        "Priority simulation speeds",
        "Custom template categories",
        "Detailed performance metric insights",
      ],
      cta: "Upgrade to Pro",
      featured: true,
    },
    {
      name: "Business",
      price: "$79/mo",
      description: "For teams automating multi-model deployments.",
      features: [
        "1,500 credits per month",
        "Shared team collections",
        "Collaborative Loop builder",
        "Premium API key proxying",
        "Dedicated workspace logs support",
      ],
      cta: "Contact Sales",
      featured: false,
    },
  ];

  const creditPacks = [
    { id: "pack100", credits: 100, price: "$5", value: "Standard Pack" },
    { id: "pack500", credits: 500, price: "$20", value: "Popular Choice" },
    { id: "pack1000", credits: 1000, price: "$35", value: "Best Value" },
    { id: "pack5000", credits: 5000, price: "$150", value: "Power Automator" },
  ];

  const handleBuyPack = async (pack: typeof creditPacks[0]) => {
    setLoadingPackId(pack.id);
    try {
      // Direct integration with credit purchase endpoint
      await addCredits(pack.credits);
      alert(`Successfully added ${pack.credits} credits to your account!`);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingPackId(null);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      {/* Overview header */}
      <div className="p-6 rounded-2xl border border-white/10 glass-premium glow-purple flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="space-y-1.5 text-center md:text-left">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2 justify-center md:justify-start">
            <Coins className="w-5 h-5 text-purple-400" />
            Credit Balance Overview
          </h2>
          <p className="text-xs text-muted-foreground">Every analysis, formulation, and pipeline simulation uses credits.</p>
        </div>

        <div className="flex items-center gap-4 bg-secondary/30 border border-border p-4 rounded-xl">
          <div className="text-center">
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider block font-bold">Credits Available</span>
            <span className="text-2xl font-black text-foreground">{user?.currentCredits ?? 0} Cr</span>
          </div>
          <span className="w-px h-10 bg-border" />
          <div className="text-center">
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider block font-bold">Lifetime Earned</span>
            <span className="text-lg font-bold text-purple-400">{user?.lifetimeCredits ?? 0} Cr</span>
          </div>
        </div>
      </div>

      {/* Credit Pack purchase buttons */}
      <div className="space-y-4">
        <div>
          <h3 className="font-bold text-sm text-foreground">Purchase Credit Bundles</h3>
          <p className="text-[11px] text-muted-foreground">Need extra execution credits? Top up instantly without subscription upgrades.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {creditPacks.map((pack) => (
            <div
              key={pack.id}
              className="p-5 rounded-2xl border border-border bg-card/30 flex flex-col justify-between items-center text-center gap-4 hover:border-purple-500/20 transition-all group"
            >
              <div className="space-y-1">
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-secondary border border-border text-muted-foreground font-semibold">
                  {pack.value}
                </span>
                <h4 className="text-2xl font-black text-foreground pt-2">+{pack.credits} Cr</h4>
                <p className="text-xs text-muted-foreground">One-time payment of {pack.price}</p>
              </div>

              <button
                onClick={() => handleBuyPack(pack)}
                disabled={loadingPackId === pack.id}
                className="w-full py-2 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-black text-xs font-bold transition-all hover:opacity-90 cursor-pointer shadow-lg shadow-purple-500/5"
              >
                {loadingPackId === pack.id ? "Processing..." : "Purchase Bundle"}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Plans comparison cards */}
      <div className="space-y-4">
        <div>
          <h3 className="font-bold text-sm text-foreground">LoopPrompt Creator Tiers</h3>
          <p className="text-[11px] text-muted-foreground">Find the perfect plan for personal workflows and team automation.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`p-6 rounded-2xl border flex flex-col justify-between gap-6 transition-all ${
                plan.featured
                  ? "bg-gradient-to-br from-purple-950/10 to-cyan-950/10 border-primary shadow-xl glow-purple scale-102"
                  : "bg-card/25 border-border"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-base text-foreground">{plan.name}</span>
                  {plan.featured && (
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-black uppercase">
                      Recommended
                    </span>
                  )}
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-black text-foreground">{plan.price}</span>
                </div>

                <p className="text-xs text-muted-foreground leading-relaxed">{plan.description}</p>

                <span className="block border-t border-border/60 my-2" />

                <ul className="space-y-2.5 text-xs text-muted-foreground">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                disabled={plan.name === "Free"}
                className={`w-full py-2.5 rounded-xl font-bold text-xs cursor-pointer transition-all ${
                  plan.name === "Free"
                    ? "bg-secondary text-muted-foreground border border-border/80 cursor-not-allowed"
                    : plan.featured
                    ? "bg-primary text-black hover:opacity-90 shadow-lg shadow-purple-500/10"
                    : "border border-border text-foreground hover:bg-secondary/40"
                }`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
