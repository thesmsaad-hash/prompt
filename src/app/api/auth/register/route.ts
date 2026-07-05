import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { username, email, password } = await req.json();

    if (!username || !email || !password) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // Check if user exists
    const existingUser = await db.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Username or Email already registered" },
        { status: 400 }
      );
    }

    const passwordHash = crypto.createHash("sha256").update(password).digest("hex");

    // Create user
    const user = await db.user.create({
      data: {
        username,
        email,
        passwordHash,
        currentCredits: 100, // Initial Credits
        lifetimeCredits: 100,
        settings: {
          create: {
            theme: "dark",
            language: "en",
          },
        },
        subscriptions: {
          create: {
            plan: "FREE",
            status: "ACTIVE",
          },
        },
      },
    });

    // Write session cookie
    await setSessionCookie(user.id);

    return NextResponse.json({
      id: user.id,
      username: user.username,
      email: user.email,
      currentCredits: user.currentCredits,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server Error" }, { status: 500 });
  }
}
