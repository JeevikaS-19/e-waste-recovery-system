// POST /api/connect
// Connects a platform for the logged-in user and seeds mock devices for it.
// Body: { platform: 'amazon' | 'flipkart' | 'swiggy' }

import { cookies } from 'next/headers';
import { createClient as createServerSupabase } from '@/utils/supabase/server';
import { createServerClient } from '@/lib/supabase-server';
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

    const admin = createServerClient();

    // Record the connection
    await admin.from('connected_accounts')
      .upsert({ user_id: user.id, platform }, { onConflict: 'user_id,platform', ignoreDuplicates: true });

    // Seed mock devices for this email + platform
    const allOrders = ORDERS_BY_EMAIL[user.email ?? ''] ?? [];
    const platformOrders = allOrders.filter((o) => o.platform === platform);

    if (platformOrders.length > 0) {
      const rows = platformOrders.map((order) => {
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
      await admin.from('devices')
        .upsert(rows, { onConflict: 'order_id', ignoreDuplicates: true });
    }

    // Ensure earnings row exists
    await admin.from('earnings')
      .upsert({ user_id: user.id }, { onConflict: 'user_id', ignoreDuplicates: true });

    return Response.json({ data: { platform, devicesAdded: platformOrders.length }, error: null });
  } catch (e) {
    return Response.json({ data: null, error: (e as Error).message }, { status: 500 });
  }
}
