import LandingHero from "@/components/LandingHero";
import LandingExamples from "@/components/LandingExamples";
import LandingHowItWorks from "@/components/LandingHowItWorks";
import LandingFAQ from "@/components/LandingFAQ";
import LandingFooter from "@/components/LandingFooter";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-neutral-950 text-white">
      <LandingHero />
      <LandingExamples />
      <LandingHowItWorks />
      <LandingFAQ />
      <LandingFooter />
    </main>
  );
}
