import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Construction, ArrowLeft } from 'lucide-react';

interface ComingSoonProps {
  title: string;
  description: string;
  phase: string;
}

function ComingSoon({ title, description, phase }: ComingSoonProps) {
  return (
    <main className="min-h-screen bg-[#060f07] flex items-center justify-center px-6">
      <div className="text-center flex flex-col items-center gap-6 max-w-md">
        <div className="w-16 h-16 rounded-2xl bg-eco/15 border border-eco/30 flex items-center justify-center">
          <Construction className="w-8 h-8 text-eco-light" />
        </div>
        <div>
          <p className="text-eco text-xs font-semibold uppercase tracking-[0.2em] mb-2">{phase}</p>
          <h1 className="font-heading text-3xl font-bold text-white">{title}</h1>
          <p className="text-white/50 mt-3 leading-relaxed">{description}</p>
        </div>
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: 'outline' }),
            'border-white/20 text-white/70 hover:text-white hover:bg-white/8 gap-2',
          )}
        >
          <ArrowLeft className="w-4 h-4" /> Back to home
        </Link>
      </div>
    </main>
  );
}

export default ComingSoon;
