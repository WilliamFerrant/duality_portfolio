import { HeroSection } from "@/components/HeroSection";
import {
  AboutSection,
  ContactSection,
  ExpertiseSection,
  PhilosophySection,
  WorkSection,
} from "@/components/PortfolioSections";

export default function Home() {
  return (
    <main>
      <HeroSection />
      <PhilosophySection />
      <ExpertiseSection />
      <WorkSection />
      <AboutSection />
      <ContactSection />
    </main>
  );
}
