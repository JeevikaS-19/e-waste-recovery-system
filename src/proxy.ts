import { type NextRequest } from 'next/server';
import { createClient } from '@/utils/supabase/middleware';

// Runs on every request to keep the user session refreshed.
// Without this, server-side Supabase calls can see a stale/expired session.
// Next.js 16 renamed "middleware" to "proxy" — this file must export `proxy`.
export async function proxy(request: NextRequest) {
  const { supabaseResponse } = createClient(request);
  return supabaseResponse;
}

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
