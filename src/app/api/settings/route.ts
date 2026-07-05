import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function PUT(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { username, bio, avatarUrl, twitter, github, notifyLikes, notifyComments } = body;

    // Update user profile fields
    const updatedUser = await db.user.update({
      where: { id: sessionUser.id },
      data: {
        username: username || undefined,
        bio: bio !== undefined ? bio : undefined,
        avatarUrl: avatarUrl !== undefined ? avatarUrl : undefined,
        socialLinks: JSON.stringify({ twitter: twitter || "", github: github || "" }),
        settings: {
          upsert: {
            create: {
              notifyLikes: notifyLikes !== undefined ? notifyLikes : true,
              notifyComments: notifyComments !== undefined ? notifyComments : true,
            },
            update: {
              notifyLikes: notifyLikes !== undefined ? notifyLikes : undefined,
              notifyComments: notifyComments !== undefined ? notifyComments : undefined,
            },
          },
        },
      },
      include: {
        settings: true,
      },
    });

    return NextResponse.json(updatedUser);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server Error" }, { status: 500 });
  }
}
