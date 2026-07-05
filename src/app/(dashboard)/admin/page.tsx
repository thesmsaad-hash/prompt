"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Users,
  Terminal,
  Workflow,
  Flag,
  UserX,
  Star,
  CheckCircle,
  Loader2,
  Lock,
  ArrowUpRight
} from "lucide-react";

interface AdminData {
  stats: {
    users: number;
    prompts: number;
    loops: number;
    reports: number;
  };
  users: any[];
  reports: any[];
}

export default function AdminPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAdminStats = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      if (res.ok) {
        const stats = await res.json();
        setData(stats);
      } else {
        router.push("/dashboard");
      }
    } catch (e) {
      console.error(e);
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role !== "ADMIN") {
      router.push("/dashboard");
      return;
    }
    fetchAdminStats();
  }, [user, router]);

  const handleBanUser = async (userId: string) => {
    if (!confirm("Are you sure you want to suspend/ban this user?")) return;
    try {
      const res = await fetch("/api/admin/ban", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (res.ok) {
        alert("Action successfully applied.");
        fetchAdminStats();
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-purple-400" />
          System Administration
        </h2>
        <p className="text-xs text-muted-foreground">Global insights, moderation controls, and system-wide counters.</p>
      </div>

      {/* Stats counter widgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-border bg-card/40 flex items-center justify-between text-xs font-semibold">
          <div className="space-y-1">
            <span className="text-muted-foreground uppercase text-[10px]">Total Creators</span>
            <p className="text-xl font-black text-foreground">{data.stats.users}</p>
          </div>
          <Users className="w-5 h-5 text-purple-400" />
        </div>

        <div className="p-4 rounded-xl border border-border bg-card/40 flex items-center justify-between text-xs font-semibold">
          <div className="space-y-1">
            <span className="text-muted-foreground uppercase text-[10px]">Total Prompts</span>
            <p className="text-xl font-black text-foreground">{data.stats.prompts}</p>
          </div>
          <Terminal className="w-5 h-5 text-cyan-400" />
        </div>

        <div className="p-4 rounded-xl border border-border bg-card/40 flex items-center justify-between text-xs font-semibold">
          <div className="space-y-1">
            <span className="text-muted-foreground uppercase text-[10px]">Total Loop pipelines</span>
            <p className="text-xl font-black text-foreground">{data.stats.loops}</p>
          </div>
          <Workflow className="w-5 h-5 text-amber-500" />
        </div>

        <div className="p-4 rounded-xl border border-border bg-card/40 flex items-center justify-between text-xs font-semibold">
          <div className="space-y-1">
            <span className="text-muted-foreground uppercase text-[10px]">Active Reports</span>
            <p className="text-xl font-black text-foreground">{data.stats.reports}</p>
          </div>
          <Flag className="w-5 h-5 text-red-400" />
        </div>
      </div>

      {/* Split grid for lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User listing table */}
        <div className="p-5 rounded-2xl border border-border bg-card/20 lg:col-span-2 space-y-4">
          <h3 className="font-bold text-sm">System Users Directory</h3>
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border/60 text-muted-foreground uppercase text-[10px] tracking-wider">
                  <th className="pb-2">Username</th>
                  <th className="pb-2">Email</th>
                  <th className="pb-2">Credits</th>
                  <th className="pb-2">Role</th>
                  <th className="pb-2 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {data.users.map((u) => (
                  <tr key={u.id} className="hover:bg-secondary/10">
                    <td className="py-2.5 font-bold">@{u.username}</td>
                    <td className="py-2.5 text-muted-foreground">{u.email}</td>
                    <td className="py-2.5">{u.currentCredits} Cr</td>
                    <td className="py-2.5">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        u.role === "ADMIN" ? "bg-purple-500/10 text-primary" : "bg-secondary text-muted-foreground"
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      {u.id !== user?.id && (
                        <button
                          onClick={() => handleBanUser(u.id)}
                          className="px-2 py-1 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/15 cursor-pointer font-bold text-[10px]"
                          title="Suspend/Reinstate account"
                        >
                          Suspend/Ban
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Reports list */}
        <div className="p-5 rounded-2xl border border-border bg-card/20 space-y-4">
          <h3 className="font-bold text-sm">Moderation Reports</h3>
          <div className="flex flex-col gap-3">
            {data.reports.length === 0 ? (
              <p className="text-center text-xs text-muted-foreground py-10">All clear! No pending reports.</p>
            ) : (
              data.reports.map((report) => (
                <div key={report.id} className="p-3 bg-secondary/15 rounded-xl border border-border/50 text-xs space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                    <span>From: @{report.user.username}</span>
                    <span className="text-red-400 font-bold">{report.status}</span>
                  </div>
                  <p className="text-muted-foreground leading-normal">{report.reason}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
