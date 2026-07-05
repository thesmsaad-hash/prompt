"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface UserSettings {
  theme: string;
  language: string;
  notifyLikes: boolean;
  notifyComments: boolean;
  notifyFollowers: boolean;
  notifyForks: boolean;
}

interface User {
  id: string;
  email: string;
  username: string;
  avatarUrl: string | null;
  bio: string | null;
  socialLinks: string | null;
  emailVerified: boolean;
  role: string;
  currentCredits: number;
  lifetimeCredits: number;
  creditsUsed: number;
  creditsPurchased: number;
  settings?: UserSettings | null;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ error?: string }>;
  googleLogin: (email: string, username: string) => Promise<{ error?: string }>;
  register: (username: string, email: string, password: string) => Promise<{ error?: string }>;
  logout: () => Promise<void>;
  verifyEmail: (code: string) => Promise<{ success: boolean; error?: string }>;
  resetPasswordRequest: (email: string) => Promise<{ success: boolean; message?: string; error?: string }>;
  resetPasswordConfirm: (email: string, code: string, pass: string) => Promise<{ success: boolean; message?: string; error?: string }>;
  refreshUser: () => Promise<void>;
  deductCredits: (amount: number, action: string) => Promise<boolean>;
  addCredits: (amount: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const refreshUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } catch (e) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data);
        router.push("/dashboard");
        router.refresh();
        return {};
      } else {
        return { error: data.error || "Login failed" };
      }
    } catch (e) {
      return { error: "An unexpected error occurred" };
    }
  };

  const googleLogin = async (email: string, username: string) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: "google", email, username }),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data);
        router.push("/dashboard");
        router.refresh();
        return {};
      } else {
        return { error: data.error || "Google login failed" };
      }
    } catch (e) {
      return { error: "Google login failed" };
    }
  };

  const register = async (username: string, email: string, password: string) => {
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data);
        router.push("/dashboard");
        router.refresh();
        return {};
      } else {
        return { error: data.error || "Registration failed" };
      }
    } catch (e) {
      return { error: "An unexpected error occurred" };
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/login");
    router.refresh();
  };

  const verifyEmail = async (code: string) => {
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (res.ok) {
        if (user) {
          setUser({ ...user, emailVerified: true });
        }
        return { success: true };
      }
      return { success: false, error: data.error || "Verification failed" };
    } catch (e) {
      return { success: false, error: "Verification failed" };
    }
  };

  const resetPasswordRequest = async (email: string) => {
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        return { success: true, message: data.message };
      }
      return { success: false, error: data.error || "Reset failed" };
    } catch (e) {
      return { success: false, error: "Network error" };
    }
  };

  const resetPasswordConfirm = async (email: string, code: string, pass: string) => {
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, newPassword: pass }),
      });
      const data = await res.json();
      if (res.ok) {
        return { success: true, message: data.message };
      }
      return { success: false, error: data.error || "Reset failed" };
    } catch (e) {
      return { success: false, error: "Network error" };
    }
  };

  const deductCredits = async (amount: number, action: string) => {
    if (!user) return false;
    if (user.currentCredits < amount) {
      return false;
    }

    try {
      const res = await fetch("/api/credits/deduct", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, action }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser((prev) => (prev ? { ...prev, currentCredits: data.currentCredits, creditsUsed: data.creditsUsed } : null));
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const addCredits = async (amount: number) => {
    if (!user) return;
    try {
      const res = await fetch("/api/credits/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser((prev) => (prev ? { ...prev, currentCredits: data.currentCredits, creditsPurchased: data.creditsPurchased } : null));
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        googleLogin,
        register,
        logout,
        verifyEmail,
        resetPasswordRequest,
        resetPasswordConfirm,
        refreshUser,
        deductCredits,
        addCredits,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
