import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 1. Get user credit context
    const userCredits = {
      current: sessionUser.currentCredits,
      lifetime: sessionUser.lifetimeCredits,
      used: sessionUser.creditsUsed,
      purchased: sessionUser.creditsPurchased,
    };

    // 2. Query user's recently created prompts
    const recentPrompts = await db.prompt.findMany({
      where: { authorId: sessionUser.id },
      orderBy: { updatedAt: "desc" },
      take: 4,
    });

    // 3. Query user's recently created loops
    const recentLoops = await db.loop.findMany({
      where: { authorId: sessionUser.id },
      orderBy: { updatedAt: "desc" },
      take: 4,
    });

    // 4. Query popular community loops (with like & rating aggregation)
    const communityLoops = await db.loop.findMany({
      where: { visibility: "PUBLIC" },
      include: {
        author: {
          select: { username: true, avatarUrl: true },
        },
        likes: true,
        ratings: true,
      },
      take: 3,
    });

    const popularLoops = communityLoops.map((loop) => ({
      id: loop.id,
      title: loop.title,
      description: loop.description,
      author: loop.author.username,
      avatar: loop.author.avatarUrl,
      likesCount: loop.likes.length,
      rating: loop.ratings.length > 0 
        ? loop.ratings.reduce((acc, curr) => acc + curr.value, 0) / loop.ratings.length 
        : 5,
    }));

    // 5. Query trending prompts
    const communityPrompts = await db.prompt.findMany({
      where: { visibility: "PUBLIC" },
      include: {
        author: {
          select: { username: true, avatarUrl: true },
        },
        likes: true,
        ratings: true,
      },
      take: 3,
    });

    const trendingPrompts = communityPrompts.map((prompt) => ({
      id: prompt.id,
      title: prompt.title,
      description: prompt.description,
      category: prompt.category,
      author: prompt.author.username,
      avatar: prompt.author.avatarUrl,
      likesCount: prompt.likes.length,
      rating: prompt.ratings.length > 0 
        ? prompt.ratings.reduce((acc, curr) => acc + curr.value, 0) / prompt.ratings.length 
        : 4.8,
    }));

    // 6. Usage statistics (7 days mock data for rendering Recharts)
    const usageStats = [
      { day: "Mon", promptsImproved: 4, loopsRun: 2, creditsUsed: 28 },
      { day: "Tue", promptsImproved: 8, loopsRun: 5, creditsUsed: 66 },
      { day: "Wed", promptsImproved: 3, loopsRun: 1, creditsUsed: 16 },
      { day: "Thu", promptsImproved: 12, loopsRun: 8, creditsUsed: 104 },
      { day: "Fri", promptsImproved: 6, loopsRun: 3, creditsUsed: 42 },
      { day: "Sat", promptsImproved: 10, loopsRun: 4, creditsUsed: 60 },
      { day: "Sun", promptsImproved: 14, loopsRun: 9, creditsUsed: 118 },
    ];

    return NextResponse.json({
      credits: userCredits,
      recentPrompts,
      recentLoops,
      popularLoops,
      trendingPrompts,
      usageStats,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to query stats" }, { status: 500 });
  }
}
