// BagSelector — explains which bag type is assigned for a recycling request.
// Shows both bag types; highlights the assigned one.
// From CLAUDE.md: simple enough for a non-technical investor audience.

import { Lock, Leaf, CheckCircle } from 'lucide-react';
import type { BagType } from '@/types/index';

interface BagSelectorProps {
  assigned: BagType;
}

const BAGS = [
  {
    id: 'blackout' as BagType,
    icon: Lock,
    name: 'Tamper-Evident Blackout Bag',
    emoji: '🔒',
    copy: 'Opaque and sealed. Your data is protected from the moment of pickup to certified wipe.',
    forDevices: 'Phones · Laptops · Tablets · Cameras · Smartwatches',
    activeColors: 'border-slate-400/50 bg-slate-700/20',
    iconColors: 'bg-slate-600/30 text-slate-300',
    textColor: 'text-slate-200',
    dimColors: 'border-white/8 bg-white/3 opacity-40',
  },
  {
    id: 'ecomesh' as BagType,
    icon: Leaf,
    name: 'Eco Mesh Bag',
    emoji: '🌿',
    copy: 'Breathable and reusable. No data risk — ventilated for safe transit and greener logistics.',
    forDevices: 'Fans · Mixers · Toasters · Cables · Lamps',
    activeColors: 'border-eco/50 bg-eco/10',
    iconColors: 'bg-eco/20 text-eco-light',
    textColor: 'text-eco-light',
    dimColors: 'border-white/8 bg-white/3 opacity-40',
  },
];

export default function BagSelector({ assigned }: BagSelectorProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[11px] text-white/40 uppercase tracking-widest font-medium">Bag assigned</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {BAGS.map((bag) => {
          const Icon = bag.icon;
          const isActive = bag.id === assigned;
          return (
            <div
              key={bag.id}
              className={`rounded-xl border p-4 flex flex-col gap-3 transition-all ${
                isActive ? bag.activeColors : bag.dimColors
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${isActive ? bag.iconColors : 'bg-white/5 text-white/20'}`}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
                {isActive && <CheckCircle className="w-4 h-4 text-eco-light" />}
              </div>
              <div>
                <p className={`text-sm font-semibold ${isActive ? bag.textColor : 'text-white/20'}`}>
                  {bag.name}
                </p>
                {isActive && (
                  <>
                    <p className="text-xs text-white/50 mt-1 leading-relaxed">{bag.copy}</p>
                    <p className="text-[11px] text-white/30 mt-2">{bag.forDevices}</p>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
