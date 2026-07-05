"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Loader2, Mail, ShieldCheck, Sparkles } from "lucide-react";

export default function VerifyEmailPage() {
  const { verifyEmail, user } = useAuth();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) return;
    setError("");
    setLoading(true);
    const res = await verifyEmail(code);
    setLoading(false);
    if (res.success) {
      setSuccess(true);
      setTimeout(() => {
        router.push("/dashboard");
      }, 1500);
    } else {
      setError(res.error || "Incorrect verification code. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#09090b] relative overflow-hidden px-4">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />

      <div className="w-full max-w-md p-8 rounded-2xl border border-white/10 glass-premium glow-purple z-10 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex w-12 h-12 rounded-xl bg-gradient-to-tr from-purple-500 to-cyan-400 items-center justify-center font-black text-xl text-black shadow-lg shadow-purple-500/20 mb-2">
            LP
          </div>
          <h2 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-purple-300 to-cyan-200 bg-clip-text text-transparent">
            Verify Email
          </h2>
          <p className="text-sm text-muted-foreground">
            We sent a verification code to your email {user?.email && `(${user.email})`}
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 text-center font-medium">
            {error}
          </div>
        )}

        {success ? (
          <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-xl text-center space-y-2">
            <Sparkles className="w-8 h-8 text-primary mx-auto animate-bounce" />
            <p className="text-sm font-semibold text-foreground">Email Verified!</p>
            <p className="text-xs text-muted-foreground">Redirecting to workspace...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Verification Code
              </label>
              <div className="relative">
                <ShieldCheck className="absolute left-3.5 top-3 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Enter 123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-secondary/30 border border-border/80 rounded-xl text-sm focus:outline-none focus:border-primary/80 transition-colors text-center tracking-widest font-mono text-lg"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600 text-black font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify Code"}
            </button>
          </form>
        )}

        <div className="text-center text-xs text-muted-foreground">
          Didn't receive the email? Check spam or use code <code className="text-primary font-mono font-semibold">123456</code>.
        </div>
      </div>
    </div>
  );
}
