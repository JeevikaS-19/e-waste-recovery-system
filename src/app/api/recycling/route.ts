// GET /api/recycling — fetch all recycling requests for the logged-in user
// POST /api/recycling — create a new recycling request (below)

import { cookies } from 'next/headers';
import { createClient as createServerSupabase } from '@/utils/supabase/server';
import { createServerClient } from '@/lib/supabase-server';
import { estimateRecyclingValue } from '@/lib/recycling-value';
import { classifyByCategory, getBagType } from '@/lib/device-classifier';
import { checkLifetime } from '@/lib/lifetime-checker';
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
    const admin = createServerClient();
    const { data, error } = await admin
      .from('recycling_requests')
      .select('*, devices(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (error) return Response.json({ data: null, error: error.message }, { status: 500 });
    return Response.json({ data, error: null });
  } catch (e) {
    return Response.json({ data: null, error: (e as Error).message }, { status: 500 });
  }
}

interface RecyclingRequestBody {
  device_id: string;
  pickup_address: string;
  pickup_scheduled_at?: string;
  checkout_order_ref?: string;
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const supabase = createServerSupabase(cookieStore);

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return Response.json({ data: null, error: 'Unauthorized' }, { status: 401 });
    }

    const body: RecyclingRequestBody = await request.json();
    const { device_id, pickup_address, pickup_scheduled_at, checkout_order_ref } = body;

    if (!device_id || !pickup_address) {
      return Response.json(
        { data: null, error: 'device_id and pickup_address are required' },
        { status: 400 },
      );
    }

    const admin = createServerClient();

    // Fetch the device to compute value and verify ownership
    const { data: device, error: deviceError } = await admin
      .from('devices')
      .select('*')
      .eq('id', device_id)
      .eq('user_id', user.id)
      .single();

    if (deviceError || !device) {
      return Response.json({ data: null, error: 'Device not found' }, { status: 404 });
    }

    // Compute the recycling value at request time
    const category = device.product_category as DeviceCategory;
    const lifetime = checkLifetime(device.purchased_at, category);
    const recyclingValue = estimateRecyclingValue(
      category,
      lifetime.ageYears,
      DEVICE_LIFETIMES[category],
    );

    const deviceClass = classifyByCategory(category);
    const bag_type = getBagType(deviceClass);

    // Insert the recycling request
    const { data: recyclingRequest, error: insertError } = await admin
      .from('recycling_requests')
      .insert({
        user_id: user.id,
        device_id,
        status: 'pending',
        bag_type,
        pickup_address,
        pickup_scheduled_at: pickup_scheduled_at ?? null,
        value_offered_paise: recyclingValue.estimatedPaise,
        checkout_order_ref: checkout_order_ref ?? null,
      })
      .select()
      .single();

    if (insertError) {
      console.error('[POST /api/recycling]', insertError);
      return Response.json({ data: null, error: insertError.message }, { status: 500 });
    }

    // Ensure earnings row exists for this user (trigger covers new users, but be safe)
    await admin
      .from('earnings')
      .upsert({ user_id: user.id }, { onConflict: 'user_id', ignoreDuplicates: true });

    return Response.json({ data: recyclingRequest, error: null }, { status: 201 });
  } catch (e) {
    console.error('[POST /api/recycling]', e);
    return Response.json({ data: null, error: (e as Error).message }, { status: 500 });
  }
}
