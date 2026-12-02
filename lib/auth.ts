import { timingSafeEqual } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import type { Person } from "@/lib/types";

export const SESSION_MAX_AGE = 60 * 60 * 24 * 90;
export const LOCKOUT_MS = 15 * 60 * 1000;
export const MAX_LOGIN_FAILURES = 5;
const GUARD_PURPOSE = "login-guard";

export type GuardState = {
  fails: number;
  lockedUntil: number | null;
};

export const EMPTY_GUARD: GuardState = { fails: 0, lockedUntil: null };

export function getSessionSecret(): string | null {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return null;
  return secret;
}

function secretKey(secret: string): Uint8Array {
  return new TextEncoder().encode(secret);
}

export function secretsMatch(input: string, secret: string): boolean {
  const left = Buffer.from(input);
  const right = Buffer.from(secret);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function matchPasscode(
  input: string,
  mePasscode: string,
  spousePasscode: string,
): Person | null {
  const me = secretsMatch(input, mePasscode);
  const spouse = secretsMatch(input, spousePasscode);
  if (me) return "ME";
  if (spouse) return "SPOUSE";
  return null;
}

export function isLocked(state: GuardState, now: number): boolean {
  return state.lockedUntil !== null && now < state.lockedUntil;
}

export function applyLoginAttempt(
  state: GuardState,
  now: number,
  success: boolean,
): GuardState {
  if (isLocked(state, now)) return state;
  const failsSoFar =
    state.lockedUntil !== null && now >= state.lockedUntil ? 0 : state.fails;
  if (success) return EMPTY_GUARD;
  const fails = failsSoFar + 1;
  if (fails >= MAX_LOGIN_FAILURES) {
    return { fails, lockedUntil: now + LOCKOUT_MS };
  }
  return { fails, lockedUntil: null };
}

export function lockoutMessage(state: GuardState, now: number): string {
  if (!isLocked(state, now) || state.lockedUntil === null) {
    return "Too many attempts. Try again later.";
  }
  const minutes = Math.max(1, Math.ceil((state.lockedUntil - now) / 60000));
  return `Too many attempts. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
}

export async function signSession(role: Person, secret: string): Promise<string> {
  return new SignJWT({ role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("90d")
    .sign(secretKey(secret));
}

export async function readSessionToken(
  token: string,
  secret: string,
): Promise<{ role: Person } | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(secret));
    if (payload.role === "ME" || payload.role === "SPOUSE") {
      return { role: payload.role };
    }
    return null;
  } catch {
    return null;
  }
}

export async function signGuard(state: GuardState, secret: string): Promise<string> {
  return new SignJWT({
    purpose: GUARD_PURPOSE,
    fails: state.fails,
    lockedUntil: state.lockedUntil,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(secretKey(secret));
}

export async function readGuardToken(
  token: string,
  secret: string,
): Promise<GuardState | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(secret));
    if (payload.purpose !== GUARD_PURPOSE) return null;
    const { fails, lockedUntil } = payload;
    if (typeof fails !== "number" || !Number.isInteger(fails) || fails < 0) {
      return null;
    }
    if (lockedUntil === null) return { fails, lockedUntil: null };
    if (typeof lockedUntil !== "number" || !Number.isFinite(lockedUntil)) {
      return null;
    }
    return { fails, lockedUntil };
  } catch {
    return null;
  }
}
