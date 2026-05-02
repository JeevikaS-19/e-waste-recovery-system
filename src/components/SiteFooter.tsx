import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ArrowRight, Leaf } from 'lucide-react';

export default function SiteFooter() {
  return (
    <>
      {/* Final CTA */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-br from-eco/10 via-transparent to-eco/5 pointer-events-none" />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-eco/15 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative max-w-3xl mx-auto px-6 text-center flex flex-col items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-eco/20 border border-eco/30 flex items-center justify-center">
            <Leaf className="w-8 h-8 text-eco-light" />
          </div>
          <h2 className="font-heading text-4xl md:text-5xl font-bold text-white leading-tight">
            Ready to close<br />
            <span className="bg-gradient-to-r from-eco-light to-[#A5D6A7] bg-clip-text text-transparent">
              the loop?
            </span>
          </h2>
          <p className="text-white/50 text-lg max-w-lg">
            See how EcoLoop turns an Amazon checkout moment into a recycling opportunity — live demo, no sign-up needed.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 mt-2">
            <Link href="/checkout"
              className={cn(buttonVariants({ size: 'lg' }), 'bg-eco hover:bg-eco-light text-white gap-2 font-semibold animate-glow')}>
              Open demo checkout <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/dashboard"
              className={cn(buttonVariants({ size: 'lg', variant: 'outline' }), 'border-white/20 text-white/70 hover:text-white hover:bg-white/8')}>
              Go to dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/8 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-heading font-bold text-white">
            <span className="w-7 h-7 rounded-lg bg-eco flex items-center justify-center">
              <Leaf className="w-3.5 h-3.5 text-white" />
            </span>
            EcoLoop
          </div>
          <p className="text-xs text-white/30 text-center">
            ⚠️ Demo only — not a real service. No actual pickups, payments, or data access.
          </p>
          <div className="flex items-center gap-6 text-xs text-white/30">
            <Link href="/dashboard" className="hover:text-white/60 transition-colors">Dashboard</Link>
            <Link href="/checkout"  className="hover:text-white/60 transition-colors">Checkout</Link>
            <Link href="/earnings"  className="hover:text-white/60 transition-colors">Earnings</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
