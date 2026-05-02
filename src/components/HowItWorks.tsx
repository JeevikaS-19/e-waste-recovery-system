import { Plug, ScanSearch, PackageCheck, IndianRupee } from 'lucide-react';

const STEPS = [
  {
    icon: Plug,
    number: '01',
    title: 'Connect',
    description:
      'Link your Amazon or Flipkart account in one click. No passwords stored — read-only access only.',
    accent: 'text-sky-400',
    ring: 'border-sky-500/25 bg-sky-500/8',
  },
  {
    icon: ScanSearch,
    number: '02',
    title: 'Detect',
    description:
      'EcoLoop scans your order history and flags devices that have used 80%+ of their expected lifespan.',
    accent: 'text-amber-400',
    ring: 'border-amber-500/25 bg-amber-500/8',
  },
  {
    icon: PackageCheck,
    number: '03',
    title: 'Recycle',
    description:
      'Schedule a free doorstep pickup. We send the right bag — tamper-evident blackout for smart devices, eco mesh for the rest.',
    accent: 'text-eco-light',
    ring: 'border-eco/25 bg-eco/8',
  },
  {
    icon: IndianRupee,
    number: '04',
    title: 'Earn',
    description:
      'Once certified, your rupee credit lands automatically and can be redeemed on your next order.',
    accent: 'text-violet-400',
    ring: 'border-violet-500/25 bg-violet-500/8',
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-28 relative">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <p className="text-eco text-xs font-semibold uppercase tracking-[0.2em] mb-3">How it works</p>
          <h2 className="font-heading text-4xl font-bold text-white">Close the loop in 4 steps</h2>
          <p className="text-white/45 mt-3 max-w-lg mx-auto text-lg">
            From detection to rupees in your pocket — the entire flow takes under 5 minutes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="glass rounded-2xl p-6 flex flex-col gap-4 hover:border-white/20 transition-colors"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="flex items-center justify-between">
                  <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${step.ring}`}>
                    <Icon className={`w-5 h-5 ${step.accent}`} />
                  </div>
                  <span className="font-heading font-bold text-3xl text-white/10">{step.number}</span>
                </div>
                <div>
                  <h3 className={`font-heading font-bold text-lg ${step.accent}`}>{step.title}</h3>
                  <p className="text-white/50 text-sm leading-relaxed mt-2">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
