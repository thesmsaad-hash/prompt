import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { promptId, loopId, value } = await req.json();

    if (!value || value < 1 || value > 5) {
      return NextResponse.json({ error: "Invalid rating value. Must be 1 to 5 stars" }, { status: 400 });
    }

    const existingRating = await db.rating.findFirst({
      where: {
        userId: sessionUser.id,
        promptId: promptId || null,
        loopId: loopId || null,
      },
    });

    if (existingRating) {
      const updatedRating = await db.rating.update({
        where: { id: existingRating.id },
        data: { value },
      });
      return NextResponse.json(updatedRating);
    }

    const rating = await db.rating.create({
      data: {
        userId: sessionUser.id,
        promptId: promptId || undefined,
        loopId: loopId || undefined,
        value,
      },
    });

    return NextResponse.json(rating);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server Error" }, { status: 500 });
  }
}
