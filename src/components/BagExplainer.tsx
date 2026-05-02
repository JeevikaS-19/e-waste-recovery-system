import { Lock, Leaf } from 'lucide-react';

const BAGS = [
  {
    icon: Lock,
    label: 'Smart Devices',
    bag: 'Tamper-Evident Blackout Bag',
    color: 'text-slate-300',
    border: 'border-slate-500/30',
    bg: 'bg-slate-500/8',
    iconBg: 'bg-slate-600/20 border-slate-500/30',
    examples: ['Smartphones', 'Laptops', 'Tablets', 'Cameras', 'Smartwatches'],
    copy: 'Opaque, sealed, and tamper-evident. Your data stays protected from pickup to certified wipe.',
    badge: 'bg-slate-600/30 text-slate-300 border-slate-500/30',
    badgeLabel: 'Data-safe',
  },
  {
    icon: Leaf,
    label: 'Dumb Electronics',
    bag: 'Eco Mesh Bag',
    color: 'text-eco-light',
    border: 'border-eco/30',
    bg: 'bg-eco/8',
    iconBg: 'bg-eco/15 border-eco/30',
    examples: ['Fans', 'Mixers', 'Toasters', 'Kettles', 'Cables & lamps'],
    copy: 'Breathable, reusable mesh. No data risk — ventilated for safe transit and greener logistics.',
    badge: 'bg-eco/20 text-eco-light border-eco/30',
    badgeLabel: 'Zero data risk',
  },
];

export default function BagExplainer() {
  return (
    <section className="py-24 relative">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-eco/3 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-14">
          <p className="text-eco text-xs font-semibold uppercase tracking-[0.2em] mb-3">Safe recycling</p>
          <h2 className="font-heading text-4xl font-bold text-white">The right bag for every device</h2>
          <p className="text-white/45 mt-3 max-w-lg mx-auto text-lg">
            We automatically assign the correct packaging based on whether your device holds personal data.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {BAGS.map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.bag} className={`glass rounded-3xl p-8 flex flex-col gap-5 border ${b.border} hover:scale-[1.02] transition-transform`}>
                <div className="flex items-start justify-between">
                  <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center ${b.iconBg}`}>
                    <Icon className={`w-7 h-7 ${b.color}`} />
                  </div>
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${b.badge}`}>
                    {b.badgeLabel}
                  </span>
                </div>

                <div>
                  <p className="text-white/45 text-xs font-medium uppercase tracking-widest mb-1">{b.label}</p>
                  <h3 className={`font-heading text-xl font-bold ${b.color}`}>{b.bag}</h3>
                  <p className="text-white/50 text-sm leading-relaxed mt-2">{b.copy}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {b.examples.map((ex) => (
                    <span key={ex} className="text-xs text-white/40 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10">
                      {ex}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
