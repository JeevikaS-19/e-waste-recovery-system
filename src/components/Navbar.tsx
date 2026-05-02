'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Leaf, Menu, X } from 'lucide-react';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  return (
    <nav
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-black/60 backdrop-blur-2xl border-b border-white/10' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-heading font-bold text-lg text-white">
          <span className="w-8 h-8 rounded-lg bg-eco flex items-center justify-center">
            <Leaf className="w-4 h-4 text-white" />
          </span>
          EcoLoop
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8 text-sm text-white/60">
          <Link href="#how-it-works" className="hover:text-white transition-colors">How it works</Link>
          <Link href="/dashboard"    className="hover:text-white transition-colors">Dashboard</Link>
          <Link href="/earnings"     className="hover:text-white transition-colors">Earnings</Link>
        </div>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-3">
          <Link href="/dashboard"
            className={cn(buttonVariants({ variant: 'ghost' }), 'text-white/70 hover:text-white hover:bg-white/10')}>
            Sign in
          </Link>
          <Link href="/checkout"
            className={cn(buttonVariants(), 'bg-eco hover:bg-eco-light text-white font-semibold')}>
            See demo
          </Link>
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden text-white/60 hover:text-white" onClick={() => setOpen(!open)}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-black/90 backdrop-blur-2xl border-t border-white/10 px-6 py-5 flex flex-col gap-4 text-sm">
          {['#how-it-works', '/dashboard', '/earnings'].map((href, i) => (
            <Link key={href} href={href} className="text-white/70 hover:text-white transition-colors"
              onClick={() => setOpen(false)}>
              {['How it works', 'Dashboard', 'Earnings'][i]}
            </Link>
          ))}
          <Link href="/checkout"
            className={cn(buttonVariants(), 'bg-eco hover:bg-eco-light text-white w-full mt-1 justify-center')}
            onClick={() => setOpen(false)}>
            See demo
          </Link>
        </div>
      )}
    </nav>
  );
}
