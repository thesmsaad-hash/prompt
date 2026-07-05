export interface AiResponse<T> {
  success: boolean;
  data: T;
  costEstimate: number;
}

export interface PromptImprovement {
  originalPrompt: string;
  improvedPrompt: string;
  score: number;
  suggestions: string[];
  metrics: {
    clarity: number;
    specificity: number;
    context: number;
    structure: number;
    creativity: number;
    efficiency: number;
    readability: number;
  };
}

export interface PromptComparison {
  promptA: string;
  promptB: string;
  comparisonDetails: string;
  scoreA: number;
  scoreB: number;
}

export interface IAiProvider {
  improvePrompt(prompt: string): Promise<AiResponse<PromptImprovement>>;
  scorePrompt(prompt: string): Promise<AiResponse<PromptImprovement["metrics"]>>;
  generateLoop(topic: string): Promise<AiResponse<{ nodes: any[]; connections: any[] }>>;
  runWorkflow(nodes: any[], connections: any[], inputs: Record<string, string>): Promise<AiResponse<Record<string, string>>>;
  comparePrompts(promptA: string, promptB: string): Promise<AiResponse<PromptComparison>>;
}

export class MockAiProvider implements IAiProvider {
  async improvePrompt(prompt: string): Promise<AiResponse<PromptImprovement>> {
    // Artificial delay to simulate AI processing
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const lowercasePrompt = prompt.toLowerCase();
    let genre = "General Task Optimization";
    let improved = "";
    let suggestions: string[] = [];

    if (lowercasePrompt.includes("write") || lowercasePrompt.includes("story") || lowercasePrompt.includes("essay")) {
      genre = "Creative Writing & Content Generation";
      improved = `Act as an expert copywriter and editor. Your task is to write a high-converting, deeply engaging article/story based on the following input parameters:
---
[INPUT PARAMETERS]
Topic: ${prompt}
Tone: Professional yet conversational, using narrative hooks and active voice.
Structure: Standard narrative arc, intro with an engaging hook, 3 key takeaways with bullet points, and a call-to-action.
---
[INSTRUCTIONS]
1. Hook the reader in the first sentence.
2. Maintain a readability score targeting Grade 8.
3. Structure paragraphs to be no longer than 3 sentences.`;
      suggestions = [
        "Specified a professional copywriting role to anchor the AI's tone.",
        "Created an explicit structured format using Markdown dividers.",
        "Added constraints on readability score and paragraph length for better quality."
      ];
    } else if (lowercasePrompt.includes("code") || lowercasePrompt.includes("program") || lowercasePrompt.includes("function") || lowercasePrompt.includes("bug")) {
      genre = "Software Development & Debugging";
      improved = `You are a Senior Principal Software Engineer and Architect specializing in clean code and system design.
Analyze and perform the coding task described below, adhering to SOLID principles and industry standards.

[TASK DESCRIPTION]
${prompt}

[REQUIREMENTS]
1. Write clean, documentable, and modular code with TypeScript typings.
2. Provide concise JSDoc/inline comments explaining non-trivial logic.
3. Include brief unit tests using Jest/Vitest conventions.
4. Highlight potential edge cases and performance optimization strategies (e.g. time complexity).`;
      suggestions = [
        "Defined a persona of Senior Principal Software Engineer.",
        "Requested production-ready requirements like clean code, TypeScript typings, and unit tests.",
        "Asked for edge case and time/space complexity analysis."
      ];
    } else {
      improved = `You are an elite productivity strategist and subject matter expert. 
Your goal is to execute the following task with maximum clarity, accuracy, and detail.

[CONTEXT]
We need to optimize the output for professional execution.

[TASK]
${prompt}

[OUTPUT FORMAT]
1. Executive Summary (1-2 sentences)
2. Detailed breakdown of action items
3. Implementation challenges & how to mitigate them
4. Final recommendation or metric of success`;
      suggestions = [
        "Defined a clear output format (Executive Summary, Action Items, Challenges, Mitigation).",
        "Assigned a general subject matter expert persona.",
        "Included a section to list implementation challenges and mitigation strategies."
      ];
    }

    const metrics = {
      clarity: Math.floor(Math.random() * 15) + 82, // 82 to 96
      specificity: Math.floor(Math.random() * 12) + 85, // 85 to 96
      context: Math.floor(Math.random() * 15) + 80,
      structure: Math.floor(Math.random() * 10) + 90, // 90 to 99
      creativity: Math.floor(Math.random() * 20) + 75,
      efficiency: Math.floor(Math.random() * 15) + 83,
      readability: Math.floor(Math.random() * 10) + 88,
    };

    const overall = Math.round(
      (metrics.clarity +
        metrics.specificity +
        metrics.context +
        metrics.structure +
        metrics.creativity +
        metrics.efficiency +
        metrics.readability) /
        7
    );

    return {
      success: true,
      data: {
        originalPrompt: prompt,
        improvedPrompt: improved,
        score: overall,
        suggestions,
        metrics,
      },
      costEstimate: 0.0004, // Mock API cost
    };
  }

  async scorePrompt(prompt: string): Promise<AiResponse<PromptImprovement["metrics"]>> {
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Simple heuristic-based scoring
    const length = prompt.length;
    const hasStructure = prompt.includes("\n") || prompt.includes("[") || prompt.includes(":");
    const hasRole = /you are|act as|role/i.test(prompt);
    const hasFormat = /format|markdown|list|output/i.test(prompt);

    const clarity = Math.min(100, Math.max(45, 50 + (length > 20 ? 20 : 0) + (hasStructure ? 15 : 0) + (hasRole ? 15 : 0)));
    const specificity = Math.min(100, Math.max(40, 45 + (length > 40 ? 25 : 5) + (hasFormat ? 15 : 0) + (prompt.includes("example") ? 15 : 0)));
    const context = Math.min(100, Math.max(35, 40 + (length > 60 ? 30 : 10) + (prompt.includes("background") || prompt.includes("context") ? 20 : 0)));
    const structure = hasStructure ? 88 : 50;
    const creativity = Math.min(100, Math.max(50, 60 + (length % 30)));
    const efficiency = Math.min(100, Math.max(45, 55 + (hasRole ? 15 : 0) + (hasFormat ? 15 : 0)));
    const readability = Math.min(100, Math.max(60, 85 - (length > 300 ? 15 : 0)));

    return {
      success: true,
      data: {
        clarity,
        specificity,
        context,
        structure,
        creativity,
        efficiency,
        readability,
      },
      costEstimate: 0.0001,
    };
  }

  async generateLoop(topic: string): Promise<AiResponse<{ nodes: any[]; connections: any[] }>> {
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const nodes = [
      {
        id: "start-node",
        type: "Start",
        position: { x: 100, y: 150 },
        data: { label: "Trigger: " + topic },
      },
      {
        id: "input-node",
        type: "Input",
        position: { x: 280, y: 150 },
        data: { label: "Variables", inputs: ["topic", "audience", "keywords"] },
      },
      {
        id: "prompt-node-1",
        type: "Prompt",
        position: { x: 460, y: 100 },
        data: {
          label: "Generate Structure",
          promptText: "Create a detailed outline on '{{topic}}' for a '{{audience}}' audience.",
        },
      },
      {
        id: "transform-node",
        type: "Transform",
        position: { x: 640, y: 150 },
        data: {
          label: "Format & Clean",
          transformScript: "Format the content in clean markdown format.",
        },
      },
      {
        id: "output-node",
        type: "Output",
        position: { x: 820, y: 150 },
        data: { label: "Render Results" },
      },
      {
        id: "end-node",
        type: "End",
        position: { x: 1000, y: 150 },
        data: { label: "Workflow Finished" },
      },
    ];

    const connections = [
      { id: "c1", source: "start-node", target: "input-node" },
      { id: "c2", source: "input-node", target: "prompt-node-1" },
      { id: "c3", source: "prompt-node-1", target: "transform-node" },
      { id: "c4", source: "transform-node", target: "output-node" },
      { id: "c5", source: "output-node", target: "end-node" },
    ];

    return {
      success: true,
      data: { nodes, connections },
      costEstimate: 0.002,
    };
  }

  async runWorkflow(
    nodes: any[],
    connections: any[],
    inputs: Record<string, string>
  ): Promise<AiResponse<Record<string, string>>> {
    await new Promise((resolve) => setTimeout(resolve, 2500));

    const executionLog: string[] = [];
    let output = "";

    executionLog.push("[START] Initiating workflow execution.");
    
    // Find input node
    const inputNode = nodes.find((n) => n.type === "Input");
    const inputValues = inputs || {};
    executionLog.push(`[INPUT] Captured inputs: ${JSON.stringify(inputValues)}`);

    // Find prompt nodes
    const promptNodes = nodes.filter((n) => n.type === "Prompt");
    promptNodes.forEach((node, index) => {
      let text = node.data?.promptText || "";
      // Replace variables
      Object.entries(inputValues).forEach(([key, val]) => {
        text = text.replace(new RegExp(`{{${key}}}`, "g"), val);
      });
      executionLog.push(`[PROMPT] Executing prompt node "${node.data?.label || `Prompt ${index + 1}`}"`);
      output += `\n### Output of "${node.data?.label || `Prompt ${index + 1}`}"\nGenerated content about ${inputValues.topic || "the topic"} using prompt templates...\n`;
    });

    // Find transform nodes
    const transformNode = nodes.find((n) => n.type === "Transform");
    if (transformNode) {
      executionLog.push(`[TRANSFORM] Running transform script: "${transformNode.data?.transformScript || "Format as Markdown"}"`);
      output += `\n[Transformed output: Succesfully sanitized and reformatted to Github-Flavored Markdown]\n`;
    }

    executionLog.push("[END] Workflow executed successfully.");

    return {
      success: true,
      data: {
        log: executionLog.join("\n"),
        result: `## Workflow Execution Results\n\n${output}\n\n**Total blocks processed**: ${nodes.length}\n**Credits consumed**: 10 Credits`,
      },
      costEstimate: 0.005,
    };
  }

  async comparePrompts(promptA: string, promptB: string): Promise<AiResponse<PromptComparison>> {
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const scoreA = (await this.scorePrompt(promptA)).data.clarity;
    const scoreB = (await this.scorePrompt(promptB)).data.clarity;

    const details = `### Analysis Comparison

1. **Role & Persona Context**:
   * **Prompt A**: Lacks an explicit role, leaving the AI model to infer the perspective.
   * **Prompt B**: Assigns a direct persona which reduces vagueness and aligns output structure.

2. **Formatting & Structure**:
   * **Prompt A**: Simple sentence which leads to blocky paragraph responses.
   * **Prompt B**: Imposes markdown headers, structured lists, and constraints which improve scanning quality.

3. **Specificity**:
   * **Prompt A**: Very open-ended, risking generic advice.
   * **Prompt B**: Restricts the model to target specifications and lists rules for code or text quality.`;

    return {
      success: true,
      data: {
        promptA,
        promptB,
        comparisonDetails: details,
        scoreA,
        scoreB,
      },
      costEstimate: 0.0006,
    };
  }
}

export const aiProvider = new MockAiProvider();
