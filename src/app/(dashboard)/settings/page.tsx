"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  Settings,
  User,
  Bell,
  Lock,
  Download,
  Trash2,
  Check,
  Loader2,
  Sparkles,
  ShieldAlert
} from "lucide-react";

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  
  // Profile forms
  const [username, setUsername] = useState(user?.username || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || "");
  
  // Socials
  const parsedSocials = user?.socialLinks ? JSON.parse(user.socialLinks) : { twitter: "", github: "" };
  const [twitter, setTwitter] = useState(parsedSocials.twitter || "");
  const [github, setGithub] = useState(parsedSocials.github || "");

  // Notification toggles
  const [notifyLikes, setNotifyLikes] = useState(user?.settings?.notifyLikes !== false);
  const [notifyComments, setNotifyComments] = useState(user?.settings?.notifyComments !== false);

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  // Illustrated Avatar Presets
  const avatarPresets = [
    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80",
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&h=120&q=80",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80",
    "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=120&h=120&q=80",
  ];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          bio,
          avatarUrl,
          twitter,
          github,
          notifyLikes,
          notifyComments,
        }),
      });

      if (res.ok) {
        setSuccess(true);
        await refreshUser();
        setTimeout(() => setSuccess(false), 2000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(user, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `loopprompt_export_${user?.username}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteAccount = () => {
    if (confirm("WARNING: Are you sure you want to permanently delete your LoopPrompt account? This action is irreversible and all credits will be forfeited.")) {
      alert("Account deletion simulated successfully.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
      {/* Settings Form Column */}
      <form onSubmit={handleSave} className="lg:col-span-2 space-y-6">
        {/* Profile Card */}
        <div className="p-5 rounded-2xl border border-border bg-card/30 space-y-5 shadow-sm">
          <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
            <User className="w-4 h-4 text-purple-400" />
            Creator Profile Details
          </h3>

          <div className="space-y-4 text-xs">
            {/* Avatar Preset picker */}
            <div className="space-y-2">
              <span className="font-bold text-muted-foreground uppercase text-[10px] block">Avatar Preset</span>
              <div className="flex gap-3">
                {avatarPresets.map((preset, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setAvatarUrl(preset)}
                    className={`relative rounded-full border overflow-hidden p-0.5 transition-all hover:scale-105 cursor-pointer ${
                      avatarUrl === preset ? "border-primary scale-105 ring-2 ring-primary/20" : "border-border"
                    }`}
                  >
                    <img src={preset} alt="preset avatar" className="w-10 h-10 rounded-full" />
                  </button>
                ))}
              </div>
            </div>

            {/* Username and Bio */}
            <div className="space-y-1">
              <label className="font-bold text-muted-foreground uppercase text-[10px]">Creator Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 bg-secondary/30 border border-border rounded-xl focus:outline-none"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-muted-foreground uppercase text-[10px]">Short Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 bg-secondary/30 border border-border rounded-xl focus:outline-none leading-relaxed"
                placeholder="A brief tagline representing your workflow designs..."
              />
            </div>
          </div>
        </div>

        {/* Social Integrations */}
        <div className="p-5 rounded-2xl border border-border bg-card/30 space-y-4 shadow-sm">
          <h3 className="font-bold text-sm text-foreground">Social Identities</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-muted-foreground uppercase text-[10px]">Twitter handle</label>
              <input
                type="text"
                value={twitter}
                onChange={(e) => setTwitter(e.target.value)}
                placeholder="e.g. promptmaster"
                className="w-full px-3 py-2 bg-secondary/30 border border-border rounded-xl focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-muted-foreground uppercase text-[10px]">GitHub Username</label>
              <input
                type="text"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                placeholder="e.g. githubdev"
                className="w-full px-3 py-2 bg-secondary/30 border border-border rounded-xl focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Notification preferences */}
        <div className="p-5 rounded-2xl border border-border bg-card/30 space-y-4 shadow-sm">
          <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
            <Bell className="w-4 h-4 text-cyan-400" />
            Alert Configurations
          </h3>

          <div className="space-y-3 text-xs">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyLikes}
                onChange={(e) => setNotifyLikes(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary/40 bg-secondary"
              />
              <span className="text-muted-foreground">Notify me when other creators like my templates</span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyComments}
                onChange={(e) => setNotifyComments(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary/40 bg-secondary"
              />
              <span className="text-muted-foreground">Notify me when comments are left on my workflows</span>
            </label>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-between border-t border-border pt-4">
          {success && (
            <span className="text-xs text-emerald-400 flex items-center gap-1 font-semibold">
              <Check className="w-4 h-4" />
              Settings updated successfully!
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 ml-auto rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-black font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-purple-500/10 cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin text-black" />
            ) : (
              <>
                <Settings className="w-4 h-4 text-black" />
                Update Profile Settings
              </>
            )}
          </button>
        </div>
      </form>

      {/* Account Safety and Data Export Column */}
      <div className="space-y-6">
        {/* Data export container */}
        <div className="p-5 rounded-2xl border border-border bg-card/30 space-y-4 shadow-sm">
          <h3 className="font-bold text-sm text-foreground flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-muted-foreground" />
            Account Data Portability
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Download a portable copy of your account profile, settings, credits history, and saved template JSON database fields.
          </p>
          <button
            onClick={handleExport}
            className="w-full py-2 rounded-xl border border-border hover:bg-secondary/40 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all text-foreground"
          >
            <Download className="w-4 h-4" />
            Export Profile JSON
          </button>
        </div>

        {/* Danger zone account delete */}
        <div className="p-5 rounded-2xl border border-red-500/10 bg-red-500/5 space-y-4 shadow-sm">
          <h3 className="font-bold text-sm text-red-400 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-red-400" />
            Danger Zone
          </h3>
          <p className="text-xs text-red-400/80 leading-relaxed">
            Proceed with extreme caution. Deleting your account will erase your loops database, version logs, and all unused credits.
          </p>
          <button
            onClick={handleDeleteAccount}
            className="w-full py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
          >
            <Trash2 className="w-4 h-4" />
            Delete Account permanently
          </button>
        </div>
      </div>
    </div>
  );
}
