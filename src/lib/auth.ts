import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, timingSafeEqual } from "crypto";
import { env } from "@/lib/env";

const COOKIE_NAME = "content_radar_session";

function sign(value: string) {
  return createHmac("sha256", env.SESSION_SECRET).update(value).digest("hex");
}

function sessionValue() {
  return sign(`content-radar:${env.DASHBOARD_PASSWORD}`);
}

export async function login(password: string) {
  if (password !== env.DASHBOARD_PASSWORD) return false;

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, sessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30
  });

  return true;
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function isAuthed() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(COOKIE_NAME)?.value;
  if (!raw) return false;

  const expected = sessionValue();
  try {
    return timingSafeEqual(Buffer.from(raw), Buffer.from(expected));
  } catch {
    return false;
  }
}

export async function requireAuth() {
  const ok = await isAuthed();
  if (!ok) redirect("/login");
}
