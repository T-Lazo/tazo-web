import AtmosphericBackdrop from "@/components/AtmosphericBackdrop";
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
        className="relative z-30 min-h-[100svh] bg-canvas"
      >
        {/* Taller, eased top curtain so Journey dissolves cleanly before the tab bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-40 h-40"
          style={{
            backgroundImage:
              "linear-gradient(to bottom, transparent 0%, rgba(13, 26, 20, 0.25) 35%, rgba(13, 26, 20, 0.72) 72%, var(--color-canvas) 100%)",
          }}
        />
        <AtmosphericBackdrop />
        <div className="relative z-10">
          <TabbedInterface />
        </div>
      </div>
    </main>
  );
}
