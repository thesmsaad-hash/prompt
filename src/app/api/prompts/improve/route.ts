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

    const { prompt } = await req.json();
    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const CREDIT_COST = 2;

    if (sessionUser.currentCredits < CREDIT_COST) {
      return NextResponse.json({ error: "You don't have enough credits." }, { status: 400 });
    }

    // Call Mock AI Provider
    const result = await aiProvider.improvePrompt(prompt);

    if (!result.success) {
      return NextResponse.json({ error: "Failed to improve prompt" }, { status: 500 });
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
            action: "IMPROVE_PROMPT",
          },
        },
        activityLogs: {
          create: {
            action: "IMPROVE_PROMPT",
            details: `Improved prompt of length ${prompt.length}. Spent 2 credits.`,
          },
        },
      },
    });

    return NextResponse.json(result.data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server Error" }, { status: 500 });
  }
}
