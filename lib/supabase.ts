import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database";

function supabaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "")
    .trim()
    .replace(/\/rest\/v1\/?$/, "")
    .replace(/\/$/, "");
}

export function getSupabase() {
  const url = supabaseUrl();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    throw new Error(
      "Supabase environment variables are not set. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env.local.",
    );
  }
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function databaseError(error: { message: string; code?: string }): Error {
  console.error(error.message);
  if (error.code === "42P01" || error.code === "PGRST205") {
    return new Error(
      "Database tables are missing. Run supabase/schema.sql in the Supabase SQL editor.",
    );
  }
  return new Error("The database request failed.");
}

export function toMoney(value: unknown): number {
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount)) {
    throw new Error("Invalid amount from the database.");
  }
  return Math.round(amount * 100) / 100;
}

export function toOptionalNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount)) return null;
  return Math.round(amount * 100) / 100;
}
