import { useEffect } from 'react';
import { AspireInvitation } from '@/components/home/AspireInvitation';
import { TechBackground } from '@/components/timeline/TechBackground';
import { TimelineProgress } from '@/components/timeline/TimelineProgress';
import { TopNavBar } from '@/components/timeline/TopNavBar';
import { TimelineHero } from '@/components/timeline/TimelineHero';

import { AspireCtaBanner } from '@/components/timeline/AspireCtaBanner';
import { SocialSection } from '@/components/timeline/SocialSection';

import { TestimonialsSection } from '@/components/timeline/TestimonialsSection';
import { FinalCTASection } from '@/components/timeline/FinalCTASection';
import { ResourceUnlockCard } from '@/components/email/ResourceUnlockCard';

import { Footer } from '@/components/timeline/Footer';
import { BackToTopButton } from '@/components/timeline/BackToTopButton';
import { useSEO } from '@/hooks/useSEO';
import { Link } from 'react-router-dom';
import { decemberHighlights } from '@/data/decemberGallery';

const Index = () => {
  useSEO({
    title: 'Black Tech Street | Rebirthing Historic Black Wall Street',
    description: "Explore Black Tech Street's journey rebirthing Historic Black Wall Street as a world-class AI innovation economy in Greenwood, Tulsa.",
    canonical: 'https://blacktechstreet.ai/',
  });

  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'organization-jsonld';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Black Tech Street',
      url: 'https://blacktechstreet.ai',
      logo: 'https://blacktechstreet.ai/bts-logo.png',
      description:
        'Black Tech Street is rebirthing Historic Black Wall Street as a world-class AI innovation economy in Greenwood, Tulsa, Oklahoma.',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '609 East Pine St',
        addressLocality: 'Tulsa',
        addressRegion: 'OK',
        postalCode: '74106',
        addressCountry: 'US',
      },
      openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '17:00' }],
      sameAs: ['https://x.com/BlackTechStreet'],
    });
    document.getElementById('organization-jsonld')?.remove();
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, []);


  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Tech background with matrix effect */}
      <TechBackground isVisible={true} />
      
      {/* Fixed navigation bar */}
      <TopNavBar variant="home" />
      
      {/* Scroll progress bar */}
      <TimelineProgress />

      {/* Hero section (unchanged Matrix-style) */}
      <TimelineHero />

      {/* ASPIRE March CTA */}
      <AspireCtaBanner />

      {/* Time-limited research spotlight (hides itself after its end date) */}

      {/* Main content */}
      <main className="relative z-10 px-5 pb-20 max-w-5xl mx-auto">
        <section className="py-14" aria-labelledby="december-photos-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div><h2 id="december-photos-heading" className="font-display text-2xl sm:text-3xl font-bold">ASPIRE AI Workshop in action</h2><p className="mt-2 text-muted-foreground">December 5, 2026 · Learning, collaboration, and celebration.</p></div>
            <Link to="/aspiredec5gallery" className="text-primary font-medium underline underline-offset-4">View all 100 photos</Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {decemberHighlights.map((photo, index) => <figure key={photo.id} className="overflow-hidden rounded-xl border border-border bg-card/60">
              <Link to="/aspiredec5gallery" aria-label={`View December 5 ${['group photo', 'collaboration photos', 'training photos'][index]}`}><img src={photo.url} alt={photo.alt} loading="lazy" className="aspect-[3/2] w-full object-cover" /></Link>
              <figcaption className="p-4 text-sm font-medium">{['Celebrating together', 'Learning with each other', 'Hands-on AI training'][index]}</figcaption>
            </figure>)}
          </div>
        </section>
        {/* Testimonials */}
        <TestimonialsSection />

        {/* Free guide email capture */}
        <ResourceUnlockCard />

        {/* Social section with Instagram */}
        <SocialSection />
      </main>


      {/* Final CTA */}
      <FinalCTASection />

      {/* Enhanced Footer */}
      <div className="relative z-10 px-5 max-w-5xl mx-auto">
        <Footer />
      </div>

      {/* Back to top button */}
      <BackToTopButton />
      <AspireInvitation />
    </div>
  );
};

export default Index;
