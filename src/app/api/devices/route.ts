// GET /api/devices — fetch and re-annotate all devices for the logged-in user.
// Uses the session client (no service role needed; RLS handles row filtering).

import { cookies } from 'next/headers';
import { createClient as createServerSupabase } from '@/utils/supabase/server';
import { checkLifetime } from '@/lib/lifetime-checker';
import { estimateRecyclingValue } from '@/lib/recycling-value';
import { classifyByCategory, getBagType } from '@/lib/device-classifier';
import { DEVICE_LIFETIMES } from '@/constants/lifetimes';
import type { DeviceCategory } from '@/types/index';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const supabase = createServerSupabase(cookieStore);

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return Response.json({ data: null, error: 'Unauthorized' }, { status: 401 });
    }

    // Session client — RLS ensures only this user's devices are returned
    const { data: devices, error: dbError } = await supabase
      .from('devices')
      .select('*')
      .eq('user_id', user.id)
      .order('purchased_at', { ascending: true });

    if (dbError) {
      console.error('[GET /api/devices]', dbError);
      return Response.json({ data: null, error: dbError.message }, { status: 500 });
    }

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
