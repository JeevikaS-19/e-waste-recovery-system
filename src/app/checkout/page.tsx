'use client';

import { useState, useEffect } from 'react';
import CheckoutBanner from '@/components/CheckoutBanner';
import { formatPaise } from '@/lib/recycling-value';
import { createClient } from '@/utils/supabase/client';
import { MapPin, CreditCard, ShieldCheck, ChevronRight, Leaf, Package } from 'lucide-react';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';
import type { Device } from '@/types/index';

// Mock cart — realistic Indian products
const CART_ITEMS = [
  { id: 1, name: 'Noise ColorFit Pro 4 Smartwatch', detail: 'Jet Black, Bluetooth Calling', price: 199900, qty: 1, img: '⌚' },
  { id: 2, name: 'USB-C Charging Cable (2-Pack, 2m)', detail: 'Fast Charge, Nylon Braided', price: 29900, qty: 1, img: '🔌' },
];
const SUBTOTAL = CART_ITEMS.reduce((s, i) => s + i.price * i.qty, 0);

const DEMO_ADDRESS = {
  name: 'Arjun Mehta',
  line1: '7, Andheri West',
  city: 'Mumbai, Maharashtra 400053',
  phone: '+91 98765 43210',
};

const PAYMENT = { label: 'HDFC Credit Card', detail: 'ending in ****4321', icon: '💳' };

export default function CheckoutPage() {
  const [flaggedDevice, setFlaggedDevice] = useState<(Device & { lifetime_label?: string }) | null>(null);
  const [tradeInValue, setTradeInValue] = useState<number>(0);
  const [tradeInDone, setTradeInDone] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  // Check auth + fetch most flagged device
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      setLoggedIn(true);
      const res = await fetch('/api/devices');
      const { data: devices } = await res.json();
      if (!devices) return;
      // Pick the most overdue / highest-value flagged device
      const flagged = (devices as (Device & { lifetime_label?: string })[])
        .filter((d) => d.lifetime_status !== 'ok')
        .sort((a, b) => b.estimated_value_paise - a.estimated_value_paise);
      if (flagged.length > 0) setFlaggedDevice(flagged[0]);
    });
  }, []);

  const handleTradeInConfirmed = (valuePaise: number) => {
    setTradeInValue(valuePaise);
    setTradeInDone(true);
  };

  const total = SUBTOTAL - tradeInValue;

  if (orderPlaced) return <OrderConfirmation tradeInValue={tradeInValue} total={total} />;

  return (
    <main className="min-h-screen bg-[#f3f3f3] pt-16">
      {/* Amazon-style top bar */}
      <div className="bg-[#131921] border-b border-[#3a4553] px-6 py-3 flex items-center gap-3">
        <span className="font-heading font-bold text-white text-xl tracking-tight">amazon</span>
        <span className="text-gray-400 text-sm ml-1">checkout</span>
        <ShieldCheck className="w-4 h-4 text-gray-400 ml-auto" />
        <span className="text-gray-400 text-xs">Secure checkout</span>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 items-start">

        {/* ── LEFT: Checkout steps ── */}
        <div className="flex flex-col gap-4">

          {/* Step 1: Delivery address */}
          <div className="bg-white rounded-lg border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-bold text-gray-900 text-base flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#FF9900] text-white text-xs font-bold flex items-center justify-center">1</span>
                Delivery address
              </h2>
              <button className="text-xs text-[#007185] hover:text-[#c45500] hover:underline flex items-center gap-0.5">
                Change <ChevronRight className="w-3 h-3" />
              </button>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
              <div className="text-sm text-gray-700">
                <p className="font-semibold text-gray-900">{DEMO_ADDRESS.name}</p>
                <p>{DEMO_ADDRESS.line1}</p>
                <p>{DEMO_ADDRESS.city}</p>
                <p className="text-gray-400 mt-0.5">{DEMO_ADDRESS.phone}</p>
              </div>
            </div>
          </div>

          {/* Step 2: Payment */}
          <div className="bg-white rounded-lg border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-bold text-gray-900 text-base flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#FF9900] text-white text-xs font-bold flex items-center justify-center">2</span>
                Payment method
              </h2>
              <button className="text-xs text-[#007185] hover:text-[#c45500] hover:underline flex items-center gap-0.5">
                Change <ChevronRight className="w-3 h-3" />
              </button>
            </div>
            <div className="flex items-center gap-3">
              <CreditCard className="w-4 h-4 text-gray-400 shrink-0" />
              <div className="text-sm">
                <p className="font-semibold text-gray-900">{PAYMENT.label}</p>
                <p className="text-gray-500 text-xs">{PAYMENT.detail}</p>
              </div>
            </div>
          </div>

          {/* Step 3: EcoLoop banner (only when logged in + has flagged device + not yet done) */}
          {loggedIn && flaggedDevice && !tradeInDone && (
            <CheckoutBanner device={flaggedDevice} onTradeInConfirmed={handleTradeInConfirmed} />
          )}

          {/* Trade-in confirmed toast */}
          {tradeInDone && (
            <div className="rounded-lg border border-eco/50 bg-eco/8 p-4 flex items-center gap-3">
              <Leaf className="w-5 h-5 text-eco shrink-0" />
              <div>
                <p className="text-sm font-semibold text-eco">
                  EcoLoop trade-in added — saving {formatPaise(tradeInValue)}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">Pickup will be scheduled separately after your order.</p>
              </div>
            </div>
          )}

          {/* Not logged in hint */}
          {!loggedIn && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-center gap-3">
              <Leaf className="w-5 h-5 text-eco shrink-0" />
              <div className="text-sm">
                <p className="font-semibold text-gray-900">Have old electronics? Save money on this order.</p>
                <p className="text-gray-500">
                  <a href="/dashboard" className="text-[#007185] hover:underline">Sign in to EcoLoop</a>
                  {' '}to see your trade-in options.
                </p>
              </div>
            </div>
          )}

          {/* Items in order */}
          <div className="bg-white rounded-lg border border-gray-200 p-5">
            <h2 className="font-heading font-bold text-gray-900 text-base flex items-center gap-2 mb-4">
              <span className="w-6 h-6 rounded-full bg-[#FF9900] text-white text-xs font-bold flex items-center justify-center">3</span>
              Items in your order
            </h2>
            <div className="flex flex-col gap-4">
              {CART_ITEMS.map((item) => (
                <div key={item.id} className="flex gap-4 items-start">
                  <div className="w-14 h-14 rounded-lg bg-gray-100 flex items-center justify-center text-2xl shrink-0">
                    {item.img}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 leading-snug">{item.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{item.detail}</p>
                    <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                      <Package className="w-3 h-3" /> Delivery: Tomorrow
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-gray-900">{formatPaise(item.price)}</p>
                    <p className="text-xs text-gray-400">Qty: {item.qty}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── RIGHT: Order summary ── */}
        <div className="flex flex-col gap-3 lg:sticky lg:top-20">
          <div className="bg-white rounded-lg border border-gray-200 p-5 flex flex-col gap-3">
            <button
              onClick={() => setOrderPlaced(true)}
              className="w-full bg-[#FF9900] hover:bg-[#e68900] text-gray-900 font-bold text-base py-3 rounded-full transition-colors shadow-sm"
            >
              Place your order
            </button>
            <p className="text-[11px] text-gray-400 text-center">
              By placing your order, you agree to EcoLoop&apos;s demo terms.
            </p>

            <div className="border-t border-gray-100 pt-3">
              <h3 className="font-bold text-gray-900 text-sm mb-3">Order Summary</h3>
              <div className="flex flex-col gap-1.5 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Items ({CART_ITEMS.length}):</span>
                  <span>{formatPaise(SUBTOTAL)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery:</span>
                  <span className="text-green-600 font-medium">FREE</span>
                </div>
                {tradeInDone && (
                  <div className="flex justify-between text-eco font-semibold">
                    <span className="flex items-center gap-1"><Leaf className="w-3.5 h-3.5" /> EcoLoop trade-in:</span>
                    <span>−{formatPaise(tradeInValue)}</span>
                  </div>
                )}
                <div className="border-t border-gray-200 pt-2 mt-1 flex justify-between">
                  <span className="font-bold text-gray-900 text-base">Order Total:</span>
                  <span className="font-bold text-red-600 text-base">{formatPaise(Math.max(total, 0))}</span>
                </div>
              </div>
            </div>

            {tradeInDone && (
              <div className="bg-eco/8 border border-eco/25 rounded-lg px-3 py-2 text-center">
                <p className="text-eco text-xs font-bold">
                  🌿 You&apos;re saving {formatPaise(tradeInValue)} with EcoLoop
                </p>
              </div>
            )}

            <div className="border-t border-gray-100 pt-3 flex items-center gap-2 text-xs text-gray-400">
              <ShieldCheck className="w-4 h-4 text-eco shrink-0" />
              <p>Safe and secure payment. EcoLoop pickup data is handled separately.</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function OrderConfirmation({ tradeInValue, total }: { tradeInValue: number; total: number }) {
  return (
    <main className="min-h-screen bg-[#f3f3f3] pt-16 flex items-center justify-center px-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-10 max-w-md w-full text-center flex flex-col items-center gap-5 shadow-sm">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
          <ShieldCheck className="w-8 h-8 text-green-600" />
        </div>
        <div>
          <p className="font-heading font-bold text-gray-900 text-2xl">Order placed!</p>
          <p className="text-gray-500 text-sm mt-2">
            You paid <span className="font-bold text-gray-900">{formatPaise(Math.max(total, 0))}</span>
            {tradeInValue > 0 && (
              <> — saving <span className="font-bold text-eco">{formatPaise(tradeInValue)}</span> with EcoLoop</>
            )}
          </p>
        </div>
        {tradeInValue > 0 && (
          <div className="bg-eco/8 border border-eco/25 rounded-xl px-5 py-4 w-full">
            <p className="text-eco font-semibold text-sm flex items-center justify-center gap-2">
              <Leaf className="w-4 h-4" /> EcoLoop pickup scheduled
            </p>
            <p className="text-gray-500 text-xs mt-1">
              We&apos;ll send your bag and assign a driver within 24 hours.
            </p>
          </div>
        )}
        <a href="/dashboard"
          className={cn(buttonVariants({ size: 'lg' }), 'bg-eco hover:bg-eco-light text-white font-semibold w-full')}>
          View your pickups →
        </a>
      </div>
    </main>
  );
}
