import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import crypto from "crypto";

export async function GET() {
  try {
    // Check if database already has users/prompts
    const userCount = await db.user.count();
    if (userCount > 0) {
      return NextResponse.json({ message: "Database already seeded", userCount });
    }

    // 1. Create creators
    const passwordHash = crypto.createHash("sha256").update("password123").digest("hex");

    const creator1 = await db.user.create({
      data: {
        username: "PromptMaster",
        email: "master@loopprompt.ai",
        passwordHash,
        avatarUrl: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&h=120&q=80",
        bio: "AI Architect specializing in prompt optimization, chaining, and generative agent design. Formulating future agent flows.",
        socialLinks: JSON.stringify({ twitter: "prompt_master", github: "promptmaster" }),
        role: "ADMIN",
        currentCredits: 500,
        lifetimeCredits: 1000,
        emailVerified: true,
        settings: { create: { theme: "dark" } },
        subscriptions: { create: { plan: "PRO", status: "ACTIVE" } },
      },
    });

    const creator2 = await db.user.create({
      data: {
        username: "WorkflowWizard",
        email: "wizard@loopprompt.ai",
        passwordHash,
        avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&h=120&q=80",
        bio: "UX Designer turned Prompt Engineer. I build workflows to automate copywriting and marketing funnels.",
        socialLinks: JSON.stringify({ twitter: "ux_wizard" }),
        currentCredits: 250,
        lifetimeCredits: 500,
        emailVerified: true,
        settings: { create: { theme: "dark" } },
        subscriptions: { create: { plan: "PRO", status: "ACTIVE" } },
      },
    });

    const creator3 = await db.user.create({
      data: {
        username: "CodeAutomator",
        email: "dev@loopprompt.ai",
        passwordHash,
        avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80",
        bio: "Pragmatic developer scripting prompt chains for full stack codebases. React/Node automation architect.",
        socialLinks: JSON.stringify({ github: "code-auto" }),
        currentCredits: 750,
        lifetimeCredits: 1500,
        emailVerified: true,
        settings: { create: { theme: "dark" } },
        subscriptions: { create: { plan: "BUSINESS", status: "ACTIVE" } },
      },
    });

    // 2. Create default categories & prompts
    const prompt1 = await db.prompt.create({
      data: {
        title: "SEO Article & Outline generator",
        description: "Generate SEO-optimized articles with hook headers, sections, keyword insertions, and summary sections.",
        category: "Marketing",
        promptText: "You are a professional SEO copywriter. Write a 1500-word article about {{topic}} targeting these keywords: {{keywords}}. Ensure a {{tone}} tone.",
        variables: JSON.stringify(["topic", "keywords", "tone"]),
        tags: JSON.stringify(["seo", "copywriting", "blog"]),
        visibility: "PUBLIC",
        difficulty: "INTERMEDIATE",
        language: "ENGLISH",
        expectedOutput: "Markdown article with headings and meta description",
        costEstimate: 0.0015,
        authorId: creator2.id,
      },
    });

    await db.promptVersion.create({
      data: {
        promptId: prompt1.id,
        version: 1,
        promptText: "You are an SEO writer. Write an article about {{topic}} using {{keywords}}.",
        variables: JSON.stringify(["topic", "keywords"]),
        changeLog: "Initial draft version",
      },
    });

    await db.promptVersion.create({
      data: {
        promptId: prompt1.id,
        version: 2,
        promptText: "You are a professional SEO copywriter. Write a 1500-word article about {{topic}} targeting these keywords: {{keywords}}. Ensure a {{tone}} tone.",
        variables: JSON.stringify(["topic", "keywords", "tone"]),
        changeLog: "Added custom tone variable and strict 1500 word limit requirements.",
      },
    });

    const prompt2 = await db.prompt.create({
      data: {
        title: "TypeScript React Refactor Tool",
        description: "Injects strict typing, splits monolith components, and exports clean React components.",
        category: "Development",
        promptText: "Refactor the following React component to use strict TypeScript types, break down sub-components, and write test setups.\n\nComponent:\n\`\`\`tsx\n{{componentCode}}\n\`\`\`",
        variables: JSON.stringify(["componentCode"]),
        tags: JSON.stringify(["typescript", "react", "clean-code"]),
        visibility: "PUBLIC",
        difficulty: "ADVANCED",
        language: "ENGLISH",
        expectedOutput: "Refactored modular code and Jest test cases",
        costEstimate: 0.0035,
        authorId: creator3.id,
      },
    });

    const prompt3 = await db.prompt.create({
      data: {
        title: "Cold Outreach Email Crafter",
        description: "High conversion cold outbound emails built using psychological hooks and clean formatting.",
        category: "Sales",
        promptText: "Draft a personalized sales outreach email to {{prospectName}}, CEO of {{companyName}}. Pitch our product: {{valueProp}}. Tone: professional, concise.",
        variables: JSON.stringify(["prospectName", "companyName", "valueProp"]),
        tags: JSON.stringify(["email", "sales", "outbound"]),
        visibility: "PUBLIC",
        difficulty: "BEGINNER",
        language: "ENGLISH",
        expectedOutput: "Outbound sales email copy",
        costEstimate: 0.0008,
        authorId: creator1.id,
      },
    });

    // 3. Create Loops
    const loop1 = await db.loop.create({
      data: {
        title: "Product Launch Copywriter Loop",
        description: "Takes product characteristics, generates an optimized marketing landing copy, creates a cold outbound email, and outputs product documentation.",
        visibility: "PUBLIC",
        authorId: creator1.id,
      },
    });

    // Loop nodes
    const nodes = [
      {
        nodeId: "start-node",
        type: "Start",
        positionX: 50,
        positionY: 200,
        data: JSON.stringify({ label: "Start Launch Flow" }),
      },
      {
        nodeId: "input-node",
        type: "Input",
        positionX: 200,
        positionY: 200,
        data: JSON.stringify({ label: "Launch Parameters", inputs: ["productName", "audience", "keywords"] }),
      },
      {
        nodeId: "prompt-node-1",
        type: "Prompt",
        positionX: 400,
        positionY: 100,
        data: JSON.stringify({
          label: "Generate Landing Copy",
          promptText: "Write landing page copy for {{productName}} targeting {{audience}}. Focus on: {{keywords}}.",
        }),
      },
      {
        nodeId: "prompt-node-2",
        type: "Prompt",
        positionX: 400,
        positionY: 300,
        data: JSON.stringify({
          label: "Outreach Copy",
          promptText: "Draft sales outreach mail pitching {{productName}} benefits for target segment.",
        }),
      },
      {
        nodeId: "transform-node",
        type: "Transform",
        positionX: 650,
        positionY: 200,
        data: JSON.stringify({ label: "Combine & Clean", transformScript: "Compile into a clean dashboard release package." }),
      },
      {
        nodeId: "output-node",
        type: "Output",
        positionX: 850,
        positionY: 200,
        data: JSON.stringify({ label: "View Release Dossier" }),
      },
      {
        nodeId: "end-node",
        type: "End",
        positionX: 1050,
        positionY: 200,
        data: JSON.stringify({ label: "Finish Flow" }),
      },
    ];

    for (const node of nodes) {
      await db.loopNode.create({
        data: {
          loopId: loop1.id,
          ...node,
        },
      });
    }

    // Loop connections
    const connections = [
      { sourceNodeId: "start-node", targetNodeId: "input-node" },
      { sourceNodeId: "input-node", targetNodeId: "prompt-node-1" },
      { sourceNodeId: "input-node", targetNodeId: "prompt-node-2" },
      { sourceNodeId: "prompt-node-1", targetNodeId: "transform-node" },
      { sourceNodeId: "prompt-node-2", targetNodeId: "transform-node" },
      { sourceNodeId: "transform-node", targetNodeId: "output-node" },
      { sourceNodeId: "output-node", targetNodeId: "end-node" },
    ];

    for (const conn of connections) {
      await db.loopConnection.create({
        data: {
          loopId: loop1.id,
          ...conn,
        },
      });
    }

    // 4. Create ratings, comments, likes, notifications
    await db.like.create({ data: { userId: creator2.id, promptId: prompt1.id } });
    await db.like.create({ data: { userId: creator3.id, promptId: prompt1.id } });
    await db.like.create({ data: { userId: creator1.id, promptId: prompt2.id } });
    await db.like.create({ data: { userId: creator2.id, loopId: loop1.id } });

    await db.rating.create({ data: { userId: creator2.id, promptId: prompt1.id, value: 5 } });
    await db.rating.create({ data: { userId: creator3.id, promptId: prompt1.id, value: 4 } });
    await db.rating.create({ data: { userId: creator1.id, promptId: prompt2.id, value: 5 } });

    await db.comment.create({
      data: {
        userId: creator3.id,
        promptId: prompt1.id,
        content: "Outstanding structure! I generated standard blog posts in a fraction of the normal timeframe.",
      },
    });

    await db.comment.create({
      data: {
        userId: creator2.id,
        loopId: loop1.id,
        content: "The multi-branch generation makes this loop so much more powerful than simple copy generators.",
      },
    });

    // Add activity logs
    await db.activityLog.create({ data: { userId: creator1.id, action: "CREATE_PROMPT", details: "Created TypeScript React Refactor Tool" } });
    await db.activityLog.create({ data: { userId: creator2.id, action: "CREATE_LOOP", details: "Published Product Launch Copywriter Loop" } });

    // Add credit transactions
    await db.creditTransaction.create({ data: { userId: creator1.id, amount: 200, action: "PURCHASE" } });
    await db.creditTransaction.create({ data: { userId: creator2.id, amount: -10, action: "RUN_WORKFLOW" } });

    return NextResponse.json({
      success: true,
      message: "Database seeded successfully with premium prompts, loops, and mock creators.",
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to seed database" }, { status: 500 });
  }
}
