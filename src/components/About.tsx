"use client";

import { useCallback, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";

const bio = `I'm TJ Lazo, a 3rd Year Immersive Software Engineering student at the University of Limerick. I've interned at Analog Devices and Avtrain. I'm an early adopter at heart, always testing new tools, obsessing over tech, designing and building things that feel good to use, and travelling whenever I get the chance.`

const skills = [
  "Python", "Java", "Kotlin", "C", "C++", "Scala", "Bash", "Supabase",
  "Flask", "Gunicorn", "React", "TypeScript", "Next.js", "HTML", "CSS",
  "Embedded Linux", "Git", "Docker",
  "SSH", "Raspberry Pi", "Tailscale",
  "Technical Docs", "micro:bit", "SolidWorks", "Davinci Resolve",
  "Solidity", "Web3.js", "MetaMask", "Ethereum / Sepolia Testnet"
]

type TimelineItem = {
  org: string
  logo?: string
  role: string
  period: string
  score?: string
  bullets?: string[]
}

const experience: TimelineItem[] = [
  {
    org: "Avtrain",
    logo: "/logos/avtrain.png",
    role: "Software Engineering Intern",
    period: "Summer 2026",
    bullets: [
      "Developed the Operations Manual Generator (OMG), a tool that streamlines how drone operators create and maintain the operations manuals required for regulatory approval.",
    ],
  },
  {
    org: "Analog Devices",
    logo: "/logos/analog-devices.png",
    role: "Software Engineering Intern",
    period: "Summer 2025 – Winter 2025",
    bullets: [
      "Worked on the Samana project, contributing to the software bring-up of the ADRV906x, a System on Chip designed for 5G radio unit development.",
      "Gained hands-on experience with embedded Linux — modifying config files, building and flashing updated images onto the evaluation board.",
      "Wrote clear technical documentation for low-level hardware tasks such as controlling onboard components and configuring network interfaces.",
      "Worked daily across SSH, UART serial terminals (Tera Term), and remote Linux build environments.",
    ],
  },
]

const education: TimelineItem[] = [
  {
    org: "University of Limerick",
    role: "BSc/MSc in Immersive Software Engineering",
    period: "2024 – 2028",
    score: "QCA 3.20 / 4.00",
  },
  {
    org: "Castletroy College, Limerick",
    role: "Leaving Certificate",
    period: "2024",
    score: "567 / 625 points",
  },
]

function SkillPills({ reduce }: { reduce: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);

  const updatePills = useCallback(() => {
    rafRef.current = null;
    const pt = pointerRef.current;
    for (const el of pillRefs.current) {
      if (!el) continue;
      if (!pt) {
        el.style.setProperty("--px", "-999px");
        el.style.setProperty("--py", "-999px");
        el.style.setProperty("--active", "0");
        continue;
      }
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--px", `${(pt.x - rect.left).toFixed(1)}px`);
      el.style.setProperty("--py", `${(pt.y - rect.top).toFixed(1)}px`);
      el.style.setProperty("--active", "1");
    }
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    pointerRef.current = { x: e.clientX, y: e.clientY };
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(updatePills);
    }
  };

  const handlePointerLeave = () => {
    pointerRef.current = null;
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(updatePills);
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="flex flex-wrap justify-center gap-2"
    >
      {skills.map((skill, idx) => (
        <span
          key={skill}
          ref={(el) => {
            pillRefs.current[idx] = el;
          }}
          className="relative rounded-md p-px select-none"
          style={{
            background:
              "radial-gradient(120px circle at var(--px, -999px) var(--py, -999px), rgba(70, 163, 119, calc(0.72 * var(--active, 0))), rgba(29, 97, 66, calc(0.28 * var(--active, 0))) 48%, rgba(255, 255, 255, 0.08) 80%)",
          }}
        >
          <span
            className="block px-3 py-1 rounded-[5px] text-sm text-body/90 font-sans transition-colors duration-200"
            style={{
              backgroundColor: "var(--color-surface)",
              backgroundImage:
                "radial-gradient(100px circle at var(--px, -999px) var(--py, -999px), rgba(29, 97, 66, calc(0.26 * var(--active, 0))), transparent 75%)",
            }}
          >
            {skill}
          </span>
        </span>
      ))}
    </div>
  );
}

function AmbientVideo({ reduce }: { reduce: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reduce) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId: number | null = null;
    let lastDraw = 0;

    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);
      if (now - lastDraw < 100) return;
      if (document.hidden || video.readyState < 2) return;
      lastDraw = now;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [reduce]);

  return (
    <div className="relative group w-full">
      {/* Soft ambient bleed behind the video frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-12 -inset-y-10 z-0"
        style={{
          maskImage:
            "radial-gradient(ellipse 68% 66% at 50% 50%, black 26%, transparent 76%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 68% 66% at 50% 50%, black 26%, transparent 76%)",
        }}
      >
        {/* Warm amber base glow (immediate before first frame & for reduced motion) */}
        <div
          className="absolute inset-0 opacity-85 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 68% 62% at 50% 52%, rgba(214, 134, 58, 0.17) 0%, rgba(168, 94, 38, 0.08) 46%, transparent 74%)",
          }}
        />
        {/* Live frame-synced ambient halo sampled at 16x9 */}
        {!reduce && (
          <canvas
            ref={canvasRef}
            width={16}
            height={9}
            className="w-full h-full object-cover blur-[64px] saturate-150 scale-105 opacity-30 group-hover:opacity-45 transition-opacity duration-500"
          />
        )}
      </div>

      {/* Cinematography video snippet — add your clip to /public/clip.mp4 */}
      <motion.div
        className="relative z-10 w-full aspect-video rounded-xl overflow-hidden border border-white/[0.1] bg-surface opacity-90 group-hover:opacity-100 transition-opacity duration-300 shadow-[0_24px_64px_-18px_rgba(0,0,0,0.85)] before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:z-10 before:h-px before:bg-gradient-to-r before:from-transparent before:via-white/25 before:to-transparent"
        whileHover={reduce ? undefined : { scale: 1.02 }}
        transition={{ type: "spring", stiffness: 220, damping: 18, mass: 0.8 }}
      >
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          autoPlay
          muted
          loop
          playsInline
        >
          <source src="/clip.mp4" type="video/mp4" />
        </video>
      </motion.div>
    </div>
  );
}

export default function About() {
  const reduce = useReducedMotion() ?? false;

  return (
    <div className="flex flex-col gap-16">

      {/* Bio */}
      <p className="text-body leading-relaxed text-center max-w-2xl mx-auto">{bio}</p>

      <AmbientVideo reduce={reduce} />

      {/* Skills */}
      <section className="pt-12 border-t border-white/[0.08]">
        <h2 className="text-2xl font-medium text-white font-serif text-center mb-6">Tools I&apos;ve Worked With</h2>
        <SkillPills reduce={reduce} />
      </section>

      {/* Experience */}
      <section className="pt-12 border-t border-white/[0.08]">
        <h2 className="text-2xl font-medium text-white font-serif text-center mb-10">Experience</h2>
        <div className="flex flex-col">
          {experience.map((item, idx) => (
            <div
              key={item.org}
              className={`group flex flex-col items-center text-center ${
                idx > 0 ? "pt-10 border-t border-white/[0.07]" : ""
              } ${idx < experience.length - 1 ? "pb-10" : ""}`}
            >
              <div className="w-full grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-y-2 gap-x-4">
                <p className="text-dim text-xs font-sans tabular-nums sm:text-left leading-relaxed">
                  {item.period}
                </p>
                <h3 className="text-white text-lg font-medium font-serif leading-snug text-center">
                  {item.org}
                </h3>
                <div className="flex justify-center sm:justify-end">
                  {item.logo && (
                    <img
                      src={item.logo}
                      alt={`${item.org} logo`}
                      className="h-5 w-auto max-w-[116px] object-contain opacity-65 group-hover:opacity-95 transition-opacity duration-200 shrink-0 select-none"
                    />
                  )}
                </div>
              </div>

              <p className="text-accent-text text-sm font-sans mt-1.5">{item.role}</p>

              {item.bullets && (
                <ul className="flex flex-col gap-3 mt-5 max-w-xl mx-auto">
                  {item.bullets.map((b) => (
                    <li key={b} className="text-body/80 text-sm leading-relaxed font-sans">
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Education */}
      <section className="pt-12 border-t border-white/[0.08]">
        <h2 className="text-2xl font-medium text-white font-serif text-center mb-10">Education</h2>
        <div className="flex flex-col">
          {education.map((item, idx) => (
            <div
              key={item.org}
              className={`flex flex-col items-center text-center ${
                idx > 0 ? "pt-8 border-t border-white/[0.07]" : ""
              } ${idx < education.length - 1 ? "pb-8" : ""}`}
            >
              <div className="w-full grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-y-1.5 gap-x-4">
                <p className="text-dim text-xs font-sans tabular-nums sm:text-left leading-relaxed">
                  {item.period}
                </p>
                <h3 className="text-white text-lg font-medium font-serif leading-snug text-center">
                  {item.org}
                </h3>
                <p className="text-dim text-xs font-sans tabular-nums sm:text-right">
                  {item.score ?? ""}
                </p>
              </div>
              <p className="text-dim text-sm font-sans mt-1.5">{item.role}</p>
            </div>
          ))}
        </div>
      </section>

    </div>
  )
}
