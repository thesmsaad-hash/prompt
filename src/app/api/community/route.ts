import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  try {
    const sessionUser = await getSessionUser();

    // 1. Get trending creators (highest lifetime credits or most prompts created)
    const creators = await db.user.findMany({
      select: {
        id: true,
        username: true,
        avatarUrl: true,
        bio: true,
        socialLinks: true,
        lifetimeCredits: true,
        prompts: { select: { id: true } },
        loops: { select: { id: true } },
        followers: true,
      },
      orderBy: { lifetimeCredits: "desc" },
      take: 5,
    });

    const creatorList = creators.map((c) => ({
      id: c.id,
      username: c.username,
      avatar: c.avatarUrl,
      bio: c.bio,
      socialLinks: c.socialLinks ? JSON.parse(c.socialLinks) : {},
      score: c.lifetimeCredits,
      promptsCount: c.prompts.length,
      loopsCount: c.loops.length,
      followersCount: c.followers.length,
      isFollowing: sessionUser
        ? c.followers.some((f) => f.followerId === sessionUser.id)
        : false,
    }));

    // 2. Query recent activities across the platform
    const activities = await db.activityLog.findMany({
      include: {
        user: { select: { username: true, avatarUrl: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    return NextResponse.json({
      creators: creatorList,
      activities: activities.map((act) => ({
        id: act.id,
        username: act.user.username,
        avatar: act.user.avatarUrl,
        action: act.action,
        details: act.details,
        createdAt: act.createdAt,
      })),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to load community info" }, { status: 500 });
  }
}
