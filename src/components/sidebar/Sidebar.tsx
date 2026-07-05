"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard,
  Terminal,
  Workflow,
  ShoppingBag,
  Users,
  Heart,
  FolderHeart,
  Coins,
  CreditCard,
  Bell,
  Settings,
  ShieldCheck,
  LogOut,
  X,
  Compass
} from "lucide-react";

interface SidebarProps {
  onClose?: () => void;
}

export default function Sidebar({ onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const menuItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Prompts", href: "/prompts", icon: Terminal },
    { name: "Loops", href: "/loops", icon: Workflow },
    { name: "Marketplace", href: "/marketplace", icon: Compass },
    { name: "Community", href: "/community", icon: Users },
    { name: "Favorites", href: "/favorites", icon: Heart },
    { name: "Collections", href: "/collections", icon: FolderHeart },
    { name: "Billing & Plans", href: "/billing", icon: CreditCard },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  // Admin menu item
  if (user?.role === "ADMIN") {
    menuItems.push({ name: "Admin Panel", href: "/admin", icon: ShieldCheck });
  }

  const isActive = (path: string) => pathname === path || pathname.startsWith(path + "/");

  return (
    <div className="w-64 h-full bg-card/60 backdrop-blur-md border-r border-border flex flex-col justify-between p-4 glass">
      <div className="flex flex-col gap-6">
        {/* Logo */}
        <div className="flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-500 to-cyan-400 flex items-center justify-center font-bold text-black shadow-lg shadow-purple-500/20">
              LP
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-purple-400 to-cyan-300 bg-clip-text text-transparent">
              LoopPrompt AI
            </span>
          </Link>
          {onClose && (
            <button onClick={onClose} className="lg:hidden p-1 text-muted-foreground hover:text-foreground">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* User Card */}
        <div className="p-3 bg-secondary/40 rounded-xl border border-border/50 flex items-center gap-3">
          <img
            src={user?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80"}
            alt={user?.username || "User avatar"}
            className="w-10 h-10 rounded-full border border-border"
          />
          <div className="flex flex-col min-w-0">
            <span className="font-semibold text-sm truncate text-foreground">
              {user?.username || "Guest User"}
            </span>
            <span className="text-xs text-muted-foreground capitalize">
              {user?.role === "ADMIN" ? "Administrator" : "Creator Tier"}
            </span>
          </div>
        </div>

        {/* Credit Display */}
        <div className="p-3 bg-gradient-to-br from-purple-900/20 to-cyan-950/20 border border-purple-500/10 rounded-xl">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-purple-300 font-medium flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5 text-purple-400" />
              Available Credits
            </span>
            <span className="text-xs text-muted-foreground">
              {user?.currentCredits ?? 0} Cr
            </span>
          </div>
          <div className="w-full bg-secondary/80 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-purple-500 to-cyan-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, ((user?.currentCredits ?? 0) / 150) * 100)}%` }}
            />
          </div>
        </div>

        {/* Menu Navigation */}
        <nav className="flex flex-col gap-1">
          {menuItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? "bg-primary/10 text-primary border-l-2 border-primary shadow-sm shadow-purple-500/5"
                    : "text-muted-foreground hover:bg-secondary/40 hover:text-foreground"
                }`}
              >
                <item.icon className={`w-4 h-4 ${active ? "text-primary" : "text-muted-foreground"}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Logout button */}
      <button
        onClick={logout}
        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/5 transition-all w-full mt-auto"
      >
        <LogOut className="w-4 h-4" />
        Log Out
      </button>
    </div>
  );
}
