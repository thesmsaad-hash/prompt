"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { FolderHeart, Plus, Loader2, FolderOpen, ArrowRight } from "lucide-react";

interface Collection {
  id: string;
  title: string;
  description: string | null;
  visibility: string;
  createdAt: string;
}

export default function CollectionsPage() {
  const { user } = useAuth();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const fetchCollections = async () => {
    try {
      const res = await fetch("/api/collections");
      if (res.ok) {
        const data = await res.json();
        setCollections(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollections();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    try {
      const res = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      });
      if (res.ok) {
        fetchCollections();
        setTitle("");
        setDescription("");
        setShowModal(false);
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

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <FolderHeart className="w-5 h-5 text-purple-400" />
            My Custom Collections
          </h2>
          <p className="text-xs text-muted-foreground">Assemble custom folder structures to catalog related loops and prompts.</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-black font-semibold text-xs flex items-center gap-1.5 shadow-lg shadow-purple-500/10 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-black" />
          New Collection
        </button>
      </div>

      {collections.length === 0 ? (
        <div className="p-20 text-center border border-dashed border-border rounded-2xl text-muted-foreground space-y-3">
          <FolderHeart className="w-8 h-8 mx-auto text-muted-foreground/60 animate-pulse" />
          <p className="font-semibold text-sm">No custom collections</p>
          <p className="text-xs">Create folders to structure and group your workflows.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {collections.map((col) => (
            <div
              key={col.id}
              className="p-5 rounded-2xl border border-border bg-card/30 hover:border-purple-500/20 transition-all flex flex-col justify-between gap-4 group"
            >
              <div className="space-y-2">
                <FolderOpen className="w-6 h-6 text-purple-400" />
                <h4 className="font-bold text-sm text-foreground">{col.title}</h4>
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                  {col.description || "No description provided."}
                </p>
              </div>

              <div className="border-t border-border/60 pt-3 flex items-center justify-between text-[10px] text-muted-foreground">
                <span>{col.visibility} Folder</span>
                <span className="flex items-center gap-1 text-[11px] group-hover:text-primary transition-colors cursor-pointer">
                  Browse items
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Collection Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-card w-full max-w-md rounded-2xl border border-border p-6 shadow-2xl space-y-4 glass-premium">
            <h3 className="text-sm font-bold">Create Collection Folder</h3>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-muted-foreground uppercase text-[10px]">Folder Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Marketing Copy Blocks"
                  className="w-full px-3 py-2 bg-secondary/30 border border-border rounded-xl focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-muted-foreground uppercase text-[10px]">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Collections containing landing assets and outbound chains"
                  rows={3}
                  className="w-full px-3 py-2 bg-secondary/30 border border-border rounded-xl focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border border-border rounded-xl text-xs font-semibold text-muted-foreground hover:bg-secondary/40"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-black font-bold text-xs"
              >
                Create Folder
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
