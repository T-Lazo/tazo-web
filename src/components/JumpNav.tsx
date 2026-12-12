"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { ArrowUp } from "lucide-react";
import { useLenis } from "lenis/react";
import { useLoader } from "@/components/loader/Loader";
import Magnet from "@/components/bits/Magnet";
import { tabs, TABS_SECTION_ID, parseTabHash, type TabId } from "@/data/tabs";
import { clearUrlTab, setUrlTab, useActiveTab } from "@/hooks/useActiveTab";

export default function JumpNav() {
  const activeTab = useActiveTab();
  const lenis = useLenis();
  const { revealed } = useLoader();
  const reduce = useReducedMotion() ?? false;
  const { scrollY } = useScroll();
  // Subtle scroll inertia: scrolling down nudges the pill slightly up, scrolling up nudges it
  // slightly down, then it springs softly back to rest when scrolling stops.
  const scrollVelocity = useVelocity(scrollY);
  const rawDrift = useTransform(scrollVelocity, [-1800, 0, 1800], [7, 0, -7], { clamp: true });
  const driftY = useSpring(rawDrift, { stiffness: 140, damping: 22, mass: 0.75 });

  const [pastHero, setPastHero] = useState(false);
  const [inContent, setInContent] = useState(false);
  const initialHashHandled = useRef(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    setPastHero(y > 240);
    const contentEl = document.getElementById(TABS_SECTION_ID);
    if (contentEl) {
      const top = contentEl.getBoundingClientRect().top + y;
      setInContent(y >= top - 160);
    }
  });

  const scrollToContent = (force = false) => {
    const el = document.getElementById(TABS_SECTION_ID);
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, {
        immediate: reduce,
        duration: reduce ? 0 : 1,
        force,
      });
    } else {
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    }
  };

  // On direct deep-links (e.g. /#projects), jump to the tabbed section once the loader releases
  // and Journey has measured its pinned height.
  useEffect(() => {
    if (!revealed || initialHashHandled.current) return;
    initialHashHandled.current = true;
    if (!parseTabHash(window.location.hash)) return;

    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        const el = document.getElementById(TABS_SECTION_ID);
        if (!el) return;
        if (lenis) {
          lenis.scrollTo(el, { immediate: true, force: true });
        } else {
          el.scrollIntoView({ behavior: "auto" });
        }
      });
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [revealed, lenis]);

  // If the hash changes externally (e.g. edited in the address bar), scroll to the section.
  useEffect(() => {
    const onHashChange = () => {
      if (!parseTabHash(window.location.hash)) return;
      const el = document.getElementById(TABS_SECTION_ID);
      if (!el) return;
      if (lenis) {
        lenis.scrollTo(el, { immediate: reduce, duration: reduce ? 0 : 1, force: true });
      } else {
        el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [lenis, reduce]);

  const handleJump = (e: React.MouseEvent<HTMLAnchorElement>, tab: TabId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    // Stop propagation so Lenis's global anchor listener doesn't try to scroll to `#<tab>` itself.
    e.preventDefault();
    e.stopPropagation();
    setUrlTab(tab, "push");
    scrollToContent(true);
  };

  const handleTop = () => {
    clearUrlTab();
    if (lenis) {
      lenis.scrollTo(0, { immediate: reduce, duration: reduce ? 0 : 1, force: true });
    } else {
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    }
  };

  return (
    <motion.nav
      aria-label="Quick navigation"
      className="fixed top-4 left-1/2 -translate-x-1/2 md:top-7 md:left-auto md:right-8 md:translate-x-0 z-40"
      initial={{ opacity: 0, y: -8 }}
      animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
      transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : 0.4, ease: "easeOut" }}
    >
      <motion.div
        style={reduce ? undefined : { y: driftY }}
        className="flex items-center gap-1 rounded-full border border-edge/80 bg-canvas/75 px-2 py-1.5 backdrop-blur-md shadow-lg shadow-black/20"
      >
        {pastHero && (
          <>
            <Magnet padding={22} magnetStrength={4} maxOffset={5}>
              <button
                type="button"
                onClick={handleTop}
                aria-label="Back to top"
                title="Back to top"
                className="flex items-center justify-center rounded-full p-1.5 text-dim hover:text-white transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent/60"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            </Magnet>
            <span aria-hidden className="h-3 w-px bg-edge" />
          </>
        )}

        {tabs.map((tab) => {
          const isActive = inContent && activeTab === tab.id;
          return (
            <a
              key={tab.id}
              href={`#${tab.id}`}
              onClick={(e) => handleJump(e, tab.id)}
              aria-current={isActive ? "location" : undefined}
              className={`rounded-full px-3 py-1 text-xs font-sans tracking-wide transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent/60 ${
                isActive
                  ? "bg-surface text-white"
                  : "text-dim hover:text-white"
              }`}
            >
              {tab.label}
            </a>
          );
        })}
      </motion.div>
    </motion.nav>
  );
}
