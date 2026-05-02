// POST /api/seed
// Seeds demo data for the EcoLoop demo.
// PROTECTED: only callable in development (NODE_ENV=development).
// Creates 3 demo users with devices and connected accounts.

import { createServerClient } from '@/lib/supabase-server';
import { DEMO_USERS, annotateDevice } from '@/lib/mock-data';

export async function POST() {
  // Hard guard — never run seeding in production
  if (process.env.NODE_ENV !== 'development') {
    return Response.json(
      { data: null, error: 'Seed endpoint is only available in development' },
      { status: 403 },
    );
  }

  try {
    const admin = createServerClient();
    const results: Record<string, unknown>[] = [];

    for (const demoUser of DEMO_USERS) {
      // Create the auth user (admin API bypasses email verification)
      const { data: authData, error: authError } = await admin.auth.admin.createUser({
        email: demoUser.email,
        password: demoUser.password,
        email_confirm: true,
        user_metadata: { full_name: demoUser.name },
      });

      if (authError) {
        // User may already exist — try to find them instead
        const { data: existingUsers } = await admin.auth.admin.listUsers();
        const existing = existingUsers?.users.find((u) => u.email === demoUser.email);
        if (!existing) {
          results.push({ email: demoUser.email, error: authError.message });
          continue;
        }
        // Use the existing user's ID directly
        const userId = existing.id;
        for (const platform of demoUser.platforms) {
          await admin
            .from('connected_accounts')
            .upsert({ user_id: userId, platform }, { onConflict: 'user_id,platform', ignoreDuplicates: true });
        }
        await admin
          .from('earnings')
          .upsert({ user_id: userId }, { onConflict: 'user_id', ignoreDuplicates: true });
        const deviceRows = demoUser.orders.map((order) => {
          const annotated = annotateDevice(order);
          return {
            user_id: userId,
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
        const { error: devicesError } = await admin
          .from('devices')
          .upsert(deviceRows, { onConflict: 'order_id', ignoreDuplicates: true });
        results.push({
          email: demoUser.email,
          userId,
          devicesInserted: deviceRows.length,
          devicesError: devicesError?.message ?? null,
        });
        continue;
      }

      const userId = authData.user?.id;
      if (!userId) {
        results.push({ email: demoUser.email, error: 'Failed to resolve user ID' });
        continue;
      }

      // Upsert connected accounts
      for (const platform of demoUser.platforms) {
        await admin
          .from('connected_accounts')
          .upsert({ user_id: userId, platform }, { onConflict: 'user_id,platform', ignoreDuplicates: true });
      }

      // Ensure earnings row exists
      await admin
        .from('earnings')
        .upsert({ user_id: userId }, { onConflict: 'user_id', ignoreDuplicates: true });

      // Insert devices (skip if same order_id already exists for this user)
      const deviceRows = demoUser.orders.map((order) => {
        const annotated = annotateDevice(order);
        return {
          user_id: userId,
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

      const { error: devicesError } = await admin
        .from('devices')
        .upsert(deviceRows, { onConflict: 'order_id', ignoreDuplicates: true });

      results.push({
        email: demoUser.email,
        userId,
        devicesInserted: deviceRows.length,
        devicesError: devicesError?.message ?? null,
      });
    }

    return Response.json({ data: results, error: null }, { status: 201 });
  } catch (e) {
    console.error('[POST /api/seed]', e);
    return Response.json({ data: null, error: (e as Error).message }, { status: 500 });
  }
}
