// GET /api/devices
// Returns all devices for the logged-in user, annotated with current
// lifetime status and recycling value (recomputed live, not stored stale).

import { cookies } from 'next/headers';
import { createClient as createServerSupabase } from '@/utils/supabase/server';
import { createServerClient } from '@/lib/supabase-server';
import { checkLifetime } from '@/lib/lifetime-checker';
import { estimateRecyclingValue } from '@/lib/recycling-value';
import { classifyByCategory } from '@/lib/device-classifier';
import { getBagType } from '@/lib/device-classifier';
import { DEVICE_LIFETIMES } from '@/constants/lifetimes';
import type { DeviceCategory } from '@/types/index';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const supabase = createServerSupabase(cookieStore);

    // Verify the user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return Response.json({ data: null, error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch raw devices from DB (use service role to bypass RLS for reliability)
    const admin = createServerClient();
    const { data: devices, error: dbError } = await admin
      .from('devices')
      .select('*')
      .eq('user_id', user.id)
      .order('purchased_at', { ascending: true });

    if (dbError) {
      console.error('[GET /api/devices]', dbError);
      return Response.json({ data: null, error: dbError.message }, { status: 500 });
    }

    // Re-annotate each device with fresh lifetime + value (so data never goes stale)
    const annotated = (devices ?? []).map((device) => {
      const category = device.product_category as DeviceCategory;
      const lifetime = checkLifetime(device.purchased_at, category);
      const recyclingValue = estimateRecyclingValue(
        category,
        lifetime.ageYears,
        DEVICE_LIFETIMES[category],
      );
      const deviceClass = classifyByCategory(category);
      return {
        ...device,
        bag_type: getBagType(deviceClass),
        lifetime_status: lifetime.status,
        percent_used: lifetime.percentUsed,
        estimated_value_paise: recyclingValue.estimatedPaise,
        lifetime_label: lifetime.label,
      };
    });

    return Response.json({ data: annotated, error: null });
  } catch (e) {
    console.error('[GET /api/devices]', e);
    return Response.json({ data: null, error: (e as Error).message }, { status: 500 });
  }
}
