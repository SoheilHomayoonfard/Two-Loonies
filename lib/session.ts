import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  EMPTY_GUARD,
  SESSION_MAX_AGE,
  getSessionSecret,
  readGuardToken,
  readSessionToken,
  signGuard,
  signSession,
  type GuardState,
} from "@/lib/auth";
import type { Person } from "@/lib/types";

export const SESSION_COOKIE = "session";
export const GUARD_COOKIE = "login_guard";
const GUARD_MAX_AGE = 15 * 60;

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export async function getSession(): Promise<{ role: Person } | null> {
  const secret = getSessionSecret();
  if (!secret) return null;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return readSessionToken(token, secret);
}

export async function requireSession(): Promise<{ role: Person }> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

export async function setSessionCookie(role: Person): Promise<void> {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error("SESSION_SECRET must be at least 32 characters.");
  }
  const token = await signSession(role, secret);
  (await cookies()).set(SESSION_COOKIE, token, cookieOptions(SESSION_MAX_AGE));
}

export async function clearSessionCookie(): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, "", cookieOptions(0));
}

export async function readLoginGuard(): Promise<GuardState> {
  const secret = getSessionSecret();
  if (!secret) return EMPTY_GUARD;
  const token = (await cookies()).get(GUARD_COOKIE)?.value;
  if (!token) return EMPTY_GUARD;
  return (await readGuardToken(token, secret)) ?? EMPTY_GUARD;
}

export async function writeLoginGuard(state: GuardState): Promise<void> {
  const secret = getSessionSecret();
  if (!secret) return;
  const token = await signGuard(state, secret);
  (await cookies()).set(GUARD_COOKIE, token, cookieOptions(GUARD_MAX_AGE));
}

export async function clearLoginGuard(): Promise<void> {
  (await cookies()).set(GUARD_COOKIE, "", cookieOptions(0));
}
