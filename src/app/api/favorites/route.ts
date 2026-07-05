import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Since our database Favorite relation exists, let's query all favorites for this user
    const favorites = await db.favorite.findMany({
      where: { userId: sessionUser.id },
      include: {
        prompt: {
          include: {
            author: { select: { username: true } },
          },
        },
        loop: {
          include: {
            author: { select: { username: true } },
          },
        },
      },
    });

    const items = favorites.map((fav) => {
      if (fav.prompt) {
        return {
          id: fav.prompt.id,
          title: fav.prompt.title,
          description: fav.prompt.description,
          category: fav.prompt.category,
          author: fav.prompt.author.username,
          itemType: "prompt",
        };
      } else {
        return {
          id: fav.loop!.id,
          title: fav.loop!.title,
          description: fav.loop!.description,
          category: "Workflow",
          author: fav.loop!.author.username,
          itemType: "loop",
        };
      }
    });

    return NextResponse.json(items);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to load favorites" }, { status: 500 });
  }
}
