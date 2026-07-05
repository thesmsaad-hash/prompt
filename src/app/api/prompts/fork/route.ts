import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { promptId } = await req.json();
    if (!promptId) {
      return NextResponse.json({ error: "Prompt ID is required to fork" }, { status: 400 });
    }

    const sourcePrompt = await db.prompt.findUnique({
      where: { id: promptId },
    });

    if (!sourcePrompt) {
      return NextResponse.json({ error: "Source prompt not found" }, { status: 404 });
    }

    if (sourcePrompt.authorId === sessionUser.id) {
      return NextResponse.json({ error: "You cannot fork your own prompt" }, { status: 400 });
    }

    // Fork prompt
    const forkedPrompt = await db.prompt.create({
      data: {
        title: `${sourcePrompt.title} (Fork)`,
        description: sourcePrompt.description,
        category: sourcePrompt.category,
        promptText: sourcePrompt.promptText,
        variables: sourcePrompt.variables,
        tags: sourcePrompt.tags,
        visibility: "PRIVATE", // Forked prompts are private by default
        difficulty: sourcePrompt.difficulty,
        language: sourcePrompt.language,
        expectedOutput: sourcePrompt.expectedOutput,
        authorId: sessionUser.id,
        versions: {
          create: {
            version: 1,
            promptText: sourcePrompt.promptText,
            variables: sourcePrompt.variables,
            changeLog: `Forked from ${sourcePrompt.title}`,
          },
        },
      },
    });

    // Notify the original author
    await db.notification.create({
      data: {
        userId: sourcePrompt.authorId,
        type: "FORK",
        title: "Prompt Forked!",
        message: `${sessionUser.username} forked your prompt: "${sourcePrompt.title}"`,
      },
    });

    // Log activity
    await db.activityLog.create({
      data: {
        userId: sessionUser.id,
        action: "FORK_PROMPT",
        details: `Forked prompt "${sourcePrompt.title}" (ID: ${sourcePrompt.id})`,
      },
    });

    return NextResponse.json(forkedPrompt);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server Error" }, { status: 500 });
  }
}
