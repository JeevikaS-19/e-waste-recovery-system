import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ArrowRight, ChevronDown, Recycle, Shield, Zap } from 'lucide-react';

function DeviceMockupCard() {
  return (
    <div className="relative w-[320px] mx-auto">
      <div className="absolute inset-0 bg-eco/25 rounded-3xl blur-3xl scale-110" />
      <div className="relative glass rounded-3xl p-6 flex flex-col gap-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-white/40 uppercase tracking-widest font-medium">Amazon Order</span>
          <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-[11px] font-semibold border border-red-500/25">
            Overdue
          </span>
        </div>
        <div>
          <p className="font-heading font-semibold text-white text-sm leading-snug">
            Samsung Galaxy M32
          </p>
          <p className="text-white/40 text-xs mt-0.5">Purchased: Mar 2021 · 4 yrs 1 mo old</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-white/50">Lifetime used</span>
            <span className="text-red-400 font-bold">133%</span>
          </div>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full w-full rounded-full bg-gradient-to-r from-red-600 to-red-400" />
          </div>
          <p className="text-[11px] text-red-400/70">Past expected end of life</p>
        </div>
        <div className="bg-eco/15 border border-eco/25 rounded-xl p-3 flex items-center justify-between">
          <div>
            <p className="text-[11px] text-white/50">Estimated value</p>
            <p className="font-heading font-bold text-eco-light text-2xl">₹650</p>
          </div>
          <Recycle className="w-7 h-7 text-eco-light" />
        </div>
        <button className="w-full bg-eco hover:bg-eco-light transition-colors text-white text-sm font-semibold py-2.5 rounded-xl">
          Recycle Now — Save ₹650
        </button>
      </div>
      <div className="absolute -bottom-4 -right-4 w-[280px] glass rounded-3xl h-28 -z-10" />
    </div>
  );
}

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#020804] via-[#071008] to-[#020804]" />
      <div className="absolute right-[8%] top-[25%] w-[600px] h-[600px] bg-eco/15 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute left-[15%] bottom-[15%] w-[300px] h-[300px] bg-eco-light/8 rounded-full blur-[90px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-6 pt-28 pb-20 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center w-full">
        {/* Copy */}
        <div className="flex flex-col gap-6 animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-eco/40 bg-eco/10 w-fit">
            <span className="w-2 h-2 rounded-full bg-eco-light animate-pulse" />
            <span className="text-sm text-eco-light font-medium">Sustainability meets smart savings</span>
          </div>
          <h1 className="font-heading text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight text-white">
            Turn aging<br />
            <span className="bg-gradient-to-r from-eco-light to-[#A5D6A7] bg-clip-text text-transparent">
              electronics
            </span>{' '}
            into<br />real rupees.
          </h1>
          <p className="text-lg text-white/55 leading-relaxed max-w-md">
            EcoLoop connects to your Amazon or Flipkart account, detects devices nearing
            end-of-life, and rewards you with ₹ credit at checkout — automatically.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link href="/checkout"
              className={cn(buttonVariants({ size: 'lg' }), 'bg-eco hover:bg-eco-light text-white gap-2 animate-glow font-semibold')}>
              See the demo <ArrowRight className="w-4 h-4" />
            </Link>
            <a href="#how-it-works"
              className={cn(buttonVariants({ size: 'lg', variant: 'outline' }), 'border-white/20 text-white/70 hover:text-white hover:bg-white/8 hover:border-white/40')}>
              How it works <ChevronDown className="w-4 h-4 ml-1" />
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-6 pt-2 text-sm text-white/40">
            <span className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-eco" /> Data-safe pickup</span>
            <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-eco" /> 48-hr collection</span>
            <span className="flex items-center gap-1.5"><Recycle className="w-3.5 h-3.5 text-eco" /> Certified recycling</span>
          </div>
        </div>

        {/* Mockup */}
        <div className="flex justify-center lg:justify-end animate-float">
          <DeviceMockupCard />
        </div>
      </div>
    </section>
  );
}
