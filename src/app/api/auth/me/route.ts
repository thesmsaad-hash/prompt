import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  // Remove password hash before returning
  const { passwordHash, ...safeUser } = user;

  return NextResponse.json({
    authenticated: true,
    user: safeUser,
  });
}
