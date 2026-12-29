import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

// Runs before every page and API request, to keep the sign-in session fresh.
// (Next.js 16 calls this file proxy.ts. It used to be middleware.ts.)
export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    // Everything except static files.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
