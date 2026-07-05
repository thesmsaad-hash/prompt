import Link from "next/link";
import { Sparkles, Terminal, Workflow, Compass, ArrowRight } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#09090b] text-foreground relative overflow-hidden flex flex-col justify-between">
      {/* Background radial overlays */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Header */}
      <header className="max-w-7xl mx-auto w-full px-6 h-16 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-500 to-cyan-400 flex items-center justify-center font-bold text-black shadow-lg shadow-purple-500/20">
            LP
          </div>
          <span className="font-bold text-lg bg-gradient-to-r from-purple-400 to-cyan-300 bg-clip-text text-transparent">
            LoopPrompt AI
          </span>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/login" className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-all">
            Sign In
          </Link>
          <Link
            href="/register"
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-black text-xs font-bold transition-all hover:opacity-90 shadow-lg shadow-purple-500/10"
          >
            Claim Free Credits
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-5xl mx-auto px-6 text-center z-10 py-16 lg:py-24 space-y-8 flex-1 flex flex-col justify-center">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/10 text-xs font-semibold text-primary animate-pulse mx-auto">
            <Sparkles className="w-3.5 h-3.5" />
            Introducing Loop Workflow Automation
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight max-w-4xl mx-auto bg-gradient-to-b from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent">
            Chain Prompts. <br />
            Construct Powerful Workflows.
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            LoopPrompt AI is a visual creator workspace to formulate, improve, connect, and distribute AI prompt libraries through reusable drag-and-drop pipelines called **Loops**.
          </p>
        </div>

        {/* Feature widgets */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto pt-6 text-left">
          <div className="p-5 rounded-2xl border border-border bg-card/20 space-y-2">
            <Terminal className="w-5 h-5 text-purple-400" />
            <h3 className="font-bold text-sm">Laboratory Optimizer</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Analyze structure, clarity, and readability scores. Generate high-quality outputs with 1-click.
            </p>
          </div>
          <div className="p-5 rounded-2xl border border-border bg-card/20 space-y-2">
            <Workflow className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold text-sm">Visual Loop Builder</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Connect start nodes, custom text inputs, conditions, and export steps in a visual drag-and-drop builder canvas.
            </p>
          </div>
          <div className="p-5 rounded-2xl border border-border bg-card/20 space-y-2">
            <Compass className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-sm">Community Templates</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Fork public designs, vote, comment, and collaborate with prompt builders globally.
            </p>
          </div>
        </div>

        {/* Action Triggers */}
        <div className="pt-4 flex flex-wrap justify-center gap-4">
          <Link
            href="/register"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-black font-extrabold text-sm transition-all hover:opacity-90 flex items-center gap-2 shadow-lg shadow-purple-500/10 cursor-pointer"
          >
            Get Started Free
            <ArrowRight className="w-4 h-4 text-black" />
          </Link>
          <Link
            href="/login"
            className="px-6 py-3 rounded-xl border border-border bg-secondary/30 hover:bg-secondary/60 text-foreground font-bold text-sm transition-all flex items-center justify-center cursor-pointer"
          >
            Launch Creator Console
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="h-14 border-t border-border/60 bg-black/40 flex items-center justify-center text-[10px] text-muted-foreground z-10 px-6">
        <span>© {new Date().getFullYear()} LoopPrompt AI. All rights reserved. Zero-fee simulated credits workspace.</span>
      </footer>
    </div>
  );
}
