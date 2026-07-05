import crypto from "crypto";
import { cookies } from "next/headers";
import { db } from "./db";

const ENCRYPTION_KEY = process.env.AUTH_SECRET || "d3v_s3cr3t_k3y_for_loopprompt_ai_prod"; // Must be 32 chars
const IV_LENGTH = 16;

function getKey() {
  return crypto.createHash("sha256").update(ENCRYPTION_KEY).digest();
}

export function encrypt(text: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv("aes-256-cbc", getKey(), iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString("hex") + ":" + encrypted.toString("hex");
}

export function decrypt(text: string): string {
  try {
    const textParts = text.split(":");
    const iv = Buffer.from(textParts.shift() || "", "hex");
    const encryptedText = Buffer.from(textParts.join(":"), "hex");
    const decipher = crypto.createDecipheriv("aes-256-cbc", getKey(), iv);
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString();
  } catch (e) {
    return "";
  }
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("session")?.value;
  if (!sessionCookie) return null;

  const userId = decrypt(sessionCookie);
  if (!userId) return null;

  try {
    const user = await db.user.findUnique({
      where: { id: userId },
      include: { settings: true },
    });
    return user;
  } catch (error) {
    return null;
  }
}

export async function setSessionCookie(userId: string) {
  const encrypted = encrypt(userId);
  const cookieStore = await cookies();
  cookieStore.set("session", encrypted, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 1 week
    path: "/",
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete("session");
}
