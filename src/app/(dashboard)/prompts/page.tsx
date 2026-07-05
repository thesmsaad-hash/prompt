"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  Sparkles,
  Terminal,
  Search,
  Plus,
  Trash2,
  Edit2,
  Copy,
  GitFork,
  ArrowRight,
  TrendingUp,
  Sliders,
  History,
  Check,
  Eye,
  Loader2,
  Clipboard,
  ChevronDown
} from "lucide-react";

interface Prompt {
  id: string;
  title: string;
  description: string;
  category: string;
  promptText: string;
  variables: string; // JSON string array
  tags: string; // JSON string array
  visibility: string;
  difficulty: string;
  language: string;
  expectedOutput: string | null;
  costEstimate: number;
  authorId: string;
  createdAt: string;
  updatedAt: string;
  isFavorite?: boolean;
  versions?: any[];
}

export default function PromptsPage() {
  const { user, deductCredits } = useAuth();
  const [activeTab, setActiveTab] = useState<"manager" | "improver">("manager");
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editId, setEditId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Marketing");
  const [promptText, setPromptText] = useState("");
  const [variablesInput, setVariablesInput] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [visibility, setVisibility] = useState("PUBLIC");
  const [difficulty, setDifficulty] = useState("BEGINNER");
  const [language, setLanguage] = useState("ENGLISH");
  const [expectedOutput, setExpectedOutput] = useState("");
  const [showVersionId, setShowVersionId] = useState<string | null>(null);

  // Improver States
  const [improverInput, setImproverInput] = useState("");
  const [improverLoading, setImproverLoading] = useState(false);
  const [improvedResult, setImprovedResult] = useState<any | null>(null);
  const [improverError, setImproverError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = ["All", "Marketing", "Development", "Sales", "Writing", "Productivity"];

  const fetchPrompts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/prompts?personal=true&category=${selectedCategory}&search=${searchQuery}`);
      if (res.ok) {
        const data = await res.json();
        setPrompts(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrompts();
  }, [selectedCategory, searchQuery]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !promptText) return;

    const payload = {
      title,
      description,
      category,
      promptText,
      variables: variablesInput.split(",").map((v) => v.trim()).filter((v) => v.length > 0),
      tags: tagsInput.split(",").map((t) => t.trim()).filter((t) => t.length > 0),
      visibility,
      difficulty,
      language,
      expectedOutput,
    };

    try {
      if (formMode === "create") {
        const res = await fetch("/api/prompts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          fetchPrompts();
          resetForm();
        }
      } else {
        const res = await fetch(`/api/prompts/${editId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, changeLog: "Details updated" }),
        });
        if (res.ok) {
          fetchPrompts();
          resetForm();
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const startEdit = (prompt: Prompt) => {
    setFormMode("edit");
    setEditId(prompt.id);
    setTitle(prompt.title);
    setDescription(prompt.description);
    setCategory(prompt.category);
    setPromptText(prompt.promptText);
    
    const parsedVars = JSON.parse(prompt.variables);
    setVariablesInput(Array.isArray(parsedVars) ? parsedVars.join(", ") : "");

    const parsedTags = JSON.parse(prompt.tags);
    setTagsInput(Array.isArray(parsedTags) ? parsedTags.join(", ") : "");
    
    setVisibility(prompt.visibility);
    setDifficulty(prompt.difficulty);
    setLanguage(prompt.language);
    setExpectedOutput(prompt.expectedOutput || "");
    setShowForm(true);
  };

  const deletePrompt = async (id: string) => {
    if (!confirm("Are you sure you want to delete this prompt?")) return;
    try {
      const res = await fetch(`/api/prompts/${id}`, { method: "DELETE" });
      if (res.ok) {
        setPrompts((prev) => prev.filter((p) => p.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const duplicatePrompt = async (prompt: Prompt) => {
    try {
      const res = await fetch("/api/prompts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${prompt.title} (Copy)`,
          description: prompt.description,
          category: prompt.category,
          promptText: prompt.promptText,
          variables: JSON.parse(prompt.variables),
          tags: JSON.parse(prompt.tags),
          visibility: "PRIVATE",
          difficulty: prompt.difficulty,
          language: prompt.language,
          expectedOutput: prompt.expectedOutput,
        }),
      });
      if (res.ok) {
        fetchPrompts();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleImprove = async () => {
    if (!improverInput.trim()) return;
    setImproverError("");
    setImprovedResult(null);

    if ((user?.currentCredits ?? 0) < 2) {
      setImproverError("You don't have enough credits. (Requires 2 Credits)");
      return;
    }

    setImproverLoading(true);
    try {
      const res = await fetch("/api/prompts/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: improverInput }),
      });
      const data = await res.json();
      if (res.ok) {
        setImprovedResult(data);
        // Sync local credits state
        await deductCredits(2, "IMPROVE_PROMPT");
      } else {
        setImproverError(data.error || "Failed to optimize prompt");
      }
    } catch (e) {
      setImproverError("Failed to reach optimizer service.");
    } finally {
      setImproverLoading(false);
    }
  };

  const saveImprovedAsPrompt = async () => {
    if (!improvedResult) return;
    try {
      const res = await fetch("/api/prompts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Optimized Prompt: " + (title || "Refined Task"),
          description: "Synthesized using Prompt Improver Workspace",
          category: "Productivity",
          promptText: improvedResult.improvedPrompt,
          variables: ["topic"],
          tags: ["improved", "ai-optimized"],
          visibility: "PRIVATE",
        }),
      });
      if (res.ok) {
        alert("Optimized prompt saved to your library!");
        setActiveTab("manager");
        fetchPrompts();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setFormMode("create");
    setEditId("");
    setTitle("");
    setDescription("");
    setCategory("Marketing");
    setPromptText("");
    setVariablesInput("");
    setTagsInput("");
    setVisibility("PUBLIC");
    setDifficulty("BEGINNER");
    setLanguage("ENGLISH");
    setExpectedOutput("");
  };

  return (
    <div className="space-y-6">
      {/* Workspace Tabs */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab("manager")}
          className={`px-4 py-2 font-semibold text-sm transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === "manager"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Terminal className="w-4 h-4" />
          Prompt Manager
        </button>
        <button
          onClick={() => setActiveTab("improver")}
          className={`px-4 py-2 font-semibold text-sm transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === "improver"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Sparkles className="w-4 h-4 text-purple-400" />
          Improver Laboratory
        </button>
      </div>

      {activeTab === "manager" ? (
        <div className="space-y-6">
          {/* Toolbar */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative w-full md:max-w-sm">
              <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search prompt templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-card border border-border rounded-xl text-sm focus:outline-none focus:border-primary/60"
              />
            </div>

            <button
              onClick={() => {
                setFormMode("create");
                setShowForm(true);
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-black font-semibold text-xs flex items-center gap-1.5 shadow-lg shadow-purple-500/10 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-black" />
              Create Prompt
            </button>
          </div>

          {/* Categories list */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-primary/10 text-primary border-primary"
                    : "bg-secondary/40 border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Form Modal / Overlay */}
          {showForm && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-card w-full max-w-2xl rounded-2xl border border-border p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4 glass-premium">
                <h3 className="text-lg font-bold">
                  {formMode === "create" ? "Create Prompt Template" : "Modify Prompt Template"}
                </h3>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-muted-foreground uppercase">Title</label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full px-3 py-2 bg-secondary/30 border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
                        placeholder="SEO Article Composer"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-muted-foreground uppercase">Category</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-3 py-2 bg-[#18181b] border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
                      >
                        {categories.slice(1).map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground uppercase">Description</label>
                    <input
                      type="text"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full px-3 py-2 bg-secondary/30 border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
                      placeholder="High-converting articles based on a topic"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground uppercase">Prompt Context</label>
                    <textarea
                      value={promptText}
                      onChange={(e) => setPromptText(e.target.value)}
                      rows={5}
                      className="w-full px-3 py-2 bg-secondary/30 border border-border rounded-xl text-sm focus:outline-none focus:border-primary font-mono"
                      placeholder="You are an SEO expert. Write an article about {{topic}} targeting {{keywords}}..."
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-muted-foreground uppercase">Variables (Comma-separated)</label>
                      <input
                        type="text"
                        value={variablesInput}
                        onChange={(e) => setVariablesInput(e.target.value)}
                        className="w-full px-3 py-2 bg-secondary/30 border border-border rounded-xl text-sm focus:outline-none"
                        placeholder="topic, keywords, tone"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-muted-foreground uppercase">Tags (Comma-separated)</label>
                      <input
                        type="text"
                        value={tagsInput}
                        onChange={(e) => setTagsInput(e.target.value)}
                        className="w-full px-3 py-2 bg-secondary/30 border border-border rounded-xl text-sm focus:outline-none"
                        placeholder="seo, writing, blog"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-muted-foreground uppercase">Visibility</label>
                      <select
                        value={visibility}
                        onChange={(e) => setVisibility(e.target.value)}
                        className="w-full px-3 py-2 bg-[#18181b] border border-border rounded-xl text-xs focus:outline-none"
                      >
                        <option value="PUBLIC">Public (Community)</option>
                        <option value="PRIVATE">Private (Only Me)</option>
                        <option value="DRAFT">Draft</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-muted-foreground uppercase">Difficulty</label>
                      <select
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value)}
                        className="w-full px-3 py-2 bg-[#18181b] border border-border rounded-xl text-xs focus:outline-none"
                      >
                        <option value="BEGINNER">Beginner</option>
                        <option value="INTERMEDIATE">Intermediate</option>
                        <option value="ADVANCED">Advanced</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-muted-foreground uppercase">Language</label>
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full px-3 py-2 bg-[#18181b] border border-border rounded-xl text-xs focus:outline-none"
                      >
                        <option value="ENGLISH">English</option>
                        <option value="SPANISH">Spanish</option>
                        <option value="FRENCH">French</option>
                        <option value="GERMAN">German</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-4 py-2 border border-border rounded-xl text-xs font-semibold text-muted-foreground hover:bg-secondary/40"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-black font-bold text-xs"
                    >
                      {formMode === "create" ? "Save Prompt" : "Save Changes"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Prompts list */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : prompts.length === 0 ? (
            <div className="p-20 text-center border border-dashed border-border rounded-2xl text-muted-foreground space-y-2">
              <Terminal className="w-8 h-8 mx-auto text-muted-foreground/60" />
              <p className="font-semibold text-sm">No prompts found</p>
              <p className="text-xs">Create your first prompt template using the button above.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {prompts.map((prompt) => (
                <div
                  key={prompt.id}
                  className="p-5 rounded-2xl border border-border bg-card/30 hover:border-primary/40 transition-all flex flex-col justify-between gap-4 group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-secondary border border-border text-muted-foreground font-semibold">
                        {prompt.category}
                      </span>
                      <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard.writeText(prompt.promptText);
                            setCopiedId(prompt.id);
                            setTimeout(() => setCopiedId(null), 2000);
                          }}
                          className={`p-1 rounded bg-secondary/80 transition-all ${
                            copiedId === prompt.id ? "text-emerald-400" : "text-muted-foreground hover:text-foreground"
                          }`}
                          title="Copy prompt text to clipboard"
                        >
                          {copiedId === prompt.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Clipboard className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          onClick={() => startEdit(prompt)}
                          className="p-1 rounded bg-secondary/80 text-muted-foreground hover:text-foreground"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => duplicatePrompt(prompt)}
                          className="p-1 rounded bg-secondary/80 text-muted-foreground hover:text-foreground"
                          title="Duplicate"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deletePrompt(prompt.id)}
                          className="p-1 rounded bg-secondary/80 text-red-400/80 hover:text-red-400"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <h4 className="font-bold text-sm text-foreground">{prompt.title}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {prompt.description || "No description provided."}
                    </p>
                  </div>

                  {/* Details block & Version history preview toggle */}
                  <div className="border-t border-border/60 pt-3 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>Difficulty: <strong className="text-foreground">{prompt.difficulty}</strong></span>
                      <span>Visibility: <strong className="text-foreground">{prompt.visibility}</strong></span>
                    </div>

                    <div className="relative">
                      <button
                        onClick={() => setShowVersionId(showVersionId === prompt.id ? null : prompt.id)}
                        className="text-[11px] text-primary font-semibold flex items-center gap-1 hover:underline cursor-pointer"
                      >
                        <History className="w-3.5 h-3.5" />
                        Version History
                        <ChevronDown className="w-3 h-3" />
                      </button>

                      {showVersionId === prompt.id && (
                        <div className="absolute left-0 mt-1 w-full bg-[#18181b] border border-border rounded-xl p-3 z-30 space-y-2 shadow-xl text-xs font-mono">
                          <p className="font-bold text-foreground text-[10px] uppercase border-b border-border/60 pb-1">Versions Log</p>
                          <div className="max-h-24 overflow-y-auto space-y-1.5">
                            <div className="flex justify-between text-[10px] text-primary">
                              <span>v1.0.0</span>
                              <span>Initial Import</span>
                            </div>
                            {/* In production this pulls dynamically */}
                            <div className="flex justify-between text-[10px] text-muted-foreground">
                              <span>v1.0.1</span>
                              <span>Tags expanded</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* PROMPT IMPROVER LABORATORY WORKSPACE */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl border border-border bg-card/30 space-y-4">
            <div>
              <h3 className="font-bold text-base text-foreground flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                Original Prompt Laboratory
              </h3>
              <p className="text-xs text-muted-foreground">
                Paste your basic prompt. The AI improver will optimize the persona, context, structure, and readability constraints.
              </p>
            </div>

            <textarea
              value={improverInput}
              onChange={(e) => setImproverInput(e.target.value)}
              placeholder="e.g. write a coding script in typescript to read files"
              rows={8}
              className="w-full p-4 bg-secondary/20 border border-border/80 rounded-xl text-sm focus:outline-none focus:border-primary font-mono text-foreground placeholder:text-muted-foreground/60"
            />

            <div className="flex items-center justify-between border-t border-border/60 pt-4">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                Cost: <strong className="text-primary">2 Credits</strong>
              </span>

              <button
                onClick={handleImprove}
                disabled={improverLoading || !improverInput.trim()}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-black font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-purple-500/10 cursor-pointer disabled:opacity-50"
              >
                {improverLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-black" />
                    Optimizing Persona...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-black" />
                    Improve Prompt
                  </>
                )}
              </button>
            </div>

            {improverError && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 text-center font-medium">
                {improverError}
              </div>
            )}
          </div>

          <div className="p-5 rounded-2xl border border-border bg-card/30 space-y-6 min-h-[300px] flex flex-col justify-between">
            {improvedResult ? (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm">Optimized Comparison View</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/20 text-primary font-bold">
                      Improvement Score: {improvedResult.score}%
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      Cost: ${improvedResult.costEstimate} (mock)
                    </span>
                  </div>
                </div>

                {/* Score Meters */}
                <div className="grid grid-cols-2 gap-3 p-3 bg-secondary/20 rounded-xl border border-border/50 text-xs">
                  {Object.entries(improvedResult.metrics).map(([key, val]: [string, any]) => (
                    <div key={key} className="space-y-1">
                      <div className="flex justify-between text-[10px] text-muted-foreground capitalize">
                        <span>{key}</span>
                        <span className="font-semibold text-foreground">{val}%</span>
                      </div>
                      <div className="w-full bg-secondary h-1 rounded-full overflow-hidden">
                        <div className="bg-primary h-full rounded-full" style={{ width: `${val}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Side by side preview */}
                <div className="space-y-3">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Original Draft</span>
                    <p className="p-3 bg-secondary/20 rounded-xl border border-border/40 text-xs text-muted-foreground font-mono leading-relaxed line-clamp-3">
                      {improvedResult.originalPrompt}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-primary uppercase">Improved Prompt Template</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(improvedResult.improvedPrompt);
                          setCopiedId("laboratory");
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                        className={`text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                          copiedId === "laboratory" ? "text-emerald-400" : "text-cyan-400 hover:text-cyan-300"
                        }`}
                        title="Copy to clipboard for external AI use"
                      >
                        {copiedId === "laboratory" ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Clipboard className="w-3 h-3" />
                            Copy to Clipboard
                          </>
                        )}
                      </button>
                    </div>
                    <textarea
                      readOnly
                      value={improvedResult.improvedPrompt}
                      rows={6}
                      className="w-full p-3 bg-secondary/30 border border-purple-500/10 rounded-xl text-xs text-foreground font-mono leading-relaxed focus:outline-none"
                    />
                  </div>
                </div>

                {/* Suggestions list */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block">Key Enhancements</span>
                  <ul className="space-y-1.5 text-xs text-muted-foreground">
                    {improvedResult.suggestions.map((sug: string, i: number) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{sug}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={saveImprovedAsPrompt}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-black font-bold text-xs hover:opacity-90 transition-all flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4 text-black" />
                  Save as Custom Prompt
                </button>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-muted-foreground p-10 space-y-3">
                <Sliders className="w-10 h-10 text-muted-foreground/40 animate-pulse" />
                <p className="font-semibold text-sm">Awaiting Laboratory Analysis</p>
                <p className="text-xs max-w-xs">
                  Paste your prompt in the left field and run the optimizer. Detailed comparison metrics will render here.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
