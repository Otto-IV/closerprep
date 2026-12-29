import { createBrowserClient } from "@supabase/ssr";

// For signing in from the browser. It uses the public key, which can't read any
// table. Data access goes through lib/supabase/admin.ts on the server.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
