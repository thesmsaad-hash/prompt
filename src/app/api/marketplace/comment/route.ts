import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const promptId = searchParams.get("promptId");
    const loopId = searchParams.get("loopId");

    const comments = await db.comment.findMany({
      where: {
        promptId: promptId || undefined,
        loopId: loopId || undefined,
      },
      include: {
        user: { select: { username: true, avatarUrl: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(comments);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to query comments" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { promptId, loopId, content } = await req.json();

    if (!content || !content.trim()) {
      return NextResponse.json({ error: "Comment content is required" }, { status: 400 });
    }

    const comment = await db.comment.create({
      data: {
        userId: sessionUser.id,
        promptId: promptId || undefined,
        loopId: loopId || undefined,
        content,
      },
      include: {
        user: { select: { username: true, avatarUrl: true } },
      },
    });

    // Notify original author
    if (promptId) {
      const prompt = await db.prompt.findUnique({ where: { id: promptId } });
      if (prompt && prompt.authorId !== sessionUser.id) {
        await db.notification.create({
          data: {
            userId: prompt.authorId,
            type: "COMMENT",
            title: "New Comment",
            message: `${sessionUser.username} commented on your prompt: "${prompt.title}"`,
          },
        });
      }
    } else if (loopId) {
      const loop = await db.loop.findUnique({ where: { id: loopId } });
      if (loop && loop.authorId !== sessionUser.id) {
        await db.notification.create({
          data: {
            userId: loop.authorId,
            type: "COMMENT",
            title: "New Comment",
            message: `${sessionUser.username} commented on your loop: "${loop.title}"`,
          },
        });
      }
    }

    return NextResponse.json(comment);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server Error" }, { status: 500 });
  }
}
