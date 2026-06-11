import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Request-scoped Supabase client for reading the authenticated user
// (auth.getUser()) in Server Components, route handlers, and server actions.
// The setAll try/catch swallows the "can't set cookies from a Server Component"
// case — middleware (lib/supabase/middleware.ts) is what actually refreshes the
// session cookie on each request.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a Server Component; ignore — middleware refreshes.
          }
        },
      },
    },
  );
}
