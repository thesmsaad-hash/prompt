"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Loader2, KeyRound, Mail, Sparkles, ShieldCheck } from "lucide-react";

export default function ResetPasswordPage() {
  const { resetPasswordRequest, resetPasswordConfirm } = useAuth();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState(1); // 1 = request, 2 = confirm
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setError("");
    setLoading(true);
    const res = await resetPasswordRequest(email);
    setLoading(false);
    if (res.success) {
      setMessage(res.message || "Code sent. Use code: 123456");
      setStep(2);
    } else {
      setError(res.error || "Failed to send code");
    }
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !newPassword) return;
    setError("");
    setLoading(true);
    const res = await resetPasswordConfirm(email, code, newPassword);
    setLoading(false);
    if (res.success) {
      setMessage("Your password was updated successfully. You can now login.");
      setStep(3); // success state
    } else {
      setError(res.error || "Incorrect code. Try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#09090b] relative overflow-hidden px-4">
      {/* Background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />

      <div className="w-full max-w-md p-8 rounded-2xl border border-white/10 glass-premium glow-purple z-10 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex w-12 h-12 rounded-xl bg-gradient-to-tr from-purple-500 to-cyan-400 items-center justify-center font-black text-xl text-black shadow-lg shadow-purple-500/20 mb-2">
            LP
          </div>
          <h2 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-purple-300 to-cyan-200 bg-clip-text text-transparent">
            Reset Password
          </h2>
          <p className="text-sm text-muted-foreground">
            {step === 1 && "Recover your account credentials"}
            {step === 2 && "Enter your verification details"}
            {step === 3 && "Password updated"}
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 text-center font-medium">
            {error}
          </div>
        )}

        {message && step !== 3 && (
          <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl text-xs text-purple-300 text-center font-medium">
            {message}
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleRequest} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Account Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-muted-foreground" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-secondary/30 border border-border/80 rounded-xl text-sm focus:outline-none focus:border-primary/80 transition-colors"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600 text-black font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send Reset Code"}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleConfirm} className="space-y-4">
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
                  className="w-full pl-10 pr-4 py-2.5 bg-secondary/30 border border-border/80 rounded-xl text-sm focus:outline-none focus:border-primary/80 transition-colors"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                New Password
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-3 w-4 h-4 text-muted-foreground" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-secondary/30 border border-border/80 rounded-xl text-sm focus:outline-none focus:border-primary/80 transition-colors"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600 text-black font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify & Reset"}
            </button>
          </form>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-xl text-center space-y-2">
              <Sparkles className="w-8 h-8 text-primary mx-auto animate-bounce" />
              <p className="text-sm font-semibold text-foreground">Success!</p>
              <p className="text-xs text-muted-foreground">{message}</p>
            </div>
            <Link
              href="/login"
              className="block w-full text-center py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-black font-semibold text-sm hover:from-purple-600 hover:to-cyan-600 transition-all"
            >
              Return to Login
            </Link>
          </div>
        )}

        {step !== 3 && (
          <p className="text-center text-xs text-muted-foreground pt-2">
            Back to{" "}
            <Link href="/login" className="text-primary hover:underline font-semibold">
              Sign In
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
