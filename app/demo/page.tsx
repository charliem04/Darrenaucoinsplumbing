import type { Metadata } from "next";
import { client } from "@/client.config";
import { About } from "@/components/About";
import { BookingBand } from "@/components/BookingBand";
import { CallCardProvider } from "@/components/CallCard";
import { Contact } from "@/components/Contact";
import { DemoRoot } from "@/components/demo/DemoRoot";
import { DemoHero } from "@/components/demo/HeroVariants";
import { DemoNav } from "@/components/demo/NavVariants";
import { FaqList } from "@/components/FaqList";
import { Footer } from "@/components/Footer";
import { Pipe } from "@/components/Pipe";
import { Services } from "@/components/Services";
import { Testimonials } from "@/components/Testimonials";
import { TrustStrip } from "@/components/TrustStrip";

/**
 * Design options — the home page with the nav, hero and ambient motion
 * switchable from a floating panel (lib/demo.tsx). Not linked from the
 * site, kept out of search, and no JSON-LD: it is a review tool, not a
 * page. Delete app/demo, components/demo and lib/demo.tsx once the
 * client has picked.
 */
export const metadata: Metadata = {
  title: `Design options | ${client.businessName}`,
  robots: { index: false, follow: false },
  alternates: { canonical: "/demo/" },
};

export default function Demo() {
  return (
    <CallCardProvider>
      <DemoRoot>
        <DemoNav />
        <Pipe />
        <main id="main">
          <DemoHero />
          <TrustStrip />
          <Services />
          <About />
          <Testimonials />
          <FaqList />
          <BookingBand />
          <Contact />
        </main>
        <Footer />
      </DemoRoot>
    </CallCardProvider>
  );
}
