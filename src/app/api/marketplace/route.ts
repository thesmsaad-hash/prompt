import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const type = searchParams.get("type") || "all"; // all, prompt, loop
    const filter = searchParams.get("filter") || "popular"; // popular, newest, rated

    // 1. Fetch public prompts
    let prompts: any[] = [];
    if (type === "all" || type === "prompt") {
      prompts = await db.prompt.findMany({
        where: {
          visibility: "PUBLIC",
          OR: [
            { title: { contains: search } },
            { description: { contains: search } },
            { category: { contains: search } },
          ],
        },
        include: {
          author: { select: { username: true, avatarUrl: true } },
          likes: true,
          ratings: true,
        },
      });
    }

    // 2. Fetch public loops
    let loops: any[] = [];
    if (type === "all" || type === "loop") {
      loops = await db.loop.findMany({
        where: {
          visibility: "PUBLIC",
          OR: [
            { title: { contains: search } },
            { description: { contains: search } },
          ],
        },
        include: {
          author: { select: { username: true, avatarUrl: true } },
          likes: true,
          ratings: true,
        },
      });
    }

    // 3. Map prompts with statistics
    const promptCards = prompts.map((p) => {
      const avgRating = p.ratings.length > 0
        ? p.ratings.reduce((acc: number, curr: any) => acc + curr.value, 0) / p.ratings.length
        : 4.5;
      return {
        id: p.id,
        itemType: "prompt",
        title: p.title,
        description: p.description,
        category: p.category,
        author: p.author.username,
        avatar: p.author.avatarUrl,
        likesCount: p.likes.length,
        rating: avgRating,
        createdAt: p.createdAt,
      };
    });

    // 4. Map loops with statistics
    const loopCards = loops.map((l) => {
      const avgRating = l.ratings.length > 0
        ? l.ratings.reduce((acc: number, curr: any) => acc + curr.value, 0) / l.ratings.length
        : 4.8;
      return {
        id: l.id,
        itemType: "loop",
        title: l.title,
        description: l.description,
        category: "Workflow",
        author: l.author.username,
        avatar: l.author.avatarUrl,
        likesCount: l.likes.length,
        rating: avgRating,
        createdAt: l.createdAt,
      };
    });

    // Combine
    let items = [...promptCards, ...loopCards];

    // Sorting logic
    if (filter === "newest") {
      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (filter === "rated") {
      items.sort((a, b) => b.rating - a.rating);
    } else {
      // Default: popular (by likes count)
      items.sort((a, b) => b.likesCount - a.likesCount);
    }

    return NextResponse.json(items);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to query marketplace" }, { status: 500 });
  }
}
