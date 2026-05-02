import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'EcoLoop — Recycle electronics, earn real rupees',
  description:
    'EcoLoop connects to your purchase history, flags aging devices, and rewards you with rupee credit when you recycle at checkout.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#060f07] text-white min-h-screen">
        <Navbar />
        {children}
      </body>
    </html>
  );
}

