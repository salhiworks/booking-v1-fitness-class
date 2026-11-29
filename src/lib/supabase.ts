import { createClient } from "@supabase/supabase-js";

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

function isValidUrl(value: string | undefined): value is string {
  if (!value) return false;
  if (value.includes("PASTE_YOUR_")) return false;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

export const isSupabaseConfigured = isValidUrl(rawUrl) && !!rawKey?.trim() && !rawKey.includes("PASTE_YOUR_");

// A fresh Supabase project without the booking tables (Full Setup SQL not run yet).
export function isMissingTableError(error: { code?: string } | null | undefined): boolean {
  return error?.code === "PGRST205" || error?.code === "42P01";
}

if (!isSupabaseConfigured) {
  // eslint-disable-next-line no-console
  console.warn(
    "Supabase env vars are missing or invalid. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env and restart `npm run dev`."
  );
}

// Use a valid placeholder URL when env isn't set so createClient doesn't throw.
// Queries will fail gracefully and the UI keeps rendering.
const safeUrl = isSupabaseConfigured ? (rawUrl as string) : "https://placeholder.supabase.co";
const safeKey = isSupabaseConfigured ? (rawKey as string) : "placeholder-anon-key";

export const supabase = createClient(safeUrl, safeKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
