import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Automatically create a few notification items for a newly created user so they see them immediately!
    const notifCount = await db.notification.count({
      where: { userId: sessionUser.id },
    });

    if (notifCount === 0) {
      await db.notification.createMany({
        data: [
          {
            userId: sessionUser.id,
            type: "SYSTEM",
            title: "Welcome to LoopPrompt AI!",
            message: "We've credited 100 free credits to your account. Go create some prompts and loops!",
          },
          {
            userId: sessionUser.id,
            type: "FOLLOW",
            title: "New Follower",
            message: "WorkflowWizard started following your creations.",
          },
          {
            userId: sessionUser.id,
            type: "CREDIT_UPDATE",
            title: "Free Credits Granted",
            message: "Earn 100 bonus credits by completing your creator profile settings.",
          },
        ],
      });
    }

    const notifications = await db.notification.findMany({
      where: { userId: sessionUser.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(notifications);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server Error" }, { status: 500 });
  }
}
