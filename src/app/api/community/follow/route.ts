import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { creatorId } = await req.json();
    if (!creatorId) {
      return NextResponse.json({ error: "Creator ID is required" }, { status: 400 });
    }

    if (creatorId === sessionUser.id) {
      return NextResponse.json({ error: "You cannot follow yourself" }, { status: 400 });
    }

    const existingFollow = await db.follower.findFirst({
      where: {
        followerId: sessionUser.id,
        followingId: creatorId,
      },
    });

    if (existingFollow) {
      // Unfollow
      await db.follower.delete({
        where: { id: existingFollow.id },
      });
      return NextResponse.json({ followed: false });
    }

    // Follow
    await db.follower.create({
      data: {
        followerId: sessionUser.id,
        followingId: creatorId,
      },
    });

    // Notify target user
    const targetUser = await db.user.findUnique({ where: { id: creatorId } });
    if (targetUser) {
      await db.notification.create({
        data: {
          userId: creatorId,
          type: "FOLLOW",
          title: "New Follower!",
          message: `${sessionUser.username} started following you.`,
        },
      });
    }

    return NextResponse.json({ followed: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server Error" }, { status: 500 });
  }
}
