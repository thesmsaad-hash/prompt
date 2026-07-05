"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  Search,
  SlidersHorizontal,
  Star,
  Heart,
  GitFork,
  MessageSquare,
  Bookmark,
  Share2,
  ChevronRight,
  Eye,
  Loader2,
  Send,
  Flag,
  Sparkles
} from "lucide-react";

interface MarketplaceItem {
  id: string;
  itemType: "prompt" | "loop";
  title: string;
  description: string;
  category: string;
  author: string;
  avatar: string | null;
  likesCount: number;
  rating: number;
  createdAt: string;
}

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: {
    username: string;
    avatarUrl: string | null;
  };
}

export default function MarketplacePage() {
  const { user } = useAuth();
  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all"); // all, prompt, loop
  const [sortFilter, setSortFilter] = useState("popular"); // popular, newest, rated

  // Drawer / Detailed View
  const [selectedItem, setSelectedItem] = useState<MarketplaceItem | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [userRating, setUserRating] = useState(0);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/marketplace?search=${search}&type=${typeFilter}&filter=${sortFilter}`);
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

  useEffect(() => {
    fetchItems();
  }, [typeFilter, sortFilter, search]);

  const toggleLike = async (item: MarketplaceItem, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const payload = item.itemType === "prompt" ? { promptId: item.id } : { loopId: item.id };
      const res = await fetch("/api/marketplace/like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setItems((prev) =>
          prev.map((i) => {
            if (i.id === item.id) {
              return {
                ...i,
                likesCount: data.liked ? i.likesCount + 1 : Math.max(0, i.likesCount - 1),
              };
            }
            return i;
          })
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleFork = async (item: MarketplaceItem, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      let res;
      if (item.itemType === "prompt") {
        res = await fetch("/api/prompts/fork", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ promptId: item.id }),
        });
      } else {
        // Fork loop API call
        res = await fetch("/api/loops", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: `${item.title} (Fork)`,
            description: item.description,
            visibility: "PRIVATE",
          }),
        });
      }

      if (res.ok) {
        alert("Template successfully forked to your workspace!");
      } else {
        const err = await res.json();
        alert("Fork failed: " + err.error);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const openDetails = async (item: MarketplaceItem) => {
    setSelectedItem(item);
    setComments([]);
    setNewComment("");
    setUserRating(0);
    setLoadingComments(true);

    try {
      const query = item.itemType === "prompt" ? `promptId=${item.id}` : `loopId=${item.id}`;
      const res = await fetch(`/api/marketplace/comment?${query}`);
      if (res.ok) {
        const data = await res.json();
        setComments(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingComments(false);
    }
  };

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedItem) return;

    try {
      const payload =
        selectedItem.itemType === "prompt"
          ? { promptId: selectedItem.id, content: newComment }
          : { loopId: selectedItem.id, content: newComment };

      const res = await fetch("/api/marketplace/comment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const comment = await res.json();
        setComments((prev) => [comment, ...prev]);
        setNewComment("");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const submitRating = async (stars: number) => {
    if (!selectedItem) return;
    setUserRating(stars);

    try {
      const payload =
        selectedItem.itemType === "prompt"
          ? { promptId: selectedItem.id, value: stars }
          : { loopId: selectedItem.id, value: stars };

      const res = await fetch("/api/marketplace/rate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        alert("Thank you for your rating!");
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters panel */}
      <div className="p-5 rounded-2xl border border-border bg-card/25 space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search prompt templates, loops, categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-secondary/30 border border-border rounded-xl text-sm focus:outline-none focus:border-primary/60 text-foreground"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            {/* Sort Filter */}
            <select
              value={sortFilter}
              onChange={(e) => setSortFilter(e.target.value)}
              className="px-3 py-2 bg-[#18181b] border border-border rounded-xl text-xs focus:outline-none text-foreground flex-1 md:flex-initial"
            >
              <option value="popular">Most Popular</option>
              <option value="newest">Newest Templates</option>
              <option value="rated">Highest Rated</option>
            </select>

            {/* Type Filter */}
            <div className="flex bg-[#18181b] p-0.5 rounded-xl border border-border flex-1 md:flex-initial">
              {["all", "prompt", "loop"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTypeFilter(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                    typeFilter === t
                      ? "bg-secondary text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Marketplace Grid list */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : items.length === 0 ? (
        <div className="p-20 text-center border border-dashed border-border rounded-2xl text-muted-foreground space-y-2">
          <Bookmark className="w-8 h-8 mx-auto opacity-40 animate-bounce" />
          <p className="font-semibold">No template packages found</p>
          <p className="text-xs">Adjust your search query or check back later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => openDetails(item)}
              className="p-5 rounded-2xl border border-border bg-card/30 hover:border-primary/40 hover:bg-secondary/5 transition-all flex flex-col justify-between gap-4 cursor-pointer group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`text-[9px] px-2 py-0.5 rounded-full border uppercase tracking-wider font-extrabold ${
                    item.itemType === "prompt" 
                      ? "bg-purple-500/10 border-purple-500/20 text-primary" 
                      : "bg-cyan-500/10 border-cyan-500/20 text-cyan-400"
                  }`}>
                    {item.itemType}
                  </span>
                  <span className="text-[10px] text-muted-foreground">{item.category}</span>
                </div>

                <h4 className="font-bold text-sm text-foreground">{item.title}</h4>
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {/* Card Footer actions */}
              <div className="border-t border-border/60 pt-3 flex items-center justify-between">
                {/* Author Card */}
                <div className="flex items-center gap-2">
                  <img
                    src={item.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=60&h=60&q=80"}
                    alt={item.author}
                    className="w-5.5 h-5.5 rounded-full border border-border"
                  />
                  <span className="text-[10px] text-muted-foreground font-semibold">@{item.author}</span>
                </div>

                {/* Rating & Likes count */}
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-0.5 text-[10px] text-purple-400 font-bold">
                    <Star className="w-3.5 h-3.5 fill-purple-400/20 text-purple-400" />
                    {item.rating.toFixed(1)}
                  </span>

                  <button
                    onClick={(e) => toggleLike(item, e)}
                    className="flex items-center gap-0.5 text-[10px] text-muted-foreground hover:text-red-400 transition-colors cursor-pointer"
                  >
                    <Heart className="w-3.5 h-3.5 text-muted-foreground hover:fill-red-400" />
                    {item.likesCount}
                  </button>

                  <button
                    onClick={(e) => handleFork(item, e)}
                    className="p-1 rounded hover:bg-secondary text-muted-foreground hover:text-foreground cursor-pointer"
                    title="Fork to workspace"
                  >
                    <GitFork className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Slide Drawer / Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card w-full max-w-xl rounded-2xl border border-border p-6 shadow-2xl space-y-5 max-h-[85vh] overflow-y-auto glass-premium glow-purple relative animate-in zoom-in-95 duration-200">
            {/* Close */}
            <button
              onClick={() => setSelectedItem(null)}
              className="absolute top-4 right-4 text-xs text-muted-foreground hover:text-foreground font-semibold cursor-pointer"
            >
              Close Drawer
            </button>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className={`text-[9px] px-2 py-0.5 rounded-full border uppercase tracking-wider font-extrabold ${
                  selectedItem.itemType === "prompt" 
                    ? "bg-purple-500/10 border-purple-500/20 text-primary" 
                    : "bg-cyan-500/10 border-cyan-500/20 text-cyan-400"
                }`}>
                  {selectedItem.itemType}
                </span>
                <span className="text-xs text-muted-foreground">{selectedItem.category}</span>
              </div>

              <h2 className="text-xl font-bold">{selectedItem.title}</h2>
              <p className="text-xs text-muted-foreground leading-relaxed">{selectedItem.description}</p>
            </div>

            {/* Author Profile */}
            <div className="p-3 bg-secondary/20 rounded-xl border border-border/50 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <img
                  src={selectedItem.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=60&h=60&q=80"}
                  alt={selectedItem.author}
                  className="w-8 h-8 rounded-full border border-border"
                />
                <span className="font-semibold">Created by @{selectedItem.author}</span>
              </div>
              <button
                onClick={(e) => handleFork(selectedItem, e)}
                className="px-3 py-1.5 rounded-lg bg-primary text-black font-semibold hover:opacity-90 transition-all flex items-center gap-1 cursor-pointer text-[10px]"
              >
                <GitFork className="w-3 h-3 text-black" />
                Fork Template
              </button>
            </div>

            {/* User rating interaction */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Evaluate Template</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => submitRating(star)}
                    className="p-0.5 text-muted-foreground hover:text-purple-400 cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        (userRating || Math.round(selectedItem.rating)) >= star
                          ? "fill-purple-400 text-purple-400"
                          : "text-muted-foreground"
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs text-muted-foreground ml-2 font-semibold">
                  (Current rating: {selectedItem.rating.toFixed(1)} / 5)
                </span>
              </div>
            </div>

            {/* Comments block */}
            <div className="border-t border-border/60 pt-4 space-y-4">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                Comments Feed ({comments.length})
              </span>

              {/* New Comment Form */}
              <form onSubmit={submitComment} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Share your thoughts on this template..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="flex-1 px-3 py-2 bg-secondary/30 border border-border rounded-xl text-xs focus:outline-none"
                  required
                />
                <button
                  type="submit"
                  className="px-3 py-2 bg-secondary border border-border hover:bg-secondary/60 text-muted-foreground hover:text-foreground rounded-xl flex items-center justify-center cursor-pointer transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>

              {/* Comments Feed List */}
              {loadingComments ? (
                <div className="flex justify-center py-4">
                  <Loader2 className="w-5 h-5 animate-spin text-primary" />
                </div>
              ) : comments.length === 0 ? (
                <p className="text-center text-[11px] text-muted-foreground py-2">No comments yet. Be the first!</p>
              ) : (
                <div className="space-y-3 max-h-40 overflow-y-auto">
                  {comments.map((c) => (
                    <div key={c.id} className="p-2.5 bg-secondary/10 border border-border/40 rounded-xl space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                        <span className="font-semibold text-foreground">@{c.user.username}</span>
                        <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-normal">{c.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
