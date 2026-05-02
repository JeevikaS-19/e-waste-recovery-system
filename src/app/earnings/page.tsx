import type { Metadata } from 'next';
import ComingSoon from '@/components/ComingSoon';

export const metadata: Metadata = { title: 'Earnings — EcoLoop' };

export default function EarningsPage() {
  return (
    <ComingSoon
      phase="Phase 7 — Coming soon"
      title="Your Recycling Earnings"
      description="Track your total earned, pending, and redeemed rupee credits across all platforms. View your full recycling transaction history and earnings by month."
    />
  );
}
