'use client';

import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatPaise } from '@/lib/recycling-value';
import { Leaf, Recycle, MapPin, Calendar, CheckCircle, ChevronRight } from 'lucide-react';
import type { Device } from '@/types/index';

interface CheckoutBannerProps {
  device: Device & { lifetime_label?: string };
  onTradeInConfirmed: (valuePaise: number) => void;
}

const MONTH = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function CheckoutBanner({ device, onTradeInConfirmed }: CheckoutBannerProps) {
  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState('7, Andheri West, Mumbai, Maharashtra 400053');
  const [date, setDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const purchaseDate = new Date(device.purchased_at);
  const purchaseFmt = `${MONTH[purchaseDate.getMonth()]} ${purchaseDate.getFullYear()}`;
  const value = formatPaise(device.estimated_value_paise);

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/recycling', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          device_id: device.id,
          pickup_address: address,
          pickup_scheduled_at: date || null,
          checkout_order_ref: 'AMZ-CHECKOUT-DEMO-001',
        }),
      });
      if (res.ok) {
        setSuccess(true);
        onTradeInConfirmed(device.estimated_value_paise);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Banner — amber/orange to match Amazon aesthetic */}
      <div className="rounded-lg border border-amber-400/60 bg-gradient-to-r from-amber-50 to-orange-50 p-4 flex items-start gap-3 shadow-sm">
        <div className="w-9 h-9 rounded-lg bg-eco flex items-center justify-center shrink-0 mt-0.5">
          <Leaf className="w-4.5 h-4.5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 leading-snug">
            Still have your {device.product_title.split('(')[0].trim()} (bought {purchaseFmt})?
          </p>
          <p className="text-sm text-gray-600 mt-0.5">
            Recycle it with EcoLoop and <span className="font-bold text-eco">save {value}</span> on this order.
          </p>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="shrink-0 flex items-center gap-1 text-xs font-bold text-eco hover:text-eco-light bg-eco/10 hover:bg-eco/15 border border-eco/30 rounded-lg px-3 py-2 transition-colors whitespace-nowrap"
        >
          Add trade-in <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Sheet — recycle flow */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="bg-white text-gray-900 border-gray-200">
          <SheetHeader>
            <SheetTitle className="text-gray-900 flex items-center gap-2">
              <Leaf className="w-5 h-5 text-eco" /> Add EcoLoop Trade-in
            </SheetTitle>
          </SheetHeader>

          {success ? (
            <div className="flex flex-col items-center gap-4 mt-16 text-center">
              <CheckCircle className="w-16 h-16 text-eco" />
              <p className="text-xl font-bold text-gray-900">Trade-in added!</p>
              <p className="text-gray-500 text-sm max-w-xs">
                <span className="font-bold text-eco">{value}</span> will be deducted from your order total.
                We&apos;ll schedule pickup of your {device.bag_type === 'blackout' ? 'tamper-evident blackout bag' : 'eco mesh bag'} separately.
              </p>
              <button onClick={() => { setOpen(false); }}
                className={cn(buttonVariants({ size: 'lg' }), 'bg-eco hover:bg-eco-light text-white mt-2')}>
                Done
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-5 mt-6">
              {/* Device summary */}
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <p className="font-semibold text-gray-900 text-sm leading-snug">{device.product_title}</p>
                <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                  <span>Bought: {purchaseFmt}</span>
                  <span>·</span>
                  <span className="capitalize">{device.lifetime_status}</span>
                  <span>·</span>
                  <span>{device.bag_type === 'blackout' ? '🔒 Blackout bag' : '🌿 Eco mesh'}</span>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-gray-400">Your trade-in value</span>
                  <span className="font-bold text-eco text-lg">{value}</span>
                </div>
              </div>

              {/* Address */}
              <div className="flex flex-col gap-2">
                <label className="text-xs text-gray-500 font-medium flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> Pickup address
                </label>
                <textarea rows={3} value={address} onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-eco/40 resize-none" />
              </div>

              {/* Date */}
              <div className="flex flex-col gap-2">
                <label className="text-xs text-gray-500 font-medium flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> Preferred pickup date (optional)
                </label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-eco/40" />
              </div>

              <button onClick={handleConfirm} disabled={submitting || !address.trim()}
                className={cn(buttonVariants({ size: 'lg' }), 'bg-eco hover:bg-eco-light text-white w-full font-bold text-base disabled:opacity-40')}>
                {submitting ? 'Confirming…' : `Confirm — Save ${value} on this order`}
                {!submitting && <Recycle className="w-4 h-4 ml-2" />}
              </button>
              <p className="text-center text-xs text-gray-400">
                Pickup is free. Your data is wiped before recycling.
              </p>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
