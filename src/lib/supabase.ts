import { createBrowserClient } from '@supabase/ssr';

// Browser-side Supabase client.
// Prefer importing from '@/utils/supabase/client' for new code.
// This file is kept for backwards-compatibility with any existing imports.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}

