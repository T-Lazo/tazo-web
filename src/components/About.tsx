"use client";

import { motion, useReducedMotion } from "framer-motion";

const bio = `I'm TJ Lazo, a 3rd Year Immersive Software Engineering student at the University of Limerick. I've interned at Analog Devices and Avtrain, and I enjoy picking up new tools and learning from the people I build with.`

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
  role: string
  period: string
  score?: string
  bullets?: string[]
}

const experience: TimelineItem[] = [
  {
    org: "Avtrain",
    role: "Software Engineering Intern",
    period: "Summer 2026",
    bullets: [
      "Developed the Operations Manual Generator (OMG), a tool that streamlines how drone operators create and maintain the operations manuals required for regulatory approval.",
    ],
  },
  {
    org: "Analog Devices",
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

export default function About() {
  const reduce = useReducedMotion() ?? false;

  return (
    <div className="flex flex-col gap-14">

      {/* Bio */}
      <div>
        <h2 className="text-sm font-semibold tracking-wide text-accent-text font-sans mb-4">About</h2>
        <p className="text-body leading-relaxed">{bio}</p>
      </div>

      {/* Cinematography video snippet — add your clip to /public/clip.mp4 */}
      <motion.div
        className="w-full aspect-video rounded-xl overflow-hidden border border-edge bg-surface opacity-80 hover:opacity-100 transition-opacity duration-300"
        whileHover={reduce ? undefined : { scale: 1.035 }}
        transition={{ type: "spring", stiffness: 220, damping: 14, mass: 0.8 }}
      >
        <video
          className="w-full h-full object-cover"
          autoPlay
          muted
          loop
          playsInline
        >
          <source src="/clip.mp4" type="video/mp4" />
        </video>
      </motion.div>

      {/* Skills */}
      <div>
        <h2 className="text-sm font-semibold tracking-wide text-accent-text font-sans mb-4">Tools I&apos;ve Worked With</h2>
        <div className="flex flex-wrap gap-2">
          {skills.map((skill) => (
            <span
              key={skill}
              className="px-3 py-1 rounded-md text-sm bg-surface text-body border border-edge font-sans"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Experience */}
      <div>
        <h2 className="text-sm font-semibold tracking-wide text-accent-text font-sans mb-6">Experience</h2>
        <div className="border-l border-edge flex flex-col gap-10 pl-6">
          {experience.map((item) => (
            <div key={item.org} className="relative">
              <span className="absolute -left-[29px] top-1.5 w-2.5 h-2.5 rounded-full bg-accent-text ring-4 ring-canvas" />
              <p className="text-white font-semibold mb-0.5 font-serif">{item.org}</p>
              <p className="text-dim text-sm mb-0.5 font-sans">{item.role}</p>
              <p className="text-dim text-sm mb-4 font-sans tabular-nums">{item.period}</p>
              {item.bullets && (
                <ul className="flex flex-col gap-2">
                  {item.bullets.map((b) => (
                    <li key={b} className="text-body/80 text-sm leading-relaxed font-sans flex gap-2">
                      <span className="text-accent-text mt-0.5 shrink-0">–</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Education */}
      <div>
        <h2 className="text-sm font-semibold tracking-wide text-accent-text font-sans mb-6">Education</h2>
        <div className="border-l border-edge flex flex-col gap-8 pl-6">
          {education.map((item) => (
            <div key={item.org} className="relative">
              <span className="absolute -left-[29px] top-1.5 w-2.5 h-2.5 rounded-full bg-accent-text ring-4 ring-canvas" />
              <p className="text-white font-semibold mb-0.5 font-serif">{item.org}</p>
              <p className="text-dim text-sm mb-0.5 font-sans">{item.role}</p>
              <p className="text-dim text-sm font-sans tabular-nums">{item.period}</p>
              {item.score && (
                <p className="text-dim text-sm font-sans tabular-nums">{item.score}</p>
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}
