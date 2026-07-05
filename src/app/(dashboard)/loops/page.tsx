"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import LoopBuilder from "@/components/loop/LoopBuilder";
import {
  Workflow,
  Search,
  Plus,
  ArrowLeft,
  Trash2,
  Copy,
  GitFork,
  ChevronRight,
  Loader2,
  Calendar,
  Sparkles
} from "lucide-react";

interface Loop {
  id: string;
  title: string;
  description: string;
  visibility: string;
  createdAt: string;
  updatedAt: string;
  author: {
    username: string;
    avatarUrl: string | null;
  };
  _count?: {
    nodes: number;
  };
}

export default function LoopsPage() {
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState<"list" | "builder">("list");
  const [selectedLoopId, setSelectedLoopId] = useState<string | undefined>(undefined);
  const [loops, setLoops] = useState<Loop[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchLoops = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/loops?personal=true`);
      if (res.ok) {
        const data = await res.json();
        setLoops(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (viewMode === "list") {
      fetchLoops();
    }
  }, [viewMode]);

  const handleCreateNew = () => {
    setSelectedLoopId(undefined);
    setViewMode("builder");
  };

  const handleEditLoop = (id: string) => {
    setSelectedLoopId(id);
    setViewMode("builder");
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this Loop workflow?")) return;

    try {
      const res = await fetch(`/api/loops/${id}`, { method: "DELETE" });
      if (res.ok) {
        setLoops((prev) => prev.filter((l) => l.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDuplicate = async (loop: Loop, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const detailRes = await fetch(`/api/loops/${loop.id}`);
      if (!detailRes.ok) return;
      const detailData = await detailRes.json();

      const res = await fetch("/api/loops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${loop.title} (Copy)`,
          description: loop.description,
          visibility: "PRIVATE",
          nodes: detailData.nodes,
          connections: detailData.connections,
        }),
      });

      if (res.ok) {
        fetchLoops();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredLoops = loops.filter(
    (l) =>
      l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {viewMode === "list" ? (
        <div className="space-y-6 animate-in fade-in duration-500">
          {/* Header toolbar */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative w-full md:max-w-sm">
              <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search loops..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-card border border-border rounded-xl text-sm focus:outline-none focus:border-primary/60 text-foreground"
              />
            </div>

            <button
              onClick={handleCreateNew}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-black font-semibold text-xs flex items-center gap-1.5 shadow-lg shadow-purple-500/10 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-black" />
              Create Loop Builder
            </button>
          </div>

          {/* Loops List Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : filteredLoops.length === 0 ? (
            <div className="p-20 text-center border border-dashed border-border rounded-2xl text-muted-foreground space-y-3">
              <Workflow className="w-8 h-8 mx-auto text-muted-foreground/60" />
              <p className="font-semibold text-sm">No loop pipelines found</p>
              <p className="text-xs">Create your first chain workflow template using the button above.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredLoops.map((loop) => (
                <div
                  key={loop.id}
                  onClick={() => handleEditLoop(loop.id)}
                  className="p-5 rounded-2xl border border-border bg-card/30 hover:border-cyan-500/40 hover:bg-secondary/5 transition-all flex flex-col justify-between gap-4 cursor-pointer group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-secondary border border-border text-muted-foreground font-semibold">
                        {loop.visibility}
                      </span>
                      <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => handleDuplicate(loop, e)}
                          className="p-1 rounded bg-secondary/80 text-muted-foreground hover:text-foreground"
                          title="Duplicate Loop"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(loop.id, e)}
                          className="p-1 rounded bg-secondary/80 text-red-400/80 hover:text-red-400"
                          title="Delete Loop"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <h4 className="font-bold text-sm text-foreground">{loop.title}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {loop.description || "No description provided."}
                    </p>
                  </div>

                  <div className="border-t border-border/60 pt-3 flex items-center justify-between text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(loop.updatedAt).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1 text-cyan-400 font-bold bg-cyan-400/5 px-2 py-0.5 rounded-full border border-cyan-400/10">
                      Chained Blocks
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4 animate-in slide-in-from-bottom duration-300">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setViewMode("list")}
              className="text-xs font-semibold text-muted-foreground hover:text-foreground flex items-center gap-1 bg-secondary/20 hover:bg-secondary/40 border border-border px-3 py-1.5 rounded-xl cursor-pointer transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Return to Loops Canvas
            </button>

            <span className="text-xs text-muted-foreground flex items-center gap-1 bg-primary/10 px-2 py-0.5 rounded-full text-primary font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              Interactive Canvas
            </span>
          </div>

          <LoopBuilder loopId={selectedLoopId} onSaveSuccess={() => setViewMode("list")} />
        </div>
      )}
    </div>
  );
}
