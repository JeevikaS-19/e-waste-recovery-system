'use client';

import { ShoppingCart, Zap, Package } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Platform } from '@/types/index';

interface PlatformTile {
  id: Platform;
  name: string;
  icon: React.ElementType;
  accent: string;
  border: string;
  bg: string;
}

const PLATFORMS: PlatformTile[] = [
  { id: 'amazon',   name: 'Amazon',   icon: ShoppingCart, accent: 'text-orange-300', border: 'border-orange-500/30', bg: 'bg-orange-500/10' },
  { id: 'flipkart', name: 'Flipkart', icon: Zap,          accent: 'text-blue-300',   border: 'border-blue-500/30',   bg: 'bg-blue-500/10'   },
  { id: 'swiggy',   name: 'Swiggy',   icon: Package,      accent: 'text-red-300',    border: 'border-red-500/30',    bg: 'bg-red-500/10'    },
];

interface PlatformConnectorProps {
  connected: Platform[];
  connecting: Platform | null;
  onConnect: (platform: Platform) => void;
}

export default function PlatformConnector({ connected, connecting, onConnect }: PlatformConnectorProps) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-white/40 uppercase tracking-widest font-medium">Connected Platforms</p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {PLATFORMS.map((p) => {
          const Icon = p.icon;
          const isConnected = connected.includes(p.id);
          const isConnecting = connecting === p.id;

          return (
            <div key={p.id} className={`glass rounded-2xl p-4 flex items-center justify-between gap-3 border ${isConnected ? p.border : 'border-white/10'}`}>
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isConnected ? p.bg : 'bg-white/5'}`}>
                  <Icon className={`w-4.5 h-4.5 ${isConnected ? p.accent : 'text-white/30'}`} />
                </div>
                <div>
                  <p className={`text-sm font-semibold ${isConnected ? 'text-white' : 'text-white/50'}`}>{p.name}</p>
                  <p className={`text-[11px] ${isConnected ? p.accent : 'text-white/30'}`}>
                    {isConnected ? 'Connected' : 'Not connected'}
                  </p>
                </div>
              </div>

              {!isConnected && (
                <button
                  onClick={() => onConnect(p.id)}
                  disabled={isConnecting}
                  className={cn(buttonVariants({ size: 'sm' }), 'text-xs shrink-0 bg-white/10 hover:bg-white/20 text-white/70 hover:text-white border-0 disabled:opacity-40')}
                >
                  {isConnecting ? '…' : 'Connect'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
