import { SignJWT } from "jose";
import { describe, expect, it } from "vitest";
import {
  EMPTY_GUARD,
  applyLoginAttempt,
  isLocked,
  matchPasscode,
  readGuardToken,
  readSessionToken,
  secretsMatch,
  signGuard,
  signSession,
} from "@/lib/auth";

const SECRET = "test-session-secret-that-is-32-characters";

describe("passcodes", () => {
  it("compares in constant-time helpers and matches a role", () => {
    expect(secretsMatch("123456", "123456")).toBe(true);
    expect(secretsMatch("123456", "123457")).toBe(false);
    expect(secretsMatch("123456", "1234567")).toBe(false);
    expect(matchPasscode("111111", "111111", "222222")).toBe("ME");
    expect(matchPasscode("222222", "111111", "222222")).toBe("SPOUSE");
    expect(matchPasscode("000000", "111111", "222222")).toBeNull();
  });

  it("locks out after five failures and resets after success", () => {
    const start = 1_000_000;
    let state = EMPTY_GUARD;
    for (let attempt = 0; attempt < 4; attempt += 1) {
      state = applyLoginAttempt(state, start + attempt, false);
      expect(isLocked(state, start + attempt)).toBe(false);
    }
    state = applyLoginAttempt(state, start + 4, false);
    expect(state.fails).toBe(5);
    expect(isLocked(state, start + 4)).toBe(true);
    expect(applyLoginAttempt(state, start + 5, false)).toEqual(state);

    const after = (state.lockedUntil ?? 0) + 1;
    const restarted = applyLoginAttempt(state, after, false);
    expect(restarted.fails).toBe(1);
    expect(isLocked(restarted, after)).toBe(false);
    expect(applyLoginAttempt(restarted, after, true)).toEqual(EMPTY_GUARD);
  });
});

describe("session JWT", () => {
  it("round-trips a role and rejects tampered or foreign tokens", async () => {
    const token = await signSession("ME", SECRET);
    expect(await readSessionToken(token, SECRET)).toEqual({ role: "ME" });
    expect(await readSessionToken(token, `${SECRET}-other`)).toBeNull();
    expect(await readSessionToken(`${token}x`, SECRET)).toBeNull();

    const guard = await signGuard({ fails: 2, lockedUntil: null }, SECRET);
    expect(await readSessionToken(guard, SECRET)).toBeNull();
    expect(await readGuardToken(guard, SECRET)).toEqual({ fails: 2, lockedUntil: null });

    const expired = await new SignJWT({ role: "SPOUSE" })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt(Math.floor(Date.now() / 1000) - 120)
      .setExpirationTime(Math.floor(Date.now() / 1000) - 60)
      .sign(new TextEncoder().encode(SECRET));
    expect(await readSessionToken(expired, SECRET)).toBeNull();
  });
});
