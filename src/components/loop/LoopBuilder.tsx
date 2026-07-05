"use client";

import React, { useState, useCallback, useMemo, useEffect } from "react";
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Handle,
  Position,
  Connection,
  Edge
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  Play,
  Save,
  Download,
  Upload,
  Plus,
  Trash2,
  HelpCircle,
  FileCode,
  Sliders,
  Settings,
  Layers,
  Sparkles,
  Loader2,
  Workflow
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

// --- Custom Node Components ---

const nodeHeaderColor: Record<string, string> = {
  Start: "bg-emerald-500",
  Input: "bg-blue-500",
  Prompt: "bg-purple-500",
  Condition: "bg-amber-500",
  Transform: "bg-cyan-500",
  Output: "bg-pink-500",
  Export: "bg-indigo-500",
  Delay: "bg-yellow-600",
  Notes: "bg-zinc-500",
  End: "bg-red-500",
};

function CustomWorkflowNode({ data, type, selected }: any) {
  const headerBg = nodeHeaderColor[type] || "bg-primary";
  const isStart = type === "Start";
  const isEnd = type === "End";

  return (
    <div
      className={`min-w-[180px] rounded-xl border bg-card/90 shadow-xl overflow-hidden backdrop-blur-sm transition-all ${
        selected ? "border-primary ring-2 ring-primary/40 scale-102" : "border-border"
      }`}
    >
      {/* Handles */}
      {!isStart && (
        <Handle
          type="target"
          position={Position.Left}
          style={{ width: 8, height: 8, background: "var(--primary)" }}
        />
      )}

      {/* Header */}
      <div className={`px-3 py-1.5 flex items-center justify-between text-[11px] font-black text-black uppercase tracking-wider ${headerBg}`}>
        <span>{type}</span>
        <span className="opacity-80">#{data.label ? "Set" : "Idle"}</span>
      </div>

      {/* Body */}
      <div className="p-3 space-y-1 bg-secondary/10">
        <div className="font-semibold text-xs text-foreground truncate">
          {data.label || "Untitled Block"}
        </div>
        {data.promptText && (
          <p className="text-[10px] text-muted-foreground truncate leading-snug">
            {data.promptText}
          </p>
        )}
        {data.inputs && Array.isArray(data.inputs) && (
          <div className="flex flex-wrap gap-1 pt-1">
            {data.inputs.map((inp: string) => (
              <span key={inp} className="text-[8px] px-1 py-0.2 rounded bg-secondary text-muted-foreground border border-border/80">
                {inp}
              </span>
            ))}
          </div>
        )}
      </div>

      {!isEnd && (
        <Handle
          type="source"
          position={Position.Right}
          style={{ width: 8, height: 8, background: "var(--primary)" }}
        />
      )}
    </div>
  );
}

// Register custom React Flow nodes
const nodeTypes = {
  Start: (props: any) => <CustomWorkflowNode {...props} type="Start" />,
  Input: (props: any) => <CustomWorkflowNode {...props} type="Input" />,
  Prompt: (props: any) => <CustomWorkflowNode {...props} type="Prompt" />,
  Condition: (props: any) => <CustomWorkflowNode {...props} type="Condition" />,
  Transform: (props: any) => <CustomWorkflowNode {...props} type="Transform" />,
  Output: (props: any) => <CustomWorkflowNode {...props} type="Output" />,
  Export: (props: any) => <CustomWorkflowNode {...props} type="Export" />,
  Delay: (props: any) => <CustomWorkflowNode {...props} type="Delay" />,
  Notes: (props: any) => <CustomWorkflowNode {...props} type="Notes" />,
  End: (props: any) => <CustomWorkflowNode {...props} type="End" />,
};

interface LoopBuilderProps {
  loopId?: string;
  onSaveSuccess?: () => void;
}

export default function LoopBuilder({ loopId, onSaveSuccess }: LoopBuilderProps) {
  const { user, deductCredits } = useAuth();
  const [nodes, setNodes, onNodesChange] = useNodesState<any>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<any>([]);
  const [title, setTitle] = useState("My Advanced Loop");
  const [description, setDescription] = useState("Chained workflows automated");
  const [visibility, setVisibility] = useState("PUBLIC");
  
  // Selected Node State
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  
  // Simulation Modal States
  const [showSimulator, setShowSimulator] = useState(false);
  const [inputs, setInputs] = useState<Record<string, string>>({ topic: "AI Systems", tone: "Professional" });
  const [simulating, setSimulating] = useState(false);
  const [simLog, setSimLog] = useState("");
  const [simResult, setSimResult] = useState("");
  const [simError, setSimError] = useState("");

  const selectedNode = useMemo(() => {
    return nodes.find((n) => n.id === selectedNodeId) || null;
  }, [nodes, selectedNodeId]);

  // Load existing loop if provided
  useEffect(() => {
    if (!loopId) {
      // Default template initialization
      setNodes([
        {
          id: "start-node",
          type: "Start",
          position: { x: 50, y: 150 },
          data: { label: "Start Trigger" },
        },
        {
          id: "input-node",
          type: "Input",
          position: { x: 250, y: 150 },
          data: { label: "Launch Fields", inputs: ["topic", "tone"] },
        },
        {
          id: "prompt-node",
          type: "Prompt",
          position: { x: 450, y: 150 },
          data: {
            label: "Compose Article",
            promptText: "Draft an essay on {{topic}} using a {{tone}} tone.",
          },
        },
        {
          id: "end-node",
          type: "End",
          position: { x: 670, y: 150 },
          data: { label: "Completed" },
        },
      ]);
      setEdges([
        { id: "e1", source: "start-node", target: "input-node" },
        { id: "e2", source: "input-node", target: "prompt-node" },
        { id: "e3", source: "prompt-node", target: "end-node" },
      ]);
      return;
    }

    const loadLoop = async () => {
      try {
        const res = await fetch(`/api/loops/${loopId}`);
        if (res.ok) {
          const data = await res.json();
          setTitle(data.title);
          setDescription(data.description);
          setVisibility(data.visibility);
          setNodes(data.nodes);
          setEdges(data.connections);
        }
      } catch (e) {
        console.error(e);
      }
    };

    loadLoop();
  }, [loopId]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const addBlock = (type: string) => {
    const id = `${type.toLowerCase()}-${Math.floor(Math.random() * 1000)}`;
    const newNode = {
      id,
      type,
      position: { x: 100 + Math.random() * 200, y: 100 + Math.random() * 100 },
      data: {
        label: `New ${type}`,
        promptText: type === "Prompt" ? "Enter prompt template..." : undefined,
        inputs: type === "Input" ? ["topic"] : undefined,
        transformScript: type === "Transform" ? "Clean output" : undefined,
      },
    };
    setNodes((nds) => [...nds, newNode]);
    setSelectedNodeId(id);
  };

  const deleteSelectedNode = () => {
    if (!selectedNodeId) return;
    setNodes((nds) => nds.filter((n) => n.id !== selectedNodeId));
    setEdges((eds) => eds.filter((e) => e.source !== selectedNodeId && e.target !== selectedNodeId));
    setSelectedNodeId(null);
  };

  const updateNodeData = (field: string, val: any) => {
    if (!selectedNodeId) return;
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id === selectedNodeId) {
          return {
            ...n,
            data: { ...n.data, [field]: val },
          };
        }
        return n;
      })
    );
  };

  const saveWorkflow = async () => {
    const payload = {
      title,
      description,
      visibility,
      nodes,
      connections: edges,
    };

    try {
      const url = loopId ? `/api/loops/${loopId}` : "/api/loops";
      const method = loopId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        alert("Workflow saved successfully!");
        if (onSaveSuccess) onSaveSuccess();
      } else {
        const err = await res.json();
        alert("Error: " + err.error);
      }
    } catch (e) {
      alert("Failed to save workflow.");
    }
  };

  // Import / Export JSON local file structure
  const exportJson = () => {
    const workflow = { title, description, visibility, nodes, edges };
    const blob = new Blob([JSON.stringify(workflow, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${title.toLowerCase().replace(/\s+/g, "_")}_workflow.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const workflow = JSON.parse(event.target?.result as string);
        if (workflow.title) setTitle(workflow.title);
        if (workflow.description) setDescription(workflow.description);
        if (workflow.nodes) setNodes(workflow.nodes);
        if (workflow.edges) setEdges(workflow.edges);
      } catch (err) {
        alert("Invalid file format. Make sure it's a valid JSON Loop template.");
      }
    };
    reader.readAsText(file);
  };

  // Simulation execution handler
  const runSimulation = async () => {
    if ((user?.currentCredits ?? 0) < 10) {
      setSimError("You don't have enough credits. (Requires 10 Credits)");
      return;
    }

    setSimError("");
    setSimulating(true);
    setSimLog("");
    setSimResult("");

    try {
      const res = await fetch("/api/loops/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nodes, connections: edges, inputs }),
      });
      const data = await res.json();
      if (res.ok) {
        setSimLog(data.log);
        setSimResult(data.result);
        await deductCredits(10, "RUN_WORKFLOW");
      } else {
        setSimError(data.error || "Simulation run failed");
      }
    } catch (e) {
      setSimError("Server connection error during simulator run");
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div className="flex flex-col h-[80vh] border border-border rounded-2xl overflow-hidden bg-card/10 glass animate-in fade-in duration-500">
      {/* Top Menu bar */}
      <div className="h-14 border-b border-border bg-card/40 px-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Workflow className="w-5 h-5 text-cyan-400 shrink-0" />
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-transparent font-bold text-sm text-foreground focus:outline-none border-b border-transparent hover:border-border focus:border-primary truncate max-w-[200px] md:max-w-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* File tools */}
          <button
            onClick={exportJson}
            className="p-2 rounded-xl border border-border/80 text-muted-foreground hover:text-foreground bg-secondary/20 hover:bg-secondary/40 transition-all"
            title="Export JSON template"
          >
            <Download className="w-4 h-4" />
          </button>
          
          <label className="p-2 rounded-xl border border-border/80 text-muted-foreground hover:text-foreground bg-secondary/20 hover:bg-secondary/40 transition-all cursor-pointer" title="Import JSON template">
            <Upload className="w-4 h-4" />
            <input type="file" onChange={importJson} accept=".json" className="hidden" />
          </label>

          <span className="w-px h-6 bg-border mx-1" />

          <button
            onClick={() => setShowSimulator(true)}
            className="px-3.5 py-1.5 rounded-xl border border-cyan-500/20 bg-cyan-950/20 hover:bg-cyan-950/40 text-cyan-400 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow shadow-cyan-500/5"
          >
            <Play className="w-3.5 h-3.5 fill-cyan-400/10" />
            Run Simulation
          </button>

          <button
            onClick={saveWorkflow}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-black text-xs font-bold transition-all hover:opacity-90 flex items-center gap-1.5 cursor-pointer shadow-lg shadow-purple-500/10"
          >
            <Save className="w-3.5 h-3.5 text-black" />
            Save Loop
          </button>
        </div>
      </div>

      {/* Main Builder Grid */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Toolbar - Adding nodes */}
        <div className="w-52 border-r border-border bg-card/25 p-4 flex flex-col gap-4 overflow-y-auto shrink-0 select-none">
          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground">Blocks Toolkit</h4>
            <p className="text-[10px] text-muted-foreground mt-0.5">Click to inject workflow node</p>
          </div>

          <div className="flex flex-col gap-2">
            {Object.keys(nodeHeaderColor).map((type) => (
              <button
                key={type}
                onClick={() => addBlock(type)}
                className="w-full px-3 py-2 rounded-xl bg-secondary/30 hover:bg-secondary/60 border border-border/80 hover:border-primary/20 text-left text-xs font-semibold flex items-center justify-between group transition-all"
              >
                <span className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${nodeHeaderColor[type]}`} />
                  {type}
                </span>
                <Plus className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-muted-foreground" />
              </button>
            ))}
          </div>
        </div>

        {/* Center Canvas - React Flow Canvas */}
        <div className="flex-1 h-full relative bg-[#09090b]">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            onNodeClick={(_, node) => setSelectedNodeId(node.id)}
            onPaneClick={() => setSelectedNodeId(null)}
            fitView
          >
            <Controls />
            <MiniMap
              style={{ background: "#18181b", border: "1px solid #27272a" }}
              nodeColor={(n) => nodeHeaderColor[n.type || ""] || "#a78bfa"}
            />
            <Background color="#27272a" gap={16} size={1} />
          </ReactFlow>
        </div>

        {/* Right Panel - Customizing nodes */}
        <div className="w-72 border-l border-border bg-card/25 p-4 overflow-y-auto shrink-0 flex flex-col justify-between">
          {selectedNode ? (
            <div className="space-y-5 animate-in fade-in duration-300">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <span className="font-bold text-xs uppercase tracking-wider text-muted-foreground">Properties</span>
                <button
                  onClick={deleteSelectedNode}
                  className="p-1 rounded hover:bg-red-500/10 text-red-400"
                  title="Remove block"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* General Customization */}
              <div className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-muted-foreground uppercase text-[10px]">Block Label</label>
                  <input
                    type="text"
                    value={selectedNode.data.label || ""}
                    onChange={(e) => updateNodeData("label", e.target.value)}
                    className="w-full px-3 py-2 bg-secondary/30 border border-border rounded-xl text-xs focus:outline-none"
                  />
                </div>

                {/* Conditional configuration panels */}
                {selectedNode.type === "Input" && (
                  <div className="space-y-1">
                    <label className="font-bold text-muted-foreground uppercase text-[10px]">Variables (Comma-separated)</label>
                    <input
                      type="text"
                      value={selectedNode.data.inputs ? selectedNode.data.inputs.join(", ") : ""}
                      onChange={(e) =>
                        updateNodeData(
                          "inputs",
                          e.target.value.split(",").map((s) => s.trim()).filter((s) => s.length > 0)
                        )
                      }
                      className="w-full px-3 py-2 bg-secondary/30 border border-border rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                )}

                {selectedNode.type === "Prompt" && (
                  <div className="space-y-1">
                    <label className="font-bold text-muted-foreground uppercase text-[10px]">Prompt Text Context</label>
                    <textarea
                      value={selectedNode.data.promptText || ""}
                      onChange={(e) => updateNodeData("promptText", e.target.value)}
                      rows={5}
                      className="w-full px-3 py-2 bg-secondary/30 border border-border rounded-xl text-xs focus:outline-none font-mono"
                      placeholder="Use {{variable}} syntax to chain inputs"
                    />
                  </div>
                )}

                {selectedNode.type === "Transform" && (
                  <div className="space-y-1">
                    <label className="font-bold text-muted-foreground uppercase text-[10px]">Transformation Strategy</label>
                    <input
                      type="text"
                      value={selectedNode.data.transformScript || ""}
                      onChange={(e) => updateNodeData("transformScript", e.target.value)}
                      className="w-full px-3 py-2 bg-secondary/30 border border-border rounded-xl text-xs focus:outline-none"
                      placeholder="e.g. Format as markdown codeblock"
                    />
                  </div>
                )}

                {selectedNode.type === "Condition" && (
                  <div className="space-y-1">
                    <label className="font-bold text-muted-foreground uppercase text-[10px]">Conditional check</label>
                    <input
                      type="text"
                      value={selectedNode.data.condition || ""}
                      onChange={(e) => updateNodeData("condition", e.target.value)}
                      className="w-full px-3 py-2 bg-secondary/30 border border-border rounded-xl text-xs focus:outline-none"
                      placeholder="e.g. wordCount > 500"
                    />
                  </div>
                )}

                {selectedNode.type === "Delay" && (
                  <div className="space-y-1">
                    <label className="font-bold text-muted-foreground uppercase text-[10px]">Delay seconds</label>
                    <input
                      type="number"
                      value={selectedNode.data.delaySeconds || 2}
                      onChange={(e) => updateNodeData("delaySeconds", parseInt(e.target.value))}
                      className="w-full px-3 py-2 bg-secondary/30 border border-border rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                )}

                {selectedNode.type === "Notes" && (
                  <div className="space-y-1">
                    <label className="font-bold text-muted-foreground uppercase text-[10px]">Note details</label>
                    <textarea
                      value={selectedNode.data.notes || ""}
                      onChange={(e) => updateNodeData("notes", e.target.value)}
                      rows={4}
                      className="w-full px-3 py-2 bg-secondary/30 border border-border rounded-xl text-xs focus:outline-none"
                      placeholder="Write notes here..."
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-muted-foreground/60 text-xs p-6 space-y-2 select-none">
              <Sliders className="w-8 h-8 opacity-40" />
              <p className="font-semibold">No node selected</p>
              <p className="text-[10px]">Select any workflow block on the canvas to configure variables and properties.</p>
            </div>
          )}
        </div>
      </div>

      {/* Simulator Modal */}
      {showSimulator && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card w-full max-w-xl rounded-2xl border border-border p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto glass-premium glow-purple">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-sm font-bold flex items-center gap-1.5">
                <Play className="w-4 h-4 text-cyan-400" />
                Workflow Run Simulator
              </h3>
              <button
                onClick={() => setShowSimulator(false)}
                className="text-xs text-muted-foreground hover:text-foreground font-semibold"
              >
                Close
              </button>
            </div>

            {simError && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 text-center font-medium">
                {simError}
              </div>
            )}

            {/* Inputs configuration section */}
            {!simulating && !simResult && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Configure Input Fields</p>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1">
                      <label className="font-bold text-muted-foreground uppercase text-[10px]">Topic</label>
                      <input
                        type="text"
                        value={inputs.topic}
                        onChange={(e) => setInputs((prev) => ({ ...prev, topic: e.target.value }))}
                        className="w-full px-3 py-2 bg-secondary/30 border border-border rounded-xl focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-muted-foreground uppercase text-[10px]">Tone</label>
                      <input
                        type="text"
                        value={inputs.tone}
                        onChange={(e) => setInputs((prev) => ({ ...prev, tone: e.target.value }))}
                        className="w-full px-3 py-2 bg-secondary/30 border border-border rounded-xl focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-border/60 pt-4 flex justify-between items-center text-xs">
                  <span className="text-muted-foreground">Execution Cost: <strong className="text-cyan-400">10 Credits</strong></span>
                  <button
                    onClick={runSimulation}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-black font-bold flex items-center gap-1.5 cursor-pointer shadow-lg shadow-purple-500/10"
                  >
                    <Play className="w-3.5 h-3.5 text-black fill-black/20" />
                    Launch Simulation
                  </button>
                </div>
              </div>
            )}

            {/* Simulating state */}
            {simulating && (
              <div className="py-12 flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
                <span className="text-xs text-muted-foreground animate-pulse font-medium">Running workflow nodes sequentially...</span>
              </div>
            )}

            {/* Simulation output logs & dossier */}
            {(simLog || simResult) && (
              <div className="space-y-4 animate-in fade-in duration-300">
                {simLog && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Execution Logs</span>
                    <pre className="p-3 bg-black/60 rounded-xl border border-border/80 text-[10px] font-mono text-emerald-400/90 leading-normal max-h-32 overflow-y-auto">
                      {simLog}
                    </pre>
                  </div>
                )}

                {simResult && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block font-semibold">Generated Dossier</span>
                    <div className="p-4 bg-secondary/20 rounded-xl border border-border/60 text-xs leading-relaxed max-h-56 overflow-y-auto">
                      {/* Simulating Markdown rendering */}
                      <pre className="font-sans whitespace-pre-wrap">{simResult}</pre>
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => {
                      setSimLog("");
                      setSimResult("");
                    }}
                    className="px-4 py-2 border border-border rounded-xl text-xs font-semibold text-muted-foreground hover:bg-secondary/40"
                  >
                    Reset Simulator
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
