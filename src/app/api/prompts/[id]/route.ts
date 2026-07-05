import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const sessionUser = await getSessionUser();

    const prompt = await db.prompt.findUnique({
      where: { id },
      include: {
        author: {
          select: { id: true, username: true, avatarUrl: true },
        },
        versions: {
          orderBy: { version: "desc" },
        },
        likes: true,
        ratings: true,
      },
    });

    if (!prompt) {
      return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
    }

    // Check visibility
    if (prompt.visibility === "PRIVATE" && (!sessionUser || prompt.authorId !== sessionUser.id)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const favorited = sessionUser
      ? await db.favorite.findUnique({
          where: {
            userId_promptId_loopId: {
              userId: sessionUser.id,
              promptId: id,
              loopId: "null_favorite", // Since @unique is compound [userId, promptId, loopId], use placeholders or make fields null-safe. In SQLite, unique indexes treat nulls differently, so our schema uses unique index. Let's inspect the favorite model.
            },
          },
        })
      : null;

    // Wait! Let's check how Favorite unique is declared in schema:
    // @@unique([userId, promptId, loopId])
    // If promptId or loopId can be null, the unique constraint handles it. In prisma query, if we query:
    // where: { userId_promptId_loopId: { userId, promptId, loopId: null } } it works! Let's make sure it handles null correctly. In Prisma, we query by passing null or undefined.
    // Actually, it's safer to run a standard findFirst:
    const isFavorite = sessionUser
      ? await db.favorite.findFirst({
          where: { userId: sessionUser.id, promptId: id },
        })
      : false;

    return NextResponse.json({
      ...prompt,
      isFavorite: !!isFavorite,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to query prompt" }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const prompt = await db.prompt.findUnique({
      where: { id },
    });

    if (!prompt) {
      return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
    }

    if (prompt.authorId !== sessionUser.id && sessionUser.role !== "ADMIN") {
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
      changeLog,
    } = body;

    // Check if prompt text or variables changed to create a new version
    const textChanged = promptText !== undefined && promptText !== prompt.promptText;
    let newVersion = null;

    if (textChanged) {
      // Find latest version number
      const latestVersion = await db.promptVersion.findFirst({
        where: { promptId: id },
        orderBy: { version: "desc" },
      });

      const nextVersionNum = (latestVersion?.version || 1) + 1;

      newVersion = {
        version: nextVersionNum,
        promptText: promptText,
        variables: JSON.stringify(variables || JSON.parse(prompt.variables)),
        changeLog: changeLog || `Updated to version ${nextVersionNum}`,
      };
    }

    const updatedPrompt = await db.prompt.update({
      where: { id },
      data: {
        title: title !== undefined ? title : prompt.title,
        description: description !== undefined ? description : prompt.description,
        category: category !== undefined ? category : prompt.category,
        promptText: promptText !== undefined ? promptText : prompt.promptText,
        variables: variables !== undefined ? JSON.stringify(variables) : prompt.variables,
        tags: tags !== undefined ? JSON.stringify(tags) : prompt.tags,
        visibility: visibility !== undefined ? visibility : prompt.visibility,
        difficulty: difficulty !== undefined ? difficulty : prompt.difficulty,
        language: language !== undefined ? language : prompt.language,
        expectedOutput: expectedOutput !== undefined ? expectedOutput : prompt.expectedOutput,
        versions: newVersion ? { create: newVersion } : undefined,
      },
    });

    return NextResponse.json(updatedPrompt);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to update prompt" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const prompt = await db.prompt.findUnique({
      where: { id },
    });

    if (!prompt) {
      return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
    }

    if (prompt.authorId !== sessionUser.id && sessionUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await db.prompt.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Prompt deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to delete prompt" }, { status: 500 });
  }
}
