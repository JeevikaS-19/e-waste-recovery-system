'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import BagSelector from '@/components/BagSelector';
import DeliveryTracker from '@/components/DeliveryTracker';
import { formatPaise } from '@/lib/recycling-value';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Package, LogIn, ArrowRight } from 'lucide-react';
import type { RecyclingStatus, BagType } from '@/types/index';

interface RecyclingRequest {
  id: string;
  status: RecyclingStatus;
  bag_type: BagType;
  pickup_address: string;
  pickup_scheduled_at: string | null;
  value_offered_paise: number;
  created_at: string;
  devices: {
    product_title: string;
    product_category: string;
    platform: string;
  } | null;
}

const STATUS_LABELS: Record<RecyclingStatus, string> = {
  pending: 'Pending',
  driver_assigned: 'Driver Assigned',
  collected: 'Collected',
  data_wiped: 'Data Wiped',
  certificate_issued: 'Completed',
};
const STATUS_COLORS: Record<RecyclingStatus, string> = {
  pending:            'bg-amber-500/20 text-amber-300 border-amber-500/30',
  driver_assigned:    'bg-blue-500/20 text-blue-300 border-blue-500/30',
  collected:          'bg-purple-500/20 text-purple-300 border-purple-500/30',
  data_wiped:         'bg-orange-500/20 text-orange-300 border-orange-500/30',
  certificate_issued: 'bg-eco/20 text-eco-light border-eco/30',
};

export default function PickupPage() {
  const [requests, setRequests] = useState<RecyclingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { setLoading(false); return; }
      setLoggedIn(true);
      const res = await fetch('/api/recycling');
      const { data: reqs } = await res.json();
      setRequests(reqs ?? []);
      // Auto-expand the first in-progress request
      const inProgress = (reqs ?? []).find((r: RecyclingRequest) => r.status !== 'certificate_issued');
      if (inProgress) setExpanded(inProgress.id);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#060f07] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-eco border-t-transparent animate-spin" />
      </main>
    );
  }

  if (!loggedIn) {
    return (
      <main className="min-h-screen bg-[#060f07] flex items-center justify-center px-6">
        <div className="text-center flex flex-col items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-eco/15 border border-eco/30 flex items-center justify-center">
            <LogIn className="w-7 h-7 text-eco-light" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-white">Sign in to view pickups</h1>
          <a href="/dashboard" className={cn(buttonVariants({ size: 'lg' }), 'bg-eco hover:bg-eco-light text-white gap-2')}>
            Go to Dashboard <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#060f07] pt-20 pb-16">
      <div className="max-w-4xl mx-auto px-6 flex flex-col gap-8">

        <div>
          <p className="text-eco text-xs font-semibold uppercase tracking-widest mb-1">Your pickups</p>
          <h1 className="font-heading text-3xl font-bold text-white">Recycling Requests</h1>
          <p className="text-white/45 mt-1">Track your pickups from request to certificate.</p>
        </div>

        {requests.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-eco/10 border border-eco/20 flex items-center justify-center">
              <Package className="w-8 h-8 text-eco/40" />
            </div>
            <p className="font-heading text-lg font-semibold text-white/60">No pickups yet</p>
            <p className="text-white/35 text-sm max-w-xs">Schedule your first recycling pickup from the Dashboard.</p>
            <a href="/dashboard"
              className={cn(buttonVariants(), 'bg-eco hover:bg-eco-light text-white gap-2')}>
              Go to Dashboard <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {requests.map((req) => {
              const isOpen = expanded === req.id;
              const deviceName = req.devices?.product_title ?? 'Unknown device';
              return (
                <div key={req.id} className="glass rounded-2xl overflow-hidden">
                  {/* Header row — always visible */}
                  <button
                    className="w-full flex items-center justify-between gap-4 p-5 text-left hover:bg-white/3 transition-colors"
                    onClick={() => setExpanded(isOpen ? null : req.id)}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-white/8 flex items-center justify-center shrink-0">
                        <Package className="w-4.5 h-4.5 text-white/50" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-white text-sm truncate">{deviceName}</p>
                        <p className="text-xs text-white/40">
                          {new Date(req.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          {' · '}
                          <span className="capitalize">{req.bag_type === 'blackout' ? '🔒 Blackout' : '🌿 Eco mesh'}</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-bold text-eco-light font-heading">{formatPaise(req.value_offered_paise)}</span>
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${STATUS_COLORS[req.status]}`}>
                        {STATUS_LABELS[req.status]}
                      </span>
                      <span className={`text-white/30 text-xs transition-transform ${isOpen ? 'rotate-180' : ''}`}>▼</span>
                    </div>
                  </button>

                  {/* Expanded detail */}
                  {isOpen && (
                    <div className="border-t border-white/8 p-5 grid grid-cols-1 md:grid-cols-2 gap-8">
                      <DeliveryTracker
                        status={req.status}
                        bagType={req.bag_type}
                        scheduledAt={req.pickup_scheduled_at}
                      />
                      <div className="flex flex-col gap-5">
                        <BagSelector assigned={req.bag_type} />
                        <div className="glass rounded-xl p-4">
                          <p className="text-[11px] text-white/40 uppercase tracking-widest mb-1">Pickup address</p>
                          <p className="text-sm text-white/80">{req.pickup_address}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
