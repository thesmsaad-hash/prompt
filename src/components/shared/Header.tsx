"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { Bell, Sun, Moon, Menu, Check, Loader2 } from "lucide-react";
import Link from "next/link";

interface HeaderProps {
  onMenuClick: () => void;
  title: string;
}

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export default function Header({ onMenuClick, title }: HeaderProps) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [theme, setTheme] = useState("dark");
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  useEffect(() => {
    // Initial theme detection
    const savedTheme = localStorage.getItem("theme") || "dark";
    setTheme(savedTheme);
    if (savedTheme === "light") {
      document.body.classList.add("light-theme");
    } else {
      document.body.classList.remove("light-theme");
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("theme", nextTheme);
    if (nextTheme === "light") {
      document.body.classList.add("light-theme");
    } else {
      document.body.classList.remove("light-theme");
    }
  };

  const fetchNotifications = async () => {
    if (!user) return;
    setLoadingNotifications(true);
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingNotifications(false);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await fetch(`/api/notifications/read`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch (e) {
      console.error(e);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="h-16 border-b border-border bg-card/45 backdrop-blur-md flex items-center justify-between px-6 z-40 sticky top-0">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-1.5 rounded-lg text-muted-foreground hover:bg-secondary/40 hover:text-foreground"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="font-bold text-lg text-foreground tracking-tight">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-muted-foreground hover:bg-secondary/40 hover:text-foreground transition-all border border-border/40"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              if (!showNotifications) {
                fetchNotifications();
              }
            }}
            className="p-2 rounded-xl text-muted-foreground hover:bg-secondary/40 hover:text-foreground transition-all border border-border/40 relative"
            aria-label="View notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-gradient-to-r from-purple-500 to-cyan-400 rounded-full animate-pulse" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-card border border-border/80 rounded-2xl shadow-xl z-50 p-4 glow-purple glass">
              <div className="flex items-center justify-between border-b border-border/60 pb-2 mb-2">
                <h3 className="font-semibold text-sm">Notifications</h3>
                {unreadCount > 0 && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/10 text-primary font-medium">
                    {unreadCount} new
                  </span>
                )}
              </div>

              {loadingNotifications ? (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="w-5 h-5 animate-spin text-primary" />
                </div>
              ) : notifications.length === 0 ? (
                <p className="text-center text-xs text-muted-foreground py-6">No notifications yet.</p>
              ) : (
                <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => !notif.read && markAsRead(notif.id)}
                      className={`p-2.5 rounded-xl border transition-all text-left cursor-pointer flex justify-between gap-2 ${
                        notif.read
                          ? "bg-secondary/20 border-transparent text-muted-foreground"
                          : "bg-primary/5 border-purple-500/10 hover:bg-primary/10 text-foreground"
                      }`}
                    >
                      <div className="flex flex-col min-w-0">
                        <span className="font-medium text-xs truncate">{notif.title}</span>
                        <span className="text-[11px] mt-0.5 leading-snug">{notif.message}</span>
                      </div>
                      {!notif.read && (
                        <button className="h-5 w-5 rounded-full flex items-center justify-center bg-purple-500/10 hover:bg-purple-500/20 text-primary shrink-0 self-center">
                          <Check className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* User Quick Profile Link */}
        <Link href="/settings" className="flex items-center gap-2 group">
          <img
            src={user?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80"}
            alt="Profile Avatar"
            className="w-8 h-8 rounded-full border border-border group-hover:border-primary transition-colors"
          />
        </Link>
      </div>
    </header>
  );
}
