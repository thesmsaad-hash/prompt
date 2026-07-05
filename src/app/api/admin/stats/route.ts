import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser || sessionUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const userCount = await db.user.count();
    const promptCount = await db.prompt.count();
    const loopCount = await db.loop.count();
    const reportCount = await db.report.count();

    const users = await db.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        currentCredits: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const reports = await db.report.findMany({
      include: {
        user: { select: { username: true } },
      },
    });

    return NextResponse.json({
      stats: {
        users: userCount,
        prompts: promptCount,
        loops: loopCount,
        reports: reportCount,
      },
      users,
      reports,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to load admin stats" }, { status: 500 });
  }
}
