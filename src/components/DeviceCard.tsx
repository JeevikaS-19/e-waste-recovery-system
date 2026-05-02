'use client';

import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import LifetimeBar from '@/components/LifetimeBar';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatPaise } from '@/lib/recycling-value';
import { Recycle, MapPin, Calendar, CheckCircle } from 'lucide-react';
import type { Device } from '@/types/index';

const PLATFORM_LABELS: Record<string, string> = { amazon: 'Amazon', flipkart: 'Flipkart', swiggy: 'Swiggy' };
const PLATFORM_COLORS: Record<string, string> = {
  amazon: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
  flipkart: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  swiggy: 'bg-red-500/20 text-red-300 border-red-500/30',
};
const STATUS_COLORS: Record<string, string> = {
  ok: 'bg-eco/20 text-eco-light border-eco/30',
  nearing: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
  overdue: 'bg-red-500/20 text-red-400 border-red-500/30',
};

interface DeviceCardProps {
  device: Device & { lifetime_label?: string };
  onRecycled?: () => void;
}

export default function DeviceCard({ device, onRecycled }: DeviceCardProps) {
  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState('');
  const [date, setDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleRecycle = async () => {
    if (!address.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/recycling', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          device_id: device.id,
          pickup_address: address,
          pickup_scheduled_at: date || null,
        }),
      });
      if (res.ok) {
        setSuccess(true);
        onRecycled?.();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const purchaseYear = new Date(device.purchased_at).getFullYear();
  const purchaseMonth = new Date(device.purchased_at).toLocaleString('en-IN', { month: 'short' });

  return (
    <>
      <div className="glass rounded-2xl p-5 flex flex-col gap-4 hover:border-white/20 transition-all">
        <div className="flex items-start justify-between gap-2">
          <div className="flex gap-2 flex-wrap">
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${PLATFORM_COLORS[device.platform]}`}>
              {PLATFORM_LABELS[device.platform]}
            </span>
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border capitalize ${STATUS_COLORS[device.lifetime_status]}`}>
              {device.lifetime_status}
            </span>
          </div>
        </div>

        <div>
          <p className="font-heading font-semibold text-white text-sm leading-snug line-clamp-2">
            {device.product_title}
          </p>
          <p className="text-xs text-white/40 mt-1">Bought: {purchaseMonth} {purchaseYear}</p>
        </div>

        <LifetimeBar
          percentUsed={device.percent_used}
          label={device.lifetime_label ?? ''}
        />

        <div className="flex items-center justify-between pt-1">
          <div>
            <p className="text-[11px] text-white/40">Est. value</p>
            <p className="font-heading font-bold text-eco-light text-lg">
              {formatPaise(device.estimated_value_paise)}
            </p>
          </div>
          <button
            onClick={() => setOpen(true)}
            className={cn(buttonVariants({ size: 'sm' }), 'bg-eco hover:bg-eco-light text-white gap-1.5 text-xs')}
          >
            <Recycle className="w-3.5 h-3.5" /> Recycle Now
          </button>
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="bg-[#0d1f0e] border-white/10 text-white">
          <SheetHeader>
            <SheetTitle className="text-white font-heading">Schedule Pickup</SheetTitle>
          </SheetHeader>

          {success ? (
            <div className="flex flex-col items-center gap-4 mt-16 text-center">
              <CheckCircle className="w-16 h-16 text-eco-light" />
              <p className="font-heading text-xl font-bold text-white">Pickup Scheduled!</p>
              <p className="text-white/50 text-sm">
                We&apos;ll send a {device.bag_type === 'blackout' ? 'tamper-evident blackout bag' : 'eco mesh bag'} to your address.
                Estimated value: <span className="text-eco-light font-bold">{formatPaise(device.estimated_value_paise)}</span>
              </p>
              <button onClick={() => { setOpen(false); setSuccess(false); }}
                className={cn(buttonVariants(), 'bg-eco hover:bg-eco-light text-white mt-2')}>
                Done
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-5 mt-6">
              <div className="glass rounded-xl p-4">
                <p className="font-semibold text-white text-sm">{device.product_title}</p>
                <p className="text-xs text-white/40 mt-0.5">
                  Bag: {device.bag_type === 'blackout' ? '🔒 Tamper-evident blackout' : '🌿 Eco mesh'} ·
                  Value: <span className="text-eco-light font-semibold">{formatPaise(device.estimated_value_paise)}</span>
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs text-white/60 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> Pickup address
                </label>
                <textarea
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Flat / House no., Street, City, Pincode"
                  className="w-full bg-white/8 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-eco/50 resize-none"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs text-white/60 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> Preferred pickup date (optional)
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full bg-white/8 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-eco/50"
                />
              </div>

              <button
                onClick={handleRecycle}
                disabled={submitting || !address.trim()}
                className={cn(
                  buttonVariants({ size: 'lg' }),
                  'bg-eco hover:bg-eco-light text-white w-full font-semibold disabled:opacity-40',
                )}
              >
                {submitting ? 'Scheduling…' : `Confirm Pickup — ${formatPaise(device.estimated_value_paise)}`}
              </button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
