"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useLenis } from "lenis/react";
import JourneyPills from "@/components/JourneyPills";
import JourneyTitle from "@/components/JourneyTitle";
import { flattenJourney, journey, journeyConfig, type Marker, type Photo } from "@/data/journey";

const ShaderGradientCanvas = dynamic(
  () => import("@shadergradient/react").then((m) => m.ShaderGradientCanvas),
  { ssr: false }
);
const ShaderGradient = dynamic(
  () => import("@shadergradient/react").then((m) => m.ShaderGradient),
  { ssr: false }
);

const markers = flattenJourney(journey);
const found = markers.findIndex((m) => m.current);
const endIndex = found === -1 ? markers.length - 1 : found;

const { ball, camera, photos: photoConfig, arrival, magnet } = journeyConfig;
const tint = journeyConfig.accent;

const BALL_CANVAS_STYLE = { width: "100%", height: "100%" } as const;
const BALL_FALLBACK_BG = `radial-gradient(circle at 35% 30%, ${ball.shader.color3} 0%, ${ball.shader.color1} 55%, ${ball.shader.color2} 100%)`;

// Memoized so scroll-driven state updates in Journey (year, atStart, atEnd) never re-render
// ShaderGradient — which otherwise disposes and recompiles its Three.js material on every render.
const BallShader = memo(function BallShader() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [remountKey, setRemountKey] = useState(0);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let canvas: HTMLCanvasElement | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const onLost = (e: Event) => {
      e.preventDefault();
      clearTimeout(timer);
      timer = setTimeout(() => setRemountKey((k) => k + 1), 250);
    };

    const bind = () => {
      const next = host.querySelector("canvas");
      if (next === canvas) return;
      canvas?.removeEventListener("webglcontextlost", onLost);
      canvas = next;
      canvas?.addEventListener("webglcontextlost", onLost);
    };

    bind();
    const observer = new MutationObserver(bind);
    observer.observe(host, { childList: true, subtree: true });

    return () => {
      clearTimeout(timer);
      observer.disconnect();
      canvas?.removeEventListener("webglcontextlost", onLost);
    };
  }, [remountKey]);

  return (
    <div ref={hostRef} className="size-full">
      <ShaderGradientCanvas
        key={remountKey}
        style={BALL_CANVAS_STYLE}
        lazyLoad={false}
        pixelDensity={2}
        pointerEvents="none"
      >
        <ShaderGradient {...ball.shader} />
      </ShaderGradientCanvas>
    </div>
  );
});

// The ball starts this far below the top of the journey's frame. The frame overlaps the hero
// by the same amount, so on load the ball sits half-hidden on the hero's bottom edge.
const START = 64;
const SAMPLE_STEP = 2; // px between precomputed points along the road

// Black-and-white noise tile for the ball's grain overlay
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='1.4' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>"
)}")`;

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

type Geometry = {
  vh: number; // screen height the layout was built for
  mobile: boolean;
  width: number;
  height: number;
  cx: number;
  amp: number; // how far the road swings either side of cx
  path: string;
  points: { x: number; y: number }[]; // marker positions in the world
  at: number[]; // distance along the road to each marker
  length: number; // distance to the current marker, where the ball stops
  total: number; // full road length
  samples: Float32Array; // x,y every SAMPLE_STEP px along the road
};

// Lays the road out from the milestone list: one S-bend per marker, alternating sides.
function buildGeometry(width: number, vh: number): Geometry {
  const mobile = width < 768;
  const cx = mobile ? 48 : width / 2;
  const amp = mobile ? 16 : Math.min(journeyConfig.swing, width * 0.16);

  const pts = [{ x: cx, y: 0 }];
  let y = 0;
  markers.forEach((m, i) => {
    const titleSpace = journeyConfig.title.enabled ? journeyConfig.title.space : 0;
    const gap =
      i === 0 ? journeyConfig.firstGap + titleSpace : m.kind === "year" ? journeyConfig.yearSpacing : journeyConfig.stopSpacing;
    y += gap * vh;
    pts.push({ x: cx + (i % 2 === 0 ? -amp : amp), y });
  });

  // Each segment leaves and arrives vertically, so the bends are smooth
  const segs = pts.slice(1).map((p, i) => {
    const a = pts[i];
    const dy = p.y - a.y;
    return `C ${a.x} ${a.y + dy * 0.55} ${p.x} ${p.y - dy * 0.55} ${p.x} ${p.y}`;
  });
  const path = `M ${pts[0].x} ${pts[0].y} ${segs.join(" ")}`;

  // Measure with a throwaway SVG path
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("style", "position:absolute;width:0;height:0;visibility:hidden");
  const el = document.createElementNS(ns, "path");
  svg.appendChild(el);
  document.body.appendChild(svg);

  const at: number[] = [];
  let partial = `M ${pts[0].x} ${pts[0].y}`;
  for (const s of segs) {
    partial += ` ${s}`;
    el.setAttribute("d", partial);
    at.push(el.getTotalLength());
  }
  el.setAttribute("d", path);
  const total = el.getTotalLength();
  const n = Math.ceil(total / SAMPLE_STEP) + 1;
  const samples = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const p = el.getPointAtLength(Math.min(i * SAMPLE_STEP, total));
    samples[i * 2] = p.x;
    samples[i * 2 + 1] = p.y;
  }
  svg.remove();

  return { vh, mobile, width, height: y + vh, cx, amp, path, points: pts.slice(1), at, length: at[endIndex], total, samples };
}

function pointAt(g: Geometry, dist: number) {
  const last = g.samples.length / 2 - 1;
  const f = clamp(dist / SAMPLE_STEP, 0, last);
  const i = Math.min(Math.floor(f), Math.max(last - 1, 0));
  const t = f - i;
  const s = g.samples;
  return {
    x: s[i * 2] + (s[i * 2 + 2] - s[i * 2]) * t,
    y: s[i * 2 + 1] + (s[i * 2 + 3] - s[i * 2 + 1]) * t,
  };
}

// Scroll distance → distance along the road. Every milestone gets the same scroll budget, and
// within it the ball eases out of one stop and into the next, so it lingers at milestones and
// moves quickly along the empty road between them.
function roadAt(g: Geometry, scrolled: number) {
  const seg = journeyConfig.segmentScroll * g.vh;
  const n = endIndex + 1;
  const s = clamp(scrolled, 0, seg * n);
  const k = Math.min(Math.floor(s / seg), n - 1);
  const t = s / seg - k;
  const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const e = t + (eased - t) * journeyConfig.dwell;
  const from = k === 0 ? 0 : g.at[k - 1];
  return from + (g.at[k] - from) * e;
}

export default function Journey() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion() ?? false;
  const reduced = useMotionValue(reduce);
  useEffect(() => reduced.set(reduce), [reduced, reduce]);
  const lenis = useLenis();

  // Landing bump: the ball swells a little and settles when it arrives at a milestone
  const bump = useMotionValue(1);
  const onArrive = useCallback(() => {
    if (!arrival.bump) return;
    const b = arrival.bump;
    animate(bump, [1, 1 + b, 1 - b * 0.3, 1], { duration: 0.7, times: [0, 0.22, 0.6, 1], ease: "easeOut" });
  }, [bump]);

  const [geo, setGeo] = useState<Geometry | null>(null);
  const [version, setVersion] = useState(0);
  const geoMV = useMotionValue<Geometry | null>(null);
  const sectionTop = useMotionValue(0); // page-absolute
  const vh = useMotionValue(0);

  // ── Scroll → position along the road ────────────────────────────────────────
  // The ball rises with the page until it reaches the middle of the screen, then the section
  // is pinned and further scrolling moves the ball along the road instead of the page.
  const { scrollY } = useScroll();
  const travelled = useTransform(() => scrollY.get() - (sectionTop.get() + START - vh.get() / 2));
  const along = useTransform(() => {
    const g = geoMV.get();
    if (!g) return 0;
    return reduced.get() ? g.length : roadAt(g, travelled.get());
  });
  // Where the ball sits on screen (frame coordinates): from its start spot down to the centre
  const ballFrameY = useTransform(() =>
    reduced.get() ? START : START + clamp(travelled.get(), 0, Math.max(vh.get() / 2 - START, 0))
  );
  const ballX = useTransform(() => {
    const g = geoMV.get();
    return g ? pointAt(g, along.get()).x : 0;
  });
  const ballY = useTransform(() => {
    const g = geoMV.get();
    return g ? pointAt(g, along.get()).y : 0;
  });
  // 0 at the start of the road → 1 at the current milestone (drives background fades)
  const progress = useTransform(() => {
    const g = geoMV.get();
    return g && g.length ? along.get() / g.length : 0;
  });
  // 0 at the start of the road → 1 at the first milestone (drives the title fade)
  const toFirst = useTransform(() => {
    const g = geoMV.get();
    return g && g.at[0] ? along.get() / g.at[0] : 0;
  });
  const drawn = useTransform(() => {
    const g = geoMV.get();
    return g ? along.get() / g.total : 0;
  });

  // ── Camera: moves the world so the ball stays near the centre, trailing a little ──
  const camXTarget = useTransform(() => {
    const g = geoMV.get();
    if (!g || g.mobile || reduced.get()) return 0;
    return (g.cx - ballX.get()) * camera.followX;
  });
  const camYTarget = useTransform(() => (reduced.get() ? START : ballFrameY.get() - ballY.get()));
  const camX = useSpring(camXTarget, camera.trail);
  const camY = useSpring(camYTarget, camera.trail);

  // ── Layout ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let lastW = 0;
    let lastH = 0;
    const measure = () => {
      const w = section.clientWidth;
      const h = window.innerHeight;
      sectionTop.set(section.getBoundingClientRect().top + window.scrollY);
      vh.set(h);
      // Ignore small height changes (mobile URL bar showing/hiding)
      if (w === lastW && Math.abs(h - lastH) < 120) return;
      lastW = w;
      lastH = h;
      const g = buildGeometry(w, h);
      geoMV.set(g);
      setGeo(g);
      setVersion((v) => v + 1);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [geoMV, sectionTop, vh]);

  // ── Magnetic milestones ─────────────────────────────────────────────────────
  // Each milestone is reached at an exact scroll position: the end of its slice of scrolling
  // (see roadAt). Once the page has come to a stop close to one, ease the rest of the way.
  // (Not Lenis's snap add-on: it decides from the wheel input while Lenis is still gliding, so
  // it guesses the resting point wrong, and it ignores touch scrolling entirely.)
  useEffect(() => {
    if (!lenis || !geo || reduce || !magnet.enabled) return;
    const seg = journeyConfig.segmentScroll * geo.vh;
    const range = seg * magnet.range;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let pulling = false;
    let touching = false;

    const pull = () => {
      if (touching || pulling || lenis.isStopped) return;
      // Same formula as `travelled` above, solved for the scroll position (read fresh: the
      // section and screen height can change without the road being rebuilt)
      const base = sectionTop.get() + START - vh.get() / 2;
      const y = lenis.scroll;
      let best = 0;
      let bestDist = Infinity;
      for (let k = 0; k <= endIndex; k++) {
        const target = base + seg * (k + 1);
        const d = Math.abs(target - y);
        if (d < bestDist) [best, bestDist] = [target, d];
      }
      if (bestDist > range || bestDist < 0.5) return;
      pulling = true;
      lenis.scrollTo(best, {
        duration: magnet.duration,
        easing: (t) => 1 - Math.pow(1 - t, 3),
        onComplete: () => (pulling = false),
      });
    };
    const wait = () => {
      clearTimeout(timer);
      timer = setTimeout(pull, magnet.delay);
    };
    // Every frame of movement restarts the wait, so it only fires once the page is still
    const onScroll = () => {
      if (!pulling) wait();
    };
    // Any input from the visitor wins: drop a pull in progress and wait for them to stop again
    const onInput = () => {
      pulling = false;
      clearTimeout(timer);
    };
    // Never pull while a finger is on the screen
    const onTouchStart = () => {
      touching = true;
      clearTimeout(timer);
    };
    const onTouchEnd = () => {
      touching = false;
      wait();
    };

    const offScroll = lenis.on("scroll", onScroll);
    const offInput = lenis.on("virtual-scroll", onInput);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    return () => {
      clearTimeout(timer);
      offScroll();
      offInput();
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [lenis, geo, reduce, sectionTop, vh]);

  // ── Discrete states (React skips no-op updates) ─────────────────────────────
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [year, setYear] = useState<string | undefined>();
  const sync = () => {
    const g = geoMV.get();
    const d = along.get();
    setAtStart(travelled.get() <= 0);
    setAtEnd(!!g && d >= g.length - 1);
    let label: string | undefined;
    g?.at.forEach((a, i) => {
      if (a <= d + 1) label = markers[i].year;
    });
    setYear(label);
  };
  useMotionValueEvent(along, "change", sync);
  useMotionValueEvent(travelled, "change", sync);
  useMotionValueEvent(geoMV, "change", sync);

  // Pin length: rise to centre + travel the road + a short rest on the last stop, then unpin so
  // the last milestone scrolls away naturally as the next section rises into view.
  const rest = journeyConfig.endRest;
  const sectionHeight = geo
    ? reduce
      ? geo.height + START
      : journeyConfig.segmentScroll * geo.vh * (endIndex + 1) + geo.vh * 0.5 + START + rest * geo.vh
    : undefined;

  // Overlap just the empty lower band below the last milestone so the transition into the next
  // section stays tight (and scrolling back up from it reaches the ball quickly).
  const bottomOverlap = geo ? (reduce ? geo.vh - 100 : geo.vh * 0.4) : 0;

  const size = geo?.mobile ? ball.mobileSize : ball.size;

  return (
    <section
      ref={sectionRef}
      aria-label="My journey so far"
      className="pointer-events-none relative z-20"
      // The loading screen waits for the ball's shader and the polaroids (see loader/readiness.ts)
      data-preload="images"
      data-preload-waiting={geo ? undefined : ""}
      style={{ marginTop: -START, marginBottom: -bottomOverlap, height: sectionHeight ?? "250vh" }}
    >
      <div className={`${reduce ? "relative h-full" : "sticky top-0 h-[100svh]"} overflow-hidden`}>
        {/* Background layers sit behind the world (road, milestones, ball) */}
        {geo && !reduce && journeyConfig.background.pills.enabled && (
          <JourneyPills camX={camX} camY={camY} progress={progress} width={geo.width} height={geo.vh} mobile={geo.mobile} />
        )}
        {geo && journeyConfig.title.enabled && (
          <JourneyTitle camY={camY} start={START} toFirst={toFirst} height={geo.vh} reduce={reduce} />
        )}
        {geo && (
          <motion.div
            className="absolute left-0 top-0"
            style={{ x: camX, y: camY, width: geo.width, height: geo.height }}
          >
            {/* Road: dotted ahead, solid gold behind (both taper softly at the origin) */}
            <svg aria-hidden width={geo.width} height={geo.height} className="absolute left-0 top-0 overflow-visible">
              <defs>
                <linearGradient id="journey-gold-road" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="90">
                  <stop offset="0%" stopColor={tint} stopOpacity="0" />
                  <stop offset="45%" stopColor={tint} stopOpacity="0.45" />
                  <stop offset="100%" stopColor={tint} stopOpacity="0.85" />
                </linearGradient>
                <linearGradient id="journey-dotted-road" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="48">
                  <stop offset="0%" stopColor="#8A9E93" stopOpacity="0" />
                  <stop offset="100%" stopColor="#8A9E93" stopOpacity="0.4" />
                </linearGradient>
              </defs>
              <path
                d={geo.path}
                fill="none"
                stroke="url(#journey-dotted-road)"
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeDasharray="0.5 9"
              />
              <motion.path
                d={geo.path}
                fill="none"
                stroke="url(#journey-gold-road)"
                strokeWidth={1.5}
                strokeLinecap="round"
                style={{ pathLength: drawn }}
              />
            </svg>

            {markers.map((m, i) => (
              <Milestone
                key={`${m.id}-${version}`}
                marker={m}
                geo={geo}
                point={geo.points[i]}
                at={geo.at[i]}
                along={along}
                reduce={reduce}
                onArrive={onArrive}
              />
            ))}

            {/* The ball */}
            <motion.div aria-hidden className="absolute left-0 top-0 z-10" style={{ x: ballX, y: ballY }}>
              <motion.div
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ width: size, height: size, scale: bump }}
                animate={atStart && !reduce ? { y: [0, 5, 0] } : { y: 0 }}
                transition={atStart && !reduce ? { duration: 2.4, repeat: Infinity, ease: "easeInOut" } : { duration: 0.4 }}
              >
                <div
                  className="absolute -inset-[70%] rounded-full"
                  style={{ background: `radial-gradient(circle, ${ball.glow} 0%, transparent 62%)` }}
                />
                {atEnd && !reduce && (
                  <motion.span
                    className="absolute inset-0 rounded-full border"
                    style={{ borderColor: tint }}
                    animate={{ scale: [1, 2.2], opacity: [0.6, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
                  />
                )}
                {/* isolate + mask keeps the WebGL canvas clipped to a circle in Safari too */}
                <div
                  className="relative size-full overflow-hidden rounded-full isolate [mask-image:radial-gradient(white,black)]"
                  style={{ background: BALL_FALLBACK_BG }}
                  data-preload="canvas"
                >
                  <BallShader />
                  {ball.shadow > 0 && (
                    <>
                      {/* Sphere shading: highlight top-left, falling off to near-black */}
                      <div
                        className="pointer-events-none absolute inset-0 mix-blend-multiply"
                        style={{
                          opacity: ball.shadow,
                          background:
                            "radial-gradient(circle at 32% 28%, transparent 0%, transparent 30%, rgba(0,0,0,0.55) 70%, rgba(0,0,0,0.95) 100%)",
                        }}
                      />
                      {/* Soft dark band slowly circling the ball */}
                      <motion.div
                        className="pointer-events-none absolute -inset-1/4 mix-blend-multiply blur-[6px]"
                        style={{
                          opacity: ball.shadow,
                          background:
                            "conic-gradient(from 0deg, transparent 0%, transparent 50%, rgba(0,0,0,0.85) 66%, transparent 82%, transparent 100%)",
                        }}
                        animate={reduce ? undefined : { rotate: 360 }}
                        transition={{ duration: ball.bandSeconds, repeat: Infinity, ease: "linear" }}
                      />
                    </>
                  )}
                  {ball.grain > 0 && (
                    <div
                      className="pointer-events-none absolute inset-0 mix-blend-overlay"
                      style={{ backgroundImage: GRAIN, backgroundSize: "64px 64px", opacity: ball.grain }}
                    />
                  )}
                </div>
              </motion.div>

              {journeyConfig.yearLabel === "dot" && (
                <AnimatePresence>
                  {year && (
                    <motion.span
                      key={year}
                      className="absolute left-0 -translate-x-1/2 whitespace-nowrap font-sans text-[10px] uppercase tracking-[0.25em]"
                      style={{ bottom: size / 2 + 10, color: tint }}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.25 }}
                    >
                      {year}
                    </motion.span>
                  )}
                </AnimatePresence>
              )}
            </motion.div>
          </motion.div>
        )}

        {journeyConfig.yearLabel === "sticky" && (
          <div aria-hidden className="absolute inset-x-0 top-6 flex justify-center">
            <AnimatePresence mode="wait">
              {year && (
                <motion.span
                  key={year}
                  className="rounded-full border border-edge bg-canvas/80 px-3 py-1 font-sans text-[10px] uppercase tracking-[0.25em] backdrop-blur"
                  style={{ color: tint }}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                >
                  {year}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}

function Milestone({
  marker,
  geo,
  point,
  at,
  along,
  reduce,
  onArrive,
}: {
  marker: Marker;
  geo: Geometry;
  point: { x: number; y: number };
  at: number;
  along: MotionValue<number>;
  reduce: boolean;
  onArrive: () => void;
}) {
  // 0 → 1 as the ball approaches this marker
  const p = useTransform(along, [at - 260, at], [0, 1]);
  const titleOpacity = useTransform(p, [0, 1], [0.3, 1]);
  const detailOpacity = useTransform(p, [0.35, 1], [0, 1]);
  const detailY = useTransform(p, [0.35, 1], [12, 0]);

  // Splash when the ball lands here moving forward (not when scrolling back up through it)
  const [arrived, setArrived] = useState(false);
  const [splash, setSplash] = useState(0); // bumped on each landing; remounts the splash
  const prev = useRef<number | null>(null);
  // (deferred a frame: `along` can change while the parent is rendering)
  useMotionValueEvent(along, "change", (v) => {
    const next = v >= at - 1;
    const landed = prev.current !== null && prev.current < at - 1 && next;
    prev.current = v;
    requestAnimationFrame(() => {
      setArrived(next);
      if (landed && !reduce && arrival.enabled) {
        setSplash((n) => n + 1);
        onArrive();
      }
    });
  });

  const isYear = marker.kind === "year";
  const left = !geo.mobile && point.x < geo.cx;
  const nodeSize = isYear ? 14 : 8;

  // Keep text clear of the ball as it passes
  const gap = (geo.mobile ? ball.mobileSize : ball.size) / 2 + 32;
  // On desktop, cap the width so text stays on screen even when the camera has panned away
  const width = Math.max(160, Math.min(320, geo.cx - geo.amp * (1 + camera.followX) - gap - 24));
  const textStyle = geo.mobile
    ? { left: geo.cx + geo.amp + gap, right: 16, top: point.y } // one aligned column on mobile
    : left
      ? { right: geo.width - point.x + gap, top: point.y, width }
      : { left: point.x + gap, top: point.y, width };

  // Photos: on desktop they fill the empty side of the road opposite the text; on mobile they
  // sit under the text. The cluster shrinks if the screen is too narrow for it.
  const photos = photoConfig.layout !== "off" ? marker.photos ?? [] : [];
  const photoSize = geo.mobile ? photoConfig.mobileSize : photoConfig.size;
  const clusterW = photoSize * CLUSTER_W;
  const clusterH = photoSize * CLUSTER_H;
  const photoScale = geo.mobile ? 1 : Math.min(1, width / clusterW);
  const photoBox = (
    <div
      className="relative"
      style={{
        width: clusterW,
        height: clusterH,
        transform: photoScale < 1 ? `scale(${photoScale})` : undefined,
        // shrink towards the road: photos right of the node (text on the left) anchor on their left edge
        transformOrigin: geo.mobile || left ? "left center" : "right center",
      }}
    >
      {photoConfig.layout === "carousel" ? (
        <PhotoCarousel photos={photos} size={photoSize} p={p} arrived={arrived} reduce={reduce} />
      ) : (
        <PhotoStack photos={photos} size={photoSize} p={p} away={geo.mobile || left ? 1 : -1} />
      )}
    </div>
  );

  return (
    <>
      {photos.length > 0 && !geo.mobile && (
        <div
          className="absolute -translate-y-1/2"
          style={left ? { left: point.x + gap, top: point.y } : { right: geo.width - point.x + gap, top: point.y }}
        >
          {photoBox}
        </div>
      )}

      {/* Node on the road */}
      <span
        aria-hidden
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-dim/50 bg-canvas"
        style={{ left: point.x, top: point.y, width: nodeSize, height: nodeSize }}
      >
        <motion.span className="absolute -inset-px rounded-full" style={{ background: tint, opacity: p }} />
      </span>
      {splash > 0 && (
        <Splash key={splash} x={point.x} y={point.y} ringSize={geo.mobile ? arrival.mobileRingSize : arrival.ringSize} />
      )}

      {/* Text beside it */}
      {/* Desktop: centred on the marker. Mobile: title level with the marker, photos hanging below. */}
      <div
        className={`absolute ${
          geo.mobile ? (isYear ? "-translate-y-9" : "-translate-y-4") : "-translate-y-1/2"
        } ${left ? "text-right" : ""}`}
        style={textStyle}
      >
        <motion.div style={{ opacity: titleOpacity }}>
          {isYear && (
            <p className="mb-1 font-sans text-[11px] uppercase tracking-[0.25em]" style={{ color: tint }}>
              {marker.year}
            </p>
          )}
          <h3 className={`font-serif font-bold leading-tight ${isYear ? "text-2xl md:text-3xl" : "text-xl md:text-2xl"}`}>
            {marker.title}
          </h3>
        </motion.div>
        <motion.div className="mt-2" style={{ opacity: detailOpacity, y: detailY }}>
          <p className="font-sans text-body">{marker.detail}</p>
          <p className="mt-0.5 font-sans text-sm text-dim">{marker.period}</p>
          {marker.current && (
            <p className="mt-3 font-sans text-[10px] uppercase tracking-[0.25em]" style={{ color: tint }}>
              Present Day
            </p>
          )}
        </motion.div>
        {photos.length > 0 && geo.mobile && <div className="mt-4">{photoBox}</div>}
      </div>
    </>
  );
}

// ── Landing splash ────────────────────────────────────────────────────────────

const SPLASH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

// Gold rings spreading out one after another, over a glow that blooms and fades: a drop
// landing in a puddle. Plays once on mount (the milestone remounts it for each landing).
function Splash({ x, y, ringSize }: { x: number; y: number; ringSize: number }) {
  const { rings, glow } = arrival;
  const centred = { left: x, top: y, x: "-50%", y: "-50%" };
  return (
    <>
      {glow && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute rounded-full"
          style={{
            ...centred,
            width: ringSize * 1.3,
            height: ringSize * 1.3,
            background: `radial-gradient(circle, ${tint}59 0%, ${tint}1f 38%, ${tint}00 70%)`,
          }}
          initial={{ scale: 0.25, opacity: 0 }}
          animate={{ scale: [0.25, 0.9, 1.1], opacity: [0, 1, 0] }}
          transition={{ duration: 1.5, times: [0, 0.22, 1], ease: "easeOut" }}
        />
      )}
      {Array.from({ length: rings }, (_, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="pointer-events-none absolute rounded-full"
          style={{
            ...centred,
            width: ringSize,
            height: ringSize,
            // Later rings are fainter and thinner, like ripples losing energy
            border: `${Math.max(0.75, 1.6 - i * 0.35)}px solid ${tint}`,
          }}
          initial={{ scale: 0.05, opacity: 0 }}
          animate={{ scale: 1, opacity: [0, 0.9 - i * 0.22, 0] }}
          transition={{
            delay: i * 0.13,
            scale: { duration: 1.25 + i * 0.15, ease: SPLASH_EASE },
            opacity: { duration: 1.25 + i * 0.15, times: [0, 0.12, 1], ease: "easeOut" },
          }}
        />
      ))}
    </>
  );
}

// ── Polaroids ─────────────────────────────────────────────────────────────────

// Cluster size in multiples of the polaroid width (room for the fanned-out cards)
const CLUSTER_W = 1.9;
const CLUSTER_H = 1.5;

// Where each card in the stack ends up once the ball arrives (x/y in polaroid widths, degrees).
// The first photo is on top.
const FAN = [
  { x: 0.02, y: 0, r: -3 },
  { x: -0.4, y: 0.07, r: -11 },
  { x: 0.4, y: 0.05, r: 9 },
];

function Polaroid({ photo, size }: { photo: Photo; size: number }) {
  return (
    <div
      className="rounded-[2px] bg-[#F4F1EA] shadow-[0_12px_30px_rgba(0,0,0,0.5)]"
      style={{ width: size, padding: size * 0.05, paddingBottom: size * 0.18 }}
    >
      <div className="relative aspect-square w-full overflow-hidden bg-surface">
        {/* eager: the loading screen waits for these, and lazy ones would only load on scroll */}
        <Image src={photo.src} alt={photo.alt} fill sizes={`${Math.round(size)}px`} loading="eager" className="object-cover" />
      </div>
    </div>
  );
}

// Gold-tinted and faint before the ball arrives, full colour when it does. `lift` (0 → 1)
// brings them to full colour regardless, e.g. while the stack is spread open by hover.
function usePhotoLook(p: MotionValue<number>, lift?: MotionValue<number>) {
  // (clamped: the hover spring overshoots past 1, and a negative grayscale() is invalid)
  const l = () => clamp(lift?.get() ?? 0, 0, 1);
  const opacity = useTransform(() => {
    const base = 0.35 + 0.65 * p.get();
    return base + (1 - base) * l();
  });
  const filter = useTransform(() => {
    const k = (1 - p.get()) * (1 - l());
    return `grayscale(${k * 0.9}) sepia(${k * 0.6})`;
  });
  return { opacity, filter };
}

function PhotoStack({
  photos,
  size,
  p,
  away,
}: {
  photos: Photo[];
  size: number;
  p: MotionValue<number>;
  away: 1 | -1; // which side is away from the road, so the spread never covers the ball
}) {
  const shown = photos.slice(0, Math.min(photoConfig.maxStack, FAN.length));

  // Hover (or tap on touch screens) spreads the cards so each photo can be seen. Available once
  // the ball is near (photos.openFrom), so the faint pile far ahead doesn't react while
  // scrolling past, but stopping just short of a milestone still works.
  const [near, setNear] = useState(() => p.get() >= photoConfig.openFrom);
  useMotionValueEvent(p, "change", (v) => {
    const next = v >= photoConfig.openFrom;
    requestAnimationFrame(() => setNear(next));
  });
  const [spread, setSpread] = useState(false);
  const open = spread && near;
  const amount = useSpring(0, { stiffness: 260, damping: 26 });
  useEffect(() => amount.set(open ? 1 : 0), [amount, open]);
  // Spread open early = full colour, so the photos can actually be seen
  const look = usePhotoLook(p, amount);

  return (
    <motion.div
      className={`absolute inset-0 ${near ? "pointer-events-auto" : ""}`}
      style={{ ...look, zIndex: open ? 20 : undefined }}
      onHoverStart={() => setSpread(true)}
      onHoverEnd={() => setSpread(false)}
      onPointerDown={(e) => e.pointerType === "touch" && setSpread((v) => !v)}
    >
      {shown.map((photo, i) => (
        <StackCard
          key={photo.src}
          photo={photo}
          size={size}
          p={p}
          amount={amount}
          target={FAN[i]}
          wide={{ ...SPREAD[i], x: SPREAD[i].x + SPREAD_SHIFT * away }}
          z={shown.length - i}
          open={open}
        />
      ))}
    </motion.div>
  );
}

// Where each card goes when the stack is hovered: nearly side by side, barely tilted,
// and shifted away from the road by SPREAD_SHIFT polaroid widths
const SPREAD = [
  { x: 0, y: -0.05, r: -1 },
  { x: -0.8, y: 0.03, r: -4 },
  { x: 0.8, y: 0.03, r: 3 },
];
const SPREAD_SHIFT = 0.4;

function StackCard({
  photo,
  size,
  p,
  amount,
  target,
  wide,
  z,
  open,
}: {
  photo: Photo;
  size: number;
  p: MotionValue<number>;
  amount: MotionValue<number>;
  target: { x: number; y: number; r: number };
  wide: { x: number; y: number; r: number };
  z: number;
  open: boolean;
}) {
  // Pile → fan as the ball approaches (p), then fan → spread on hover (amount)
  const fanned = () => clamp((p.get() - 0.25) / 0.75, 0, 1);
  const mix = (pile: number, fan: number, spread: number) => {
    const base = pile + (fan - pile) * fanned();
    return base + (spread - base) * amount.get();
  };
  const x = useTransform(() => mix(target.x * size * 0.15, target.x * size, wide.x * size));
  const y = useTransform(() => mix(target.y * size * 0.15, target.y * size, wide.y * size));
  const rotate = useTransform(() => mix(target.r * 0.3, target.r, wide.r));
  return (
    <motion.div
      className="absolute left-1/2 top-1/2"
      style={{ x, y, rotate, zIndex: z, marginLeft: -size / 2, marginTop: -size * 0.615 }}
      whileHover={open ? { scale: 1.12, zIndex: 10 } : undefined}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
    >
      <Polaroid photo={photo} size={size} />
    </motion.div>
  );
}

function PhotoCarousel({
  photos,
  size,
  p,
  arrived,
  reduce,
}: {
  photos: Photo[];
  size: number;
  p: MotionValue<number>;
  arrived: boolean;
  reduce: boolean;
}) {
  const look = usePhotoLook(p);
  const [index, setIndex] = useState(0);

  // Only cycles while the ball is at (or past) this milestone
  useEffect(() => {
    if (!arrived || reduce || photos.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % photos.length), photoConfig.interval * 1000);
    return () => clearInterval(id);
  }, [arrived, reduce, photos.length]);

  const at = (k: number) => photos[(index + k) % photos.length];
  const card = "absolute left-1/2 top-1/2";
  const offset = { marginLeft: -size / 2, marginTop: -size * 0.615 };

  return (
    <motion.div className="absolute inset-0" style={look}>
      {/* The next photos peek out behind, like a stack */}
      {photos.length > 2 && (
        <div className={card} style={{ ...offset, rotate: "7deg", translate: `${size * 0.12}px ${size * 0.04}px`, opacity: 0.55 }}>
          <Polaroid photo={at(2)} size={size} />
        </div>
      )}
      {photos.length > 1 && (
        <div className={card} style={{ ...offset, rotate: "-6deg", translate: `${-size * 0.1}px ${size * 0.02}px`, opacity: 0.75 }}>
          <Polaroid photo={at(1)} size={size} />
        </div>
      )}
      <AnimatePresence initial={false}>
        <motion.div
          key={index}
          className={card}
          style={offset}
          initial={{ opacity: 0, rotate: -6, scale: 0.96 }}
          animate={{ opacity: 1, rotate: index % 2 ? 2 : -2, scale: 1 }}
          exit={{ opacity: 0, rotate: 4, scale: 1.02 }}
          transition={{ duration: 0.9, ease: "easeInOut" }}
        >
          <Polaroid photo={at(0)} size={size} />
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
