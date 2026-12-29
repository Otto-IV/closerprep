import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// For reading the signed-in user in server code.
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
            // Server Components can't set cookies. proxy.ts refreshes the
            // session on every request, so nothing is lost here.
          }
        },
      },
    },
  );
}
