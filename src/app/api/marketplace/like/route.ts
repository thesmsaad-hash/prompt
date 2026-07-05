import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { promptId, loopId } = await req.json();

    if (!promptId && !loopId) {
      return NextResponse.json({ error: "Missing prompt ID or loop ID" }, { status: 400 });
    }

    // Check if like already exists
    const existingLike = await db.like.findFirst({
      where: {
        userId: sessionUser.id,
        promptId: promptId || null,
        loopId: loopId || null,
      },
    });

    if (existingLike) {
      // Unlike
      await db.like.delete({
        where: { id: existingLike.id },
      });
      return NextResponse.json({ liked: false });
    }

    // Like
    const like = await db.like.create({
      data: {
        userId: sessionUser.id,
        promptId: promptId || undefined,
        loopId: loopId || undefined,
      },
    });

    // Notify author
    if (promptId) {
      const prompt = await db.prompt.findUnique({ where: { id: promptId } });
      if (prompt && prompt.authorId !== sessionUser.id) {
        await db.notification.create({
          data: {
            userId: prompt.authorId,
            type: "LIKE",
            title: "Prompt Liked!",
            message: `${sessionUser.username} liked your prompt: "${prompt.title}"`,
          },
        });
      }
    } else if (loopId) {
      const loop = await db.loop.findUnique({ where: { id: loopId } });
      if (loop && loop.authorId !== sessionUser.id) {
        await db.notification.create({
          data: {
            userId: loop.authorId,
            type: "LIKE",
            title: "Workflow Loop Liked!",
            message: `${sessionUser.username} liked your loop: "${loop.title}"`,
          },
        });
      }
    }

    return NextResponse.json({ liked: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server Error" }, { status: 500 });
  }
}
