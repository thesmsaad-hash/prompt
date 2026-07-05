import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { email, code, newPassword } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const user = await db.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json({ error: "No user found with this email" }, { status: 404 });
    }

    // Phase 1: Request reset code
    if (!code && !newPassword) {
      // Mock code generated is "123456" for simplicity of testing
      return NextResponse.json({
        success: true,
        message: "Password reset code sent. Use verification code: 123456",
      });
    }

    // Phase 2: Verify and Reset Password
    if (code === "123456" && newPassword) {
      const passwordHash = crypto.createHash("sha256").update(newPassword).digest("hex");
      await db.user.update({
        where: { email },
        data: {
          passwordHash,
          emailVerified: true,
        },
      });
      return NextResponse.json({
        success: true,
        message: "Password has been successfully updated.",
      });
    }

    return NextResponse.json({ error: "Invalid verification code" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server Error" }, { status: 500 });
  }
}
