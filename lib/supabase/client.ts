import { createBrowserClient } from "@supabase/ssr";

// Browser-side Supabase client, used only for auth (magic-link sign-in). Uses
// the public anon/publishable key, which is safe to ship to the browser. All
// privileged data access stays on the server via the service-role admin client
// in lib/supabase.ts — never import that one into a client component.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
