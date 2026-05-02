import HeroSection from '@/components/HeroSection';
import HowItWorks from '@/components/HowItWorks';
import BagExplainer from '@/components/BagExplainer';
import SiteFooter from '@/components/SiteFooter';

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <HowItWorks />
      <BagExplainer />
      <SiteFooter />
    </main>
  );
}
