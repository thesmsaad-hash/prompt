import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { amount, action } = await req.json();

    if (sessionUser.currentCredits < amount) {
      return NextResponse.json({ error: "You don't have enough credits." }, { status: 400 });
    }

    // Deduct credits and log transaction
    const updatedUser = await db.user.update({
      where: { id: sessionUser.id },
      data: {
        currentCredits: { decrement: amount },
        creditsUsed: { increment: amount },
        creditTransactions: {
          create: {
            amount: -amount,
            action: action || "GENERIC_ACTION",
          },
        },
        activityLogs: {
          create: {
            action: `CREDIT_DEDUCTION`,
            details: `Deducted ${amount} credits for: ${action}`,
          },
        },
      },
    });

    return NextResponse.json({
      currentCredits: updatedUser.currentCredits,
      creditsUsed: updatedUser.creditsUsed,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server Error" }, { status: 500 });
  }
}
