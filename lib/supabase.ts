import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Server-only admin client (service-role key bypasses RLS). Never import this
// into client components — the key must never reach the browser. Lazily built
// so a missing env var fails at request time with a clear message, not at
// module load / build time.
let cached: SupabaseClient | null = null;

export function supabaseAdmin(): SupabaseClient {
  if (cached) return cached;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Supabase env missing: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    );
  }
  cached = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cached;
}
