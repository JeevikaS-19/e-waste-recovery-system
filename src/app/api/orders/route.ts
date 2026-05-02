// GET /api/orders
// Returns mocked order history for the active demo user.
// In a real integration this would call Amazon/Flipkart APIs.
// For the demo: returns the static mock orders from mock-data.ts,
// filtered by platform if ?platform= query param is provided.

import { cookies } from 'next/headers';
import { createClient as createServerSupabase } from '@/utils/supabase/server';
import { PRIYA_ORDERS, ARJUN_ORDERS, MEERA_ORDERS } from '@/lib/mock-data';
import { annotateDevice } from '@/lib/mock-data';

// Map email → orders so the correct mock set is returned per demo user
const ORDERS_BY_EMAIL: Record<string, ReturnType<typeof annotateDevice>[]> = {
  'priya@demo.com': PRIYA_ORDERS.map(annotateDevice),
  'arjun@demo.com': ARJUN_ORDERS.map(annotateDevice),
  'meera@demo.com': MEERA_ORDERS.map(annotateDevice),
};

export async function GET(request: Request) {
  try {
    const cookieStore = await cookies();
    const supabase = createServerSupabase(cookieStore);

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return Response.json({ data: null, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const platform = searchParams.get('platform');

    const email = user.email ?? '';
    let orders = ORDERS_BY_EMAIL[email] ?? [];

    if (platform) {
      orders = orders.filter((o) => o.platform === platform);
    }

    return Response.json({ data: orders, error: null });
  } catch (e) {
    console.error('[GET /api/orders]', e);
    return Response.json({ data: null, error: (e as Error).message }, { status: 500 });
  }
}
