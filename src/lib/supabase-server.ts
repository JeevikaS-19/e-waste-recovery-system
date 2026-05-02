import { createClient } from '@supabase/supabase-js';

// Server-side Supabase client using the service role key.
// ONLY import this file in API routes (src/app/api/**).
// NEVER import this in components — the service role key bypasses RLS.
export function createServerClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        // Service role should not persist sessions
        persistSession: false,
        autoRefreshToken: false,
      },
    },
  );
}
