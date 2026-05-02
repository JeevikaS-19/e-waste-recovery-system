'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/utils/supabase/client';
import DeviceCard from '@/components/DeviceCard';
import PlatformConnector from '@/components/PlatformConnector';
import { formatPaise } from '@/lib/recycling-value';
import { Leaf, LogIn } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Device, Platform } from '@/types/index';
import type { User } from '@supabase/supabase-js';

type FilterTab = 'all' | 'flagged' | 'overdue';

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [devices, setDevices] = useState<(Device & { lifetime_label?: string })[]>([]);
  const [connected, setConnected] = useState<Platform[]>([]);
  const [connecting, setConnecting] = useState<Platform | null>(null);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [devicesLoading, setDevicesLoading] = useState(false);

  // Auth check
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setLoading(false);
    });
  }, []);

  // Fetch devices
  const fetchDevices = useCallback(async () => {
    setDevicesLoading(true);
    try {
      const [devRes, connRes] = await Promise.all([
        fetch('/api/devices'),
        fetch('/api/connect', { method: 'GET' }).catch(() => null),
      ]);
      const { data } = await devRes.json();
      setDevices(data ?? []);

      // Derive connected platforms from device list
      const platforms = [...new Set((data ?? []).map((d: Device) => d.platform))] as Platform[];
      setConnected(platforms);
    } finally {
      setDevicesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) fetchDevices();
  }, [user, fetchDevices]);

  // Connect a platform
  const handleConnect = async (platform: Platform) => {
    setConnecting(platform);
    try {
      await fetch('/api/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform }),
      });
      await fetchDevices();
    } finally {
      setConnecting(null);
    }
  };

  // Filter logic
  const filtered = devices.filter((d) => {
    if (filter === 'flagged') return d.lifetime_status === 'nearing' || d.lifetime_status === 'overdue';
    if (filter === 'overdue') return d.lifetime_status === 'overdue';
    return true;
  });

  const flaggedCount = devices.filter((d) => d.lifetime_status !== 'ok').length;
  const overdueCount = devices.filter((d) => d.lifetime_status === 'overdue').length;
  const totalValue = devices.reduce((sum, d) => sum + d.estimated_value_paise, 0);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#060f07] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-eco border-t-transparent animate-spin" />
      </main>
    );
  }

  if (!user) return <SignInPrompt />;

  return (
    <main className="min-h-screen bg-[#060f07] pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-6 flex flex-col gap-8">

        {/* Header */}
        <div>
          <p className="text-eco text-xs font-semibold uppercase tracking-widest mb-1">Dashboard</p>
          <h1 className="font-heading text-3xl font-bold text-white">Your Devices</h1>
          <p className="text-white/45 mt-1">Track end-of-life status and schedule recycling pickups.</p>
        </div>

        {/* Platform connector */}
        <PlatformConnector connected={connected} connecting={connecting} onConnect={handleConnect} />

        {/* Stats */}
        {devices.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total devices',   value: devices.length,             color: 'text-white' },
              { label: 'Flagged',         value: flaggedCount,               color: 'text-orange-400' },
              { label: 'Overdue',         value: overdueCount,               color: 'text-red-400' },
              { label: 'Potential value', value: formatPaise(totalValue),    color: 'text-eco-light' },
            ].map((stat) => (
              <div key={stat.label} className="glass rounded-xl p-4">
                <p className="text-[11px] text-white/40 uppercase tracking-widest">{stat.label}</p>
                <p className={`font-heading font-bold text-2xl mt-1 ${stat.color}`}>{stat.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Filter tabs */}
        {devices.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {([['all', `All (${devices.length})`], ['flagged', `Flagged (${flaggedCount})`], ['overdue', `Overdue (${overdueCount})`]] as [FilterTab, string][]).map(([tab, label]) => (
              <button key={tab} onClick={() => setFilter(tab)}
                className={cn(
                  'text-xs font-semibold px-4 py-1.5 rounded-full border transition-all',
                  filter === tab
                    ? 'bg-eco text-white border-eco'
                    : 'border-white/15 text-white/50 hover:text-white hover:border-white/30',
                )}>
                {label}
              </button>
            ))}
          </div>
        )}

        {/* Device grid */}
        {devicesLoading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 rounded-full border-2 border-eco border-t-transparent animate-spin" />
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((device) => (
              <DeviceCard key={device.id} device={device} onRecycled={fetchDevices} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-eco/10 border border-eco/20 flex items-center justify-center">
              <Leaf className="w-8 h-8 text-eco/50" />
            </div>
            <p className="font-heading text-lg font-semibold text-white/60">
              {devices.length === 0 ? 'No devices yet' : 'No devices match this filter'}
            </p>
            <p className="text-white/35 text-sm max-w-xs">
              {devices.length === 0
                ? 'Connect an Amazon or Flipkart account above to load your order history.'
                : 'Try switching to "All" to see all your devices.'}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

function SignInPrompt() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const supabase = createClient();
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) { setError(err.message); setLoading(false); }
    else window.location.reload();
  };

  return (
    <main className="min-h-screen bg-[#060f07] flex items-center justify-center px-6">
      <div className="glass rounded-3xl p-8 w-full max-w-md flex flex-col gap-6">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl bg-eco/20 border border-eco/30 flex items-center justify-center mx-auto mb-4">
            <LogIn className="w-6 h-6 text-eco-light" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-white">Sign in to EcoLoop</h1>
          <p className="text-white/45 text-sm mt-1">Use a demo account to explore the dashboard</p>
        </div>

        <form onSubmit={handleSignIn} className="flex flex-col gap-4">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required
            className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-eco/50" />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required
            className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-eco/50" />
          {error && <p className="text-red-400 text-xs">{error}</p>}
          <button type="submit" disabled={loading}
            className={cn(buttonVariants({ size: 'lg' }), 'bg-eco hover:bg-eco-light text-white font-semibold w-full disabled:opacity-50')}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="border-t border-white/10 pt-4">
          <p className="text-[11px] text-white/30 text-center mb-3 uppercase tracking-widest">Demo accounts</p>
          <div className="flex flex-col gap-2 text-xs text-white/50">
            {[['arjun@demo.com', 'Best for checkout demo — 1 overdue mobile'],
              ['priya@demo.com', 'Mix of all statuses + active pickup'],
              ['meera@demo.com', 'No flagged devices — clean state']].map(([em, desc]) => (
              <button key={em} onClick={() => { setEmail(em); setPassword('Demo1234!'); }}
                className="text-left glass rounded-lg px-3 py-2 hover:border-eco/30 transition-colors">
                <span className="text-eco-light font-mono">{em}</span>
                <span className="text-white/30 ml-2">/ Demo1234!</span>
                <br /><span className="text-[10px] text-white/30">{desc}</span>
              </button>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-white/10 text-center">
            <p className="text-[11px] text-white/30">First time here?</p>
            <a href="/setup"
              className={cn(buttonVariants({ size: 'sm' }), 'bg-white/10 hover:bg-white/15 text-white/70 hover:text-white border-0 mt-2 text-xs')}>
              → Create demo accounts in one click
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
