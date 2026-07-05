import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const visibility = searchParams.get("visibility") || "PUBLIC";
    const personal = searchParams.get("personal") === "true";

    const sessionUser = await getSessionUser();

    // Build query conditions
    const where: any = {};

    if (personal) {
      if (!sessionUser) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      where.authorId = sessionUser.id;
    } else {
      where.visibility = "PUBLIC";
    }

    if (category && category !== "All") {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { promptText: { contains: search } },
      ];
    }

    const prompts = await db.prompt.findMany({
      where,
      include: {
        author: {
          select: { username: true, avatarUrl: true },
        },
        likes: true,
        ratings: true,
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json(prompts);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to fetch prompts" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      title,
      description,
      category,
      promptText,
      variables,
      tags,
      visibility,
      difficulty,
      language,
      expectedOutput,
    } = body;

    if (!title || !promptText || !category) {
      return NextResponse.json({ error: "Title, prompt text, and category are required" }, { status: 400 });
    }

    const prompt = await db.prompt.create({
      data: {
        title,
        description: description || "",
        category,
        promptText,
        variables: JSON.stringify(variables || []),
        tags: JSON.stringify(tags || []),
        visibility: visibility || "PUBLIC",
        difficulty: difficulty || "BEGINNER",
        language: language || "ENGLISH",
        expectedOutput: expectedOutput || "",
        authorId: sessionUser.id,
        versions: {
          create: {
            version: 1,
            promptText,
            variables: JSON.stringify(variables || []),
            changeLog: "Initial Version",
          },
        },
      },
    });

    await db.activityLog.create({
      data: {
        userId: sessionUser.id,
        action: "CREATE_PROMPT",
        details: `Created prompt: ${title}`,
      },
    });

    return NextResponse.json(prompt);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server Error" }, { status: 500 });
  }
}
