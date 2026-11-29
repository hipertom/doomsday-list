import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import {
  AUTH_COOKIE,
  AUTH_MAX_AGE,
  checkPin,
  createToken,
  getAuthConfig,
} from "@/lib/auth";
import { getStore } from "@/lib/store";

const MAX_ATTEMPTS = 5;
const WINDOW_SECONDS = 15 * 60;

function clientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

export async function POST(request: NextRequest) {
  const config = getAuthConfig();
  if (!config) {
    return Response.json(
      { error: "Editing is not configured (EDIT_PIN / AUTH_SECRET missing)." },
      { status: 503 },
    );
  }

  const store = getStore();
  const limitKey = `auth:attempts:${clientIp(request)}`;
  const attempts = await store.hit(limitKey, WINDOW_SECONDS);
  if (attempts > MAX_ATTEMPTS) {
    return Response.json(
      { error: "Too many attempts. Try again in 15 minutes." },
      { status: 429 },
    );
  }

  const body: unknown = await request.json().catch(() => null);
  const pin = (body as { pin?: unknown } | null)?.pin;
  if (typeof pin !== "string" || !checkPin(pin, config)) {
    return Response.json({ error: "Wrong PIN." }, { status: 401 });
  }

  await store.reset(limitKey);
  (await cookies()).set(AUTH_COOKIE, createToken(config), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: AUTH_MAX_AGE,
  });
  return Response.json({ ok: true });
}

export async function DELETE() {
  (await cookies()).delete(AUTH_COOKIE);
  return Response.json({ ok: true });
}
