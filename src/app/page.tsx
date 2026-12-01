import { HeroSection } from '@/components/sections/HeroSection';
import { AboutSection } from '@/components/sections/AboutSection';
import { JourneySection } from '@/components/sections/JourneySection';
import { SectionShell } from '@/components/layout/SectionShell';

/**
 * Phase 3 progressive assembly:
 * - Section 1: HeroSection (complete)
 * - Section 2: AboutSection (complete)
 * - Section 3: JourneySection (complete)
 * - Sections 4–10: Stubs replaced one by one after your approval
 */
const REMAINING_STUBS = [
  { id: 'projects', label: '04 · Featured Projects (Next)' },
  { id: 'arsenal', label: '05 · Technical Arsenal (Pending)' },
  { id: 'writing', label: '09 · Technical Writing (Pending)' },
  { id: 'contact', label: '10 · Contact: Let’s Build (Pending)' },
] as const;

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <AboutSection />
      <JourneySection />

      {REMAINING_STUBS.map((stub) => (
        <section
          key={stub.id}
          id={stub.id}
          aria-label={stub.label}
          className="border-t border-[rgba(250,250,250,0.08)] py-28"
        >
          <SectionShell>
            <p className="font-mono text-xs tracking-[0.12em] text-muted uppercase">
              {stub.label}
            </p>
          </SectionShell>
        </section>
      ))}
    </>
  );
}