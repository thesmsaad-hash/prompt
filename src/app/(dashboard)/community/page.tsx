"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  Users,
  Award,
  Activity,
  UserPlus,
  UserMinus,
  Star,
  Globe,
  MessageSquare,
  Compass,
  ArrowUpRight,
  Loader2,
  Trophy,
  Zap
} from "lucide-react";

interface Creator {
  id: string;
  username: string;
  avatar: string | null;
  bio: string | null;
  socialLinks: Record<string, string>;
  score: number;
  promptsCount: number;
  loopsCount: number;
  followersCount: number;
  isFollowing: boolean;
}

interface ActivityEvent {
  id: string;
  username: string;
  avatar: string | null;
  action: string;
  details: string | null;
  createdAt: string;
}

export default function CommunityPage() {
  const { user } = useAuth();
  const [creators, setCreators] = useState<Creator[]>([]);
  const [activities, setActivities] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCommunity = async () => {
    try {
      const res = await fetch("/api/community");
      if (res.ok) {
        const data = await res.json();
        setCreators(data.creators);
        setActivities(data.activities);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommunity();
  }, []);

  const handleFollowToggle = async (creator: Creator) => {
    try {
      const res = await fetch("/api/community/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ creatorId: creator.id }),
      });
      if (res.ok) {
        const data = await res.json();
        setCreators((prev) =>
          prev.map((c) => {
            if (c.id === creator.id) {
              return {
                ...c,
                isFollowing: data.followed,
                followersCount: data.followed ? c.followersCount + 1 : Math.max(0, c.followersCount - 1),
              };
            }
            return c;
          })
        );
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

  // Pre-configured list of achievements for visual aesthetics
  const achievements = [
    { title: "First Formulation", desc: "Saved a custom prompt template", points: "50 XP", unlocked: true },
    { title: "Loop Architect", desc: "Constructed a multi-step loop flow", points: "100 XP", unlocked: true },
    { title: "Prompt Optimus", desc: "Optimized a draft prompt using Laboratory", points: "75 XP", unlocked: true },
    { title: "Public Figure", desc: "Earned 5 likes on community items", points: "150 XP", unlocked: false },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
      {/* Creators leaderboard list - 2 cols width */}
      <div className="lg:col-span-2 space-y-6">
        {/* Title */}
        <div>
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Trophy className="w-5 h-5 text-purple-400" />
            Trending Loop Creators
          </h2>
          <p className="text-xs text-muted-foreground">Follow elite prompt engineers and clone their workflow architectures.</p>
        </div>

        <div className="flex flex-col gap-4">
          {creators.map((creator) => (
            <div
              key={creator.id}
              className="p-5 rounded-2xl border border-border bg-card/30 flex items-start justify-between gap-4 hover:border-purple-500/20 transition-all group"
            >
              {/* Creator details */}
              <div className="flex items-start gap-4 min-w-0">
                <img
                  src={creator.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80"}
                  alt={creator.username}
                  className="w-14 h-14 rounded-full border border-border"
                />
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-sm text-foreground">@{creator.username}</h3>
                    {creator.score > 800 && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-purple-500/10 text-primary border border-purple-500/10 font-black uppercase">
                        PRO
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground leading-normal line-clamp-2">
                    {creator.bio || "This creator is formulating futuristic prompt workflows."}
                  </p>
                  
                  {/* Social links */}
                  <div className="flex items-center gap-2.5 pt-1">
                    {creator.socialLinks.twitter && (
                      <a href={`https://twitter.com/${creator.socialLinks.twitter}`} className="text-muted-foreground hover:text-foreground">
                        <MessageSquare className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {creator.socialLinks.github && (
                      <a href={`https://github.com/${creator.socialLinks.github}`} className="text-muted-foreground hover:text-foreground">
                        <Globe className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <span className="text-[10px] text-muted-foreground">
                      Followers: <strong className="text-foreground">{creator.followersCount}</strong>
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      Templates: <strong className="text-foreground">{creator.promptsCount + creator.loopsCount}</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* Follow button */}
              {creator.id !== user?.id && (
                <button
                  onClick={() => handleFollowToggle(creator)}
                  className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer shrink-0 ${
                    creator.isFollowing
                      ? "bg-secondary text-foreground hover:bg-secondary/60"
                      : "bg-primary text-black hover:opacity-90"
                  }`}
                >
                  {creator.isFollowing ? (
                    <>
                      <UserMinus className="w-3.5 h-3.5 text-foreground" />
                      Following
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5 text-black" />
                      Follow
                    </>
                  )}
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Global activity feed */}
        <div className="space-y-4 border-t border-border pt-6">
          <h2 className="text-sm font-bold text-foreground flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-cyan-400" />
            Global Activity Feed
          </h2>

          <div className="flex flex-col gap-3">
            {activities.slice(0, 5).map((act) => (
              <div key={act.id} className="p-3 bg-secondary/15 rounded-xl border border-border/50 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={act.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=60&h=60&q=80"}
                    alt={act.username}
                    className="w-7 h-7 rounded-full border border-border"
                  />
                  <div className="min-w-0">
                    <p className="text-muted-foreground truncate">
                      <strong className="text-foreground">@{act.username}</strong>{" "}
                      {act.action.toLowerCase().replace(/_/g, " ")}ed:{" "}
                      <span className="text-foreground font-medium">{act.details}</span>
                    </p>
                  </div>
                </div>
                <span className="text-[10px] text-muted-foreground shrink-0 ml-3">
                  {new Date(act.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Righthand Achievements/Badges Panel */}
      <div className="space-y-6 lg:border-l lg:border-border lg:pl-6">
        <div>
          <h2 className="text-sm font-bold text-foreground flex items-center gap-1.5">
            <Award className="w-4 h-4 text-amber-400" />
            Badges & Achievements
          </h2>
          <p className="text-[11px] text-muted-foreground">Unlock rewards by sharing prompt architectures.</p>
        </div>

        <div className="flex flex-col gap-3">
          {achievements.map((badge, index) => (
            <div
              key={index}
              className={`p-4 rounded-xl border flex items-center gap-3 transition-all ${
                badge.unlocked
                  ? "bg-gradient-to-br from-amber-950/10 to-amber-900/5 border-amber-500/10"
                  : "bg-secondary/10 border-border/50 opacity-60"
              }`}
            >
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                badge.unlocked ? "bg-amber-500/10 text-amber-400" : "bg-secondary text-muted-foreground"
              }`}>
                <Star className="w-5 h-5" />
              </div>
              <div className="min-w-0 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-foreground truncate">{badge.title}</span>
                  <span className="text-[9px] font-bold text-amber-400 shrink-0">{badge.points}</span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">{badge.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
