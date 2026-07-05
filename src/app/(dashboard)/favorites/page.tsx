"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { Heart, Star, Terminal, Workflow, Loader2, ArrowRight } from "lucide-react";

interface FavoriteItem {
  id: string;
  title: string;
  description: string;
  category: string;
  author: string;
  itemType: "prompt" | "loop";
}

export default function FavoritesPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFavs = async () => {
      try {
        const res = await fetch("/api/favorites");
        if (res.ok) {
          const data = await res.json();
          setItems(data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchFavs();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
          <Heart className="w-5 h-5 text-red-400 fill-red-400/20" />
          My Favorited Templates
        </h2>
        <p className="text-xs text-muted-foreground">Quick access bookmarks for prompt configurations and loop editors.</p>
      </div>

      {items.length === 0 ? (
        <div className="p-20 text-center border border-dashed border-border rounded-2xl text-muted-foreground space-y-3">
          <Heart className="w-8 h-8 mx-auto text-muted-foreground/60" />
          <p className="font-semibold text-sm">No bookmarked favorites</p>
          <p className="text-xs">Browse the community marketplace to bookmark prompt templates.</p>
          <Link href="/marketplace" className="inline-block mt-2 px-4 py-2 bg-secondary/80 text-foreground border border-border text-xs font-semibold rounded-xl hover:bg-secondary">
            Visit Marketplace
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <Link
              key={item.id}
              href={item.itemType === "prompt" ? "/prompts" : "/loops"}
              className="p-5 rounded-2xl border border-border bg-card/30 hover:border-red-400/30 hover:bg-secondary/5 transition-all flex flex-col justify-between gap-4 group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`text-[9px] px-2 py-0.5 rounded-full border uppercase tracking-wider font-extrabold flex items-center gap-1 ${
                    item.itemType === "prompt" ? "bg-purple-500/10 border-purple-500/20 text-primary" : "bg-cyan-500/10 border-cyan-500/20 text-cyan-400"
                  }`}>
                    {item.itemType === "prompt" ? <Terminal className="w-2.5 h-2.5" /> : <Workflow className="w-2.5 h-2.5" />}
                    {item.itemType}
                  </span>
                  <span className="text-[10px] text-muted-foreground">@{item.author}</span>
                </div>

                <h4 className="font-bold text-sm text-foreground">{item.title}</h4>
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="border-t border-border/60 pt-3 flex items-center justify-between text-[10px] text-muted-foreground group-hover:text-primary transition-colors">
                <span className="font-semibold">{item.category}</span>
                <span className="flex items-center gap-1">
                  Launch Editor
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
