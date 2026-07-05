import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, provider, username, avatarUrl } = body;

    // Google Login simulation
    if (provider === "google") {
      if (!email) {
        return NextResponse.json({ error: "Missing email for Google OAuth" }, { status: 400 });
      }

      // Check if user exists
      let user = await db.user.findUnique({
        where: { email },
      });

      if (!user) {
        // Automatically create account for Google sign-in
        const generatedUsername = username || email.split("@")[0] + "_" + Math.floor(Math.random() * 1000);
        user = await db.user.create({
          data: {
            email,
            username: generatedUsername,
            avatarUrl: avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80",
            emailVerified: true,
            currentCredits: 100,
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
      }

      await setSessionCookie(user.id);
      return NextResponse.json({
        id: user.id,
        username: user.username,
        email: user.email,
        currentCredits: user.currentCredits,
      });
    }

    // Standard Email Login
    if (!email || !password) {
      return NextResponse.json({ error: "Missing email or password" }, { status: 400 });
    }

    const user = await db.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 400 });
    }

    // Google-only users might not have a password hash
    if (!user.passwordHash) {
      return NextResponse.json({ error: "Please log in using Google for this email" }, { status: 400 });
    }

    const checkHash = crypto.createHash("sha256").update(password).digest("hex");
    if (checkHash !== user.passwordHash) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 400 });
    }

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
