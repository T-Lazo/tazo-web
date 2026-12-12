import Hero from "@/components/Hero";
import Journey from "@/components/Journey";
import JumpNav from "@/components/JumpNav";
import LogoMark from "@/components/LogoMark";
import TabbedInterface from "@/components/TabbedInterface";
import { TABS_SECTION_ID } from "@/data/tabs";

export default function Home() {
  return (
    <main className="min-h-screen">
      <LogoMark />
      <JumpNav />
      <Hero />
      <Journey />
      {/* Rises smoothly as the journey unpins; the soft top edge keeps the seam subtle.
          At least a full screen tall so short tabs (e.g. Socials) fill the viewport. */}
      <div
        id={TABS_SECTION_ID}
        className="relative z-30 min-h-[100svh] bg-canvas before:pointer-events-none before:absolute before:inset-x-0 before:-top-20 before:h-20 before:bg-gradient-to-b before:from-transparent before:to-canvas"
      >
        <TabbedInterface />
      </div>
    </main>
  );
}
