"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { journeyConfig } from "@/data/journey";

const cfg = journeyConfig.title;
const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);

/**
 * Large faint title behind the start of the journey. It sits a little below where the ball starts,
 * so the ball rolls down across it, then drifts up slower than the road (parallax) and fades out
 * on the way to the first milestone, which has extra road before it so they never overlap.
 */
export default function JourneyTitle({
  camY,
  start,
  toFirst,
  height,
  reduce,
}: {
  camY: MotionValue<number>;
  start: number; // camera y before the journey begins
  toFirst: MotionValue<number>; // 0 at the start of the road → 1 at the first milestone
  height: number; // screen height
  reduce: boolean;
}) {
  // Clamp to <= 0 so the title never dips downward before panning upward with the road
  const y = useTransform(camY, (c) => (reduce ? 0 : Math.min(0, c - start) * cfg.speed));
  const opacity = useTransform(toFirst, (p) =>
    reduce ? 1 : 1 - clamp01((p - cfg.fadeOut[0]) / (cfg.fadeOut[1] - cfg.fadeOut[0]))
  );
  // Dissolve the small centered eyebrow just ahead of the descending ball/gold line so they never collide
  const eyebrowOpacity = useTransform(toFirst, (p) =>
    reduce ? 0.78 : 0.78 * (1 - clamp01((p - 0.04) / 0.12))
  );

  const letters =
    cfg.style === "outline"
      ? {
          color: "transparent",
          WebkitTextStroke: `1px rgba(212, 175, 55, ${Math.min(cfg.opacity * 2.4, 1)})`,
        }
      : {
          color: `rgba(242, 236, 222, ${cfg.opacity})`,
        };

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 flex flex-col items-center px-4 text-center"
      style={{ top: height * 0.22, y, opacity }}
    >
      <motion.p
        className="mb-3 font-sans text-[11px] uppercase tracking-[0.35em] md:text-xs"
        style={{ color: journeyConfig.accent, opacity: eyebrowOpacity }}
      >
        {cfg.eyebrow}
      </motion.p>

      <div className="relative inline-flex items-center justify-center">
        {/* Heavily blurred, wide gold wash so it melts seamlessly into the canvas with no visible edge */}
        <div
          className="pointer-events-none absolute -inset-x-48 -inset-y-40 z-0 blur-[96px]"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 56% 42% at 50% 52%, rgba(212, 175, 55, 0.14) 0%, rgba(212, 175, 55, 0.08) 28%, rgba(212, 175, 55, 0.03) 56%, transparent 82%)",
          }}
        />
        <h2
          className="relative z-10 max-w-[14ch] font-serif text-[15vw] font-bold leading-[0.95] tracking-tight md:text-[min(10vw,9.5rem)]"
          style={letters}
        >
          {cfg.text}
        </h2>
      </div>
    </motion.div>
  );
}
