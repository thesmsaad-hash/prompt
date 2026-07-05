"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import {
  Sparkles,
  Terminal,
  Workflow,
  Plus,
  Coins,
  ArrowUpRight,
  ChevronRight,
  Heart,
  Star,
  Activity,
  Zap,
  Loader2
} from "lucide-react";

interface DashboardData {
  credits: {
    current: number;
    lifetime: number;
    used: number;
    purchased: number;
  };
  recentPrompts: any[];
  recentLoops: any[];
  popularLoops: any[];
  trendingPrompts: any[];
  usageStats: any[];
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/dashboard/stats");
      if (res.ok) {
        const stats = await res.json();
        setData(stats);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden p-6 lg:p-8 rounded-2xl border border-white/10 glass-premium glow-purple">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/3 w-60 h-60 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 text-xs font-semibold text-primary">
              <Sparkles className="w-3.5 h-3.5" />
              Creator Space Activated
            </div>
            <h2 className="text-2xl lg:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-purple-200 to-cyan-200 bg-clip-text text-transparent">
              Welcome back, {user?.username}!
            </h2>
            <p className="text-muted-foreground text-sm max-w-xl">
              Start building multi-prompt workflows, optimize prompt contexts, and share your loop configurations with the community.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/prompts?action=create"
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-black font-semibold text-xs transition-all hover:opacity-90 flex items-center gap-1.5 shadow-lg shadow-purple-500/10"
            >
              <Plus className="w-4 h-4 text-black" />
              New Prompt
            </Link>
            <Link
              href="/loops?action=create"
              className="px-4 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground font-semibold text-xs hover:bg-secondary transition-all flex items-center gap-1.5"
            >
              <Workflow className="w-4 h-4 text-muted-foreground" />
              Build Loop
            </Link>
          </div>
        </div>
      </div>

      {/* Credit Meters & Counters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Available Credits */}
        <div className="p-5 rounded-2xl border border-border bg-card/40 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">
              Available Credits
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-foreground">
                {data?.credits?.current ?? 0}
              </span>
              <span className="text-xs text-muted-foreground">Cr</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/10 flex items-center justify-center text-primary">
            <Coins className="w-5 h-5" />
          </div>
        </div>

        {/* Lifetime Credits */}
        <div className="p-5 rounded-2xl border border-border bg-card/40 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">
              Lifetime Credits
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-foreground">
                {data?.credits?.lifetime ?? 0}
              </span>
              <span className="text-xs text-muted-foreground">Cr</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/10 flex items-center justify-center text-cyan-400">
            <Zap className="w-5 h-5" />
          </div>
        </div>

        {/* Used Credits */}
        <div className="p-5 rounded-2xl border border-border bg-card/40 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">
              Total Spent
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-foreground">
                {data?.credits?.used ?? 0}
              </span>
              <span className="text-xs text-muted-foreground">Cr</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/10 flex items-center justify-center text-orange-400">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        {/* Email Verification Banner */}
        <div className="p-5 rounded-2xl border border-border bg-card/40 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">
              Account Status
            </span>
            <div className="text-sm font-semibold">
              {user?.emailVerified ? (
                <span className="text-emerald-400 flex items-center gap-1">Verified User</span>
              ) : (
                <Link href="/verify-email" className="text-amber-400 hover:underline flex items-center gap-1">
                  Verify Email needed
                </Link>
              )}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-secondary/60 flex items-center justify-center">
            <Star className="w-5 h-5 text-muted-foreground" />
          </div>
        </div>
      </div>

      {/* Analytics Chart & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Custom Visual Chart */}
        <div className="p-5 rounded-2xl border border-border bg-card/30 flex flex-col gap-4 lg:col-span-2 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-foreground">Credit Utilization History</h3>
              <p className="text-[11px] text-muted-foreground">Monitoring operations over the last 7 days</p>
            </div>
            <span className="text-xs text-primary font-semibold flex items-center gap-1.5 bg-primary/10 px-2 py-0.5 rounded-full">
              7 Days Active
            </span>
          </div>

          {/* Bar Chart Graphics */}
          <div className="flex items-end justify-between h-40 pt-4 px-2">
            {data?.usageStats.map((item, index) => {
              const maxCredit = Math.max(...data.usageStats.map((s) => s.creditsUsed));
              const heightPct = maxCredit > 0 ? (item.creditsUsed / maxCredit) * 100 : 10;
              return (
                <div key={index} className="flex flex-col items-center flex-1 group">
                  <div className="relative w-full flex justify-center">
                    {/* Hover Bubble */}
                    <span className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 transition-opacity bg-black border border-border text-[10px] px-1.5 py-0.5 rounded pointer-events-none whitespace-nowrap z-25">
                      {item.creditsUsed} Credits Used
                    </span>
                    <div
                      className="w-8 rounded-t bg-gradient-to-t from-purple-600/40 to-purple-400/90 group-hover:to-cyan-400 transition-all duration-300"
                      style={{ height: `${heightPct}%`, minHeight: "10px" }}
                    />
                  </div>
                  <span className="text-[10px] text-muted-foreground mt-2 font-semibold">
                    {item.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Summary / Status */}
        <div className="p-5 rounded-2xl border border-border bg-card/30 flex flex-col justify-between shadow-sm">
          <h3 className="font-bold text-sm mb-4">Prompt Actions Pricing</h3>
          <div className="flex flex-col gap-2.5 text-xs">
            <div className="flex justify-between p-2 bg-secondary/20 rounded-xl border border-border/50">
              <span className="text-muted-foreground">Improve Prompt</span>
              <span className="font-bold text-primary">2 Credits</span>
            </div>
            <div className="flex justify-between p-2 bg-secondary/20 rounded-xl border border-border/50">
              <span className="text-muted-foreground">Compare Prompts</span>
              <span className="font-bold text-primary">3 Credits</span>
            </div>
            <div className="flex justify-between p-2 bg-secondary/20 rounded-xl border border-border/50">
              <span className="text-muted-foreground">Generate Loop</span>
              <span className="font-bold text-cyan-400">5 Credits</span>
            </div>
            <div className="flex justify-between p-2 bg-secondary/20 rounded-xl border border-border/50">
              <span className="text-muted-foreground">Run Workflow</span>
              <span className="font-bold text-cyan-400">10 Credits</span>
            </div>
          </div>
          <Link
            href="/billing"
            className="w-full mt-4 text-center py-2.5 rounded-xl border border-border bg-secondary/40 hover:bg-secondary/70 text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
          >
            Buy Extra Packs
            <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground" />
          </Link>
        </div>
      </div>

      {/* Recents & Community Popular Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recently Created Lists */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-foreground flex items-center gap-2">
              <Terminal className="w-4 h-4 text-purple-400" />
              Recently Created Prompts
            </h3>
            <Link href="/prompts" className="text-xs text-primary hover:underline flex items-center font-medium">
              View all
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex flex-col gap-3">
            {data?.recentPrompts.length === 0 ? (
              <div className="p-8 text-center text-xs border border-dashed border-border rounded-xl text-muted-foreground">
                No custom prompts created yet.
              </div>
            ) : (
              data?.recentPrompts.map((prompt) => (
                <Link
                  key={prompt.id}
                  href={`/prompts?id=${prompt.id}`}
                  className="p-3 bg-card/20 border border-border/60 rounded-xl hover:border-primary/50 hover:bg-secondary/10 transition-all flex items-center justify-between"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-xs truncate block">{prompt.title}</span>
                    <span className="text-[11px] text-muted-foreground truncate block">{prompt.description}</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground border border-border font-medium">
                    {prompt.category}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Community Popular Loop templates */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-foreground flex items-center gap-2">
              <Workflow className="w-4 h-4 text-cyan-400" />
              Popular Community Loops
            </h3>
            <Link href="/marketplace" className="text-xs text-primary hover:underline flex items-center font-medium">
              Explore templates
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex flex-col gap-3">
            {data?.popularLoops.map((loop) => (
              <div
                key={loop.id}
                className="p-3 bg-card/20 border border-border/60 rounded-xl hover:border-cyan-500/40 transition-all flex items-center justify-between"
              >
                <div className="min-w-0">
                  <span className="font-semibold text-xs truncate block">{loop.title}</span>
                  <span className="text-[11px] text-muted-foreground truncate block">{loop.description}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-[11px] text-purple-400 font-medium">
                    <Star className="w-3.5 h-3.5 fill-purple-400/20" />
                    {loop.rating.toFixed(1)}
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Heart className="w-3.5 h-3.5" />
                    {loop.likesCount}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
