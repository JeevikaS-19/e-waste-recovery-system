// POST /api/connect — connect a platform and seed mock devices.
// Uses the session client only (no service role key required).

import { cookies } from 'next/headers';
import { createClient as createServerSupabase } from '@/utils/supabase/server';
import { annotateDevice, PRIYA_ORDERS, ARJUN_ORDERS, MEERA_ORDERS } from '@/lib/mock-data';
import type { Platform } from '@/types/index';

const ORDERS_BY_EMAIL: Record<string, typeof PRIYA_ORDERS> = {
  'priya@demo.com': PRIYA_ORDERS,
  'arjun@demo.com': ARJUN_ORDERS,
  'meera@demo.com': MEERA_ORDERS,
};

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const supabase = createServerSupabase(cookieStore);

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return Response.json({ data: null, error: 'Unauthorized' }, { status: 401 });
    }

    const { platform } = await request.json() as { platform: Platform };
    if (!['amazon', 'flipkart', 'swiggy'].includes(platform)) {
      return Response.json({ data: null, error: 'Invalid platform' }, { status: 400 });
    }

    // Record the connection (session client — RLS: user_id = auth.uid())
    await supabase
      .from('connected_accounts')
      .upsert({ user_id: user.id, platform }, { onConflict: 'user_id,platform', ignoreDuplicates: true });

    // Seed mock devices for this email + platform — skip already-imported orders
    const allOrders = ORDERS_BY_EMAIL[user.email ?? ''] ?? [];
    const platformOrders = allOrders.filter((o) => o.platform === platform);

    if (platformOrders.length > 0) {
      // Find which order_ids already exist for this user so we don't duplicate
      const { data: existing } = await supabase
        .from('devices')
        .select('order_id')
        .eq('user_id', user.id)
        .in('order_id', platformOrders.map((o) => o.order_id));

      const existingIds = new Set((existing ?? []).map((e: { order_id: string }) => e.order_id));

      const newRows = platformOrders
        .filter((order) => !existingIds.has(order.order_id))
        .map((order) => {
          const annotated = annotateDevice(order);
          return {
            user_id: user.id,
            platform: annotated.platform,
            order_id: annotated.order_id,
            product_title: annotated.product_title,
            product_category: annotated.product_category,
            bag_type: annotated.bag_type,
            purchased_at: annotated.purchased_at,
            lifetime_status: annotated.lifetime_status,
            percent_used: annotated.percent_used,
            estimated_value_paise: annotated.estimated_value_paise,
          };
        });

      if (newRows.length > 0) {
        const { error: devErr } = await supabase.from('devices').insert(newRows);
        if (devErr) console.error('[POST /api/connect] devices insert:', devErr.message);
      }
    }

    // Ensure earnings row exists
    await supabase
      .from('earnings')
      .upsert({ user_id: user.id }, { onConflict: 'user_id', ignoreDuplicates: true });

    return Response.json({ data: { platform, devicesAdded: platformOrders.length }, error: null });
  } catch (e) {
    console.error('[POST /api/connect]', e);
    return Response.json({ data: null, error: (e as Error).message }, { status: 500 });
  }
}
