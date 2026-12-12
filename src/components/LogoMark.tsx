"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useLenis } from "lenis/react";
import { useLoader } from "@/components/loader/Loader";
import { clearUrlTab } from "@/hooks/useActiveTab";

export function BrandGlyph({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      className={className}
      aria-hidden="true"
    >
      <path fill="currentColor" d="M41 46h112v30h-42v134H81V76H41V46Z" />
      <path fill="currentColor" d="M181 102h30v54c0 38-28 58-64 58h-14v-30h14c20 0 34-12 34-30v-52Z" />
      <circle fill="#D4AF37" cx="196" cy="61" r="20" />
    </svg>
  );
}

export default function LogoMark() {
  const lenis = useLenis();
  const { revealed } = useLoader();
  const reduce = useReducedMotion() ?? false;

  const handleTop = () => {
    clearUrlTab();
    if (lenis) {
      lenis.scrollTo(0, { immediate: reduce, duration: reduce ? 0 : 1, force: true });
    } else {
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    }
  };

  return (
    <motion.button
      type="button"
      onClick={handleTop}
      aria-label="TJ Lazo — back to top"
      title="Back to top"
      className="hidden md:flex fixed top-7 left-8 z-40 items-center justify-center rounded-full border border-edge/80 bg-canvas/75 p-2 text-body hover:text-white hover:border-edge transition-colors duration-200 backdrop-blur-md shadow-lg shadow-black/20 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent/60"
      initial={{ opacity: 0, y: -8 }}
      animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
      transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : 0.4, ease: "easeOut" }}
    >
      <BrandGlyph className="w-4 h-4" />
    </motion.button>
  );
}
