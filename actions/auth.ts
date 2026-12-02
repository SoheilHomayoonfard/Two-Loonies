"use server";

import { redirect } from "next/navigation";
import {
  applyLoginAttempt,
  getSessionSecret,
  isLocked,
  lockoutMessage,
  matchPasscode,
} from "@/lib/auth";
import {
  clearLoginGuard,
  clearSessionCookie,
  readLoginGuard,
  setSessionCookie,
  writeLoginGuard,
} from "@/lib/session";
import type { LoginState } from "@/lib/types";
import { passcodeSchema } from "@/lib/validators";

export async function loginWithPasscode(
  _state: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const now = Date.now();
  const guard = await readLoginGuard();
  if (isLocked(guard, now)) {
    return { error: lockoutMessage(guard, now) };
  }

  const secret = getSessionSecret();
  const me = process.env.ME_PASSCODE;
  const spouse = process.env.SPOUSE_PASSCODE;
  if (!secret || !me || !spouse) {
    return { error: "Server auth is not configured." };
  }

  const parsed = passcodeSchema.safeParse(formData.get("passcode"));
  const role = parsed.success ? matchPasscode(parsed.data, me, spouse) : null;
  if (!parsed.success || !role) {
    const next = applyLoginAttempt(guard, now, false);
    await writeLoginGuard(next);
    if (isLocked(next, now)) return { error: lockoutMessage(next, now) };
    return {
      error: parsed.success ? "That passcode is not recognized." : "Enter the 6-digit passcode.",
    };
  }

  await clearLoginGuard();
  await setSessionCookie(role);
  redirect("/expenses");
}

export async function logout(): Promise<void> {
  await clearSessionCookie();
  redirect("/login");
}
