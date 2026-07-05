import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { aiProvider } from "@/lib/ai-provider";

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { nodes, connections, inputs } = await req.json();

    if (!nodes || !Array.isArray(nodes)) {
      return NextResponse.json({ error: "Workflow nodes are required" }, { status: 400 });
    }

    const CREDIT_COST = 10;

    if (sessionUser.currentCredits < CREDIT_COST) {
      return NextResponse.json({ error: "You don't have enough credits." }, { status: 400 });
    }

    // Call Mock AI Provider
    const result = await aiProvider.runWorkflow(nodes, connections || [], inputs || {});

    if (!result.success) {
      return NextResponse.json({ error: "Failed to simulate workflow run" }, { status: 500 });
    }

    // Deduct credits and log transaction
    await db.user.update({
      where: { id: sessionUser.id },
      data: {
        currentCredits: { decrement: CREDIT_COST },
        creditsUsed: { increment: CREDIT_COST },
        creditTransactions: {
          create: {
            amount: -CREDIT_COST,
            action: "RUN_WORKFLOW",
          },
        },
        activityLogs: {
          create: {
            action: "RUN_WORKFLOW",
            details: `Simulated workflow execution for ${nodes.length} nodes. Spent 10 credits.`,
          },
        },
      },
    });

    return NextResponse.json(result.data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server Error" }, { status: 500 });
  }
}
