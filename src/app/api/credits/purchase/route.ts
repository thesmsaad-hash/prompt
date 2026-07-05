import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { amount } = await req.json();

    const updatedUser = await db.user.update({
      where: { id: sessionUser.id },
      data: {
        currentCredits: { increment: amount },
        lifetimeCredits: { increment: amount },
        creditsPurchased: { increment: amount },
        creditTransactions: {
          create: {
            amount: amount,
            action: "CREDIT_PURCHASE",
          },
        },
        activityLogs: {
          create: {
            action: `CREDIT_PURCHASE`,
            details: `Purchased/Added ${amount} credits`,
          },
        },
      },
    });

    return NextResponse.json({
      currentCredits: updatedUser.currentCredits,
      creditsPurchased: updatedUser.creditsPurchased,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server Error" }, { status: 500 });
  }
}
