"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, ExternalLink, FileText, Github, Image as ImageIcon, X } from "lucide-react";
import { useLenis } from "lenis/react";
import SpotlightCard from "@/components/bits/SpotlightCard";
import Magnet from "@/components/bits/Magnet";

type Project = {
  title: string
  description: string
  tags: string[]
  status: "Live" | "In Progress" | "Archived"
  liveUrl?: string
  repoUrl?: string
  pdfUrl?: string
  images?: string[]
}

const projects: Project[] = [
  {
    title: "Kindling",
    description: "Campfire-themed film picker for two people who can't agree on what to watch. You each swipe through the same films, then see the ones you both kept. Built around what's actually streaming in Ireland, with IMDb and Rotten Tomatoes scores alongside.",
    tags: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Base UI", "Motion", "TMDB API", "Vercel"],
    status: "In Progress",
    liveUrl: "https://kindling-plum.vercel.app",
    images: ["/kindling.jpg"],
  },
  {
    title: "Kawayan Indigo",
    description: "Work-in-progress storefront redesign for Kawayan Indigo, a Dublin label making raw selvedge denim to order. The site is live to browse but not in use yet. The focus is a cleaner, faster and more accessible shopping experience on desktop and mobile.",
    tags: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Base UI", "Radix Icons", "Adobe Leonardo", "Vercel"],
    status: "In Progress",
    liveUrl: "https://kawayan-indigo.vercel.app",
    repoUrl: "https://github.com/T-Lazo/kawayan-indigo",
    images: ["/kawayan-indigo.jpg"],
  },
  {
    title: "AI Arena",
    description: "Gamified pixel-art AI leaderboard that turns LiveBench benchmark releases into plain-English rankings while keeping every real score visible. A Python and Pydantic pipeline polls LiveBench hourly via GitHub Actions, validates new releases, and updates the React + Vite frontend automatically.",
    tags: ["React", "TypeScript", "Vite", "Python", "Pydantic", "GitHub Actions", "Vercel"],
    status: "Live",
    liveUrl: "https://ai-leaderboard-tracker.vercel.app",
    repoUrl: "https://github.com/T-Lazo/ai-leaderboard-tracker",
    images: ["/ai-arena.jpg"],
  },
  {
    title: "Digital Wardrobe",
    description: "Self-hosted digital wardrobe web app where both the site and API run on a Raspberry Pi home server, with your own account and your own AI plugged in via API key. The AI visually analyses photos of your clothes and generates a description for each item, which you can edit manually if it gets one wrong. Those descriptions are the structured data that sorts and organises your wardrobe, and that the AI parses to help put outfits together from what you actually own.",
    tags: ["Python", "FastAPI", "PostgreSQL", "Raspberry Pi", "Self-Hosted", "AI"],
    status: "In Progress",
    images: ["/tazocloset-home.png"],
  },
  {
    title: "Network Monitoring System",
    description: "Distributed network telemetry system built as a team project. Python agents run on client machines, collecting local network metrics, cloud latency, and mobile data, then POST to a central Flask server. Data is stored in Supabase (PostgreSQL) and visualised on a React dashboard. Deployed on a college VM with Gunicorn.",
    tags: ["Python", "Flask", "Supabase", "PostgreSQL", "React", "SQLAlchemy", "Gunicorn", "Virtual Machine"],
    status: "Archived",
    images: ["/network-dashboard.png"], // place your screenshot in /public/
  },
  {
    title: "Pi-hole Network Ad Blocker",
    description: "Deployed Pi-hole on a Raspberry Pi Zero 2W to route all home network DNS through a custom blocklist, providing ad-free browsing and malicious domain protection across every device. Extended with Tailscale so the same protection follows me on any network. Designed and 3D printed a custom enclosure for the Pi.",
    tags: ["Raspberry Pi", "Linux", "DNS", "Pi-hole", "Tailscale", "Networking", "3D Printing"],
    status: "Archived",
    images: [
      "/pihole-dashboard.png", // Pi-hole admin dashboard — place in /public/
      "/pihole-device.jpg",    // photo of the Pi itself — place in /public/
    ],
  },
  {
    title: "Blockchain Ticketing Dapp",
    description: "Ethereum-based event ticketing dapp built primarily to learn how blockchain works under the hood. Tickets are an ERC-20 token, via OpenZeppelin, deployed to the Sepolia testnet. Attendees send SETH to a payable buyTicket() solidity function to purchase one, and can return it to reclaim their SETH. The app supports wallet creation with password-encrypted keystore export, MetaMask-based purchases and returns, and dedicated doorman and venue views for verifying tickets and tracking sales.",
    tags: ["Solidity", "Web3.js", "MetaMask", "Ethereum", "OpenZeppelin", "ERC-20", "Sepolia Testnet", "JavaScript"],
    status: "Archived",
    images: ["/blicket-home.png"],
  },
  {
    title: "Product Analysis & Concept Design",
    description: "Leaving Cert DCG project where I fully analysed an existing product, produced detailed freehand sketches, and compared it against an alternative. Designed an original concept from scratch using SolidWorks CAD, producing orthographic and isometric drawings with full dimensions and material annotations. Achieved a H1 with near-perfect marks.",
    tags: ["SolidWorks", "CAD", "Technical Drawing", "Product Design", "DCG"],
    status: "Archived",
    pdfUrl: "/dcg-project.pdf", // place your PDF in /public/
  },
  {
    title: "Portfolio Site",
    description: "The site you're looking at. Built with Next.js, Tailwind CSS v4, and Framer Motion.",
    tags: ["Next.js", "Tailwind CSS v4", "TypeScript", "Framer Motion", "ShaderGradient"],
    status: "Live",
  },
]

const cardAccent: Record<Project["status"], string> = {
  "Live": "border-l-[#D4AF37]",
  "In Progress": "border-l-accent",
  "Archived": "border-l-edge",
}

const slideVariants = {
  enter: (dir: number) => ({ opacity: 0, x: dir >= 0 ? 18 : -18 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir >= 0 ? -18 : 18 }),
};

function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const [[activeImg, direction], setImageState] = useState<[number, number]>([0, 0]);
  const lenis = useLenis();
  const images = project.images ?? [];
  const multi = images.length > 1;

  const goPrev = useCallback(() => {
    setImageState(([idx]) => [(idx - 1 + images.length) % images.length, -1]);
  }, [images.length]);

  const goNext = useCallback(() => {
    setImageState(([idx]) => [(idx + 1) % images.length, 1]);
  }, [images.length]);

  const goTo = useCallback((target: number) => {
    setImageState(([idx]) => (target === idx ? [idx, 0] : [target, target > idx ? 1 : -1]));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (multi && e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      }
      if (multi && e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    lenis?.stop();
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      lenis?.start();
    };
  }, [lenis, onClose, multi, goPrev, goNext]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <motion.div
        className="relative z-10 flex flex-col w-full max-w-3xl max-h-[85vh] rounded-2xl bg-surface border border-edge overflow-hidden"
        initial={{ scale: 0.96, opacity: 0, y: 8 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0, y: 8 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-edge shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <h2 className="text-white font-semibold font-serif truncate">{project.title}</h2>
            {project.status !== "Live" && (
              <span className="shrink-0 text-xs font-sans text-dim/80">
                {project.status}
              </span>
            )}
            {multi && (
              <span className="shrink-0 text-xs font-sans tabular-nums text-dim bg-canvas/80 border border-edge px-2 py-0.5 rounded-full">
                {activeImg + 1} / {images.length}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} on GitHub`}
                title="GitHub repository"
                className="text-dim hover:text-white transition-colors p-1.5 rounded-md border border-edge hover:border-accent-text/40"
              >
                <Github className="w-3.5 h-3.5" />
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${project.title}`}
                title="Open live site"
                className="text-dim hover:text-[#D4AF37] transition-colors p-1.5 rounded-md border border-edge hover:border-[#D4AF37]/50"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            {project.pdfUrl && (
              <a
                href={project.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs font-sans text-dim hover:text-white border border-edge hover:border-accent-text/40 px-2.5 py-1 rounded-md transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open PDF
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="text-dim hover:text-white transition-colors p-1 rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-text/60"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        {/* data-lenis-prevent: let this panel scroll natively instead of the page */}
        <div data-lenis-prevent className="overflow-y-auto flex-1 p-4 flex flex-col gap-3">
          {project.pdfUrl && (
            <iframe
              src={project.pdfUrl}
              className="w-full rounded-lg border border-edge"
              style={{ height: "520px" }}
              title={`${project.title} — slides`}
            />
          )}

          {images.length > 0 && (
            <>
              <div className="flex items-center gap-2 sm:gap-3">
                {multi && (
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous photo"
                    title="Previous photo (Left arrow)"
                    className="shrink-0 flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-canvas/80 border border-edge text-body/80 hover:text-white hover:border-accent-text/50 hover:bg-accent/20 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-text/60"
                  >
                    <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                )}

                <div
                  className={`flex-1 min-w-0 flex items-center justify-center overflow-hidden rounded-lg border border-edge ${
                    multi ? "bg-canvas/60 min-h-[240px] sm:min-h-[340px]" : "bg-canvas/30"
                  }`}
                >
                  <AnimatePresence mode="wait" custom={direction}>
                    <motion.img
                      key={activeImg}
                      src={images[activeImg]}
                      alt={`${project.title} — photo ${activeImg + 1} of ${images.length}`}
                      custom={direction}
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="w-full max-h-[58vh] object-contain"
                    />
                  </AnimatePresence>
                </div>

                {multi && (
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next photo"
                    title="Next photo (Right arrow)"
                    className="shrink-0 flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-canvas/80 border border-edge text-body/80 hover:text-white hover:border-accent-text/50 hover:bg-accent/20 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-text/60"
                  >
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                )}
              </div>

              {/* Thumbnail strip — only shown when there are multiple images */}
              {multi && (
                <div className="flex items-center justify-center gap-2 pt-1">
                  {images.map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => goTo(i)}
                      aria-label={`View photo ${i + 1} of ${images.length}`}
                      aria-current={i === activeImg ? "true" : undefined}
                      className={`rounded-md overflow-hidden border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-text/60 ${
                        i === activeImg
                          ? "border-accent-text ring-1 ring-accent-text/40 opacity-100"
                          : "border-edge opacity-55 hover:opacity-90 hover:border-dim/50"
                      }`}
                    >
                      <img src={src} alt="" className="w-16 h-10 object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function ProjectCard({ project, onView }: { project: Project; onView: () => void }) {
  const imageCount = project.images?.length ?? 0;
  const hasMedia = Boolean(project.pdfUrl || imageCount > 0);
  const buttonLabel = project.pdfUrl
    ? "View slides"
    : imageCount > 1
      ? `View photos (${imageCount})`
      : "View photo";
  // Gold marks anything you can visit, including a live site that is still in progress
  const isLive = project.status === "Live" || Boolean(project.liveUrl);

  return (
    <SpotlightCard
      spotlightColor={isLive ? "#D4AF37" : "#1D6142"}
      intensity={isLive ? 0.1 : 0.08}
      borderGlow={isLive ? 0.5 : 0.35}
      proximity={90}
      spotlightSize={280}
      className={`p-6 rounded-xl border-l-2 ${isLive ? cardAccent.Live : cardAccent[project.status]} group`}
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <h3 className="font-semibold font-serif text-lg">
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-[#D4AF37] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37]/60 rounded-sm"
            >
              {project.title}
            </a>
          ) : (
            <span className="text-white group-hover:text-white/90 transition-colors">
              {project.title}
            </span>
          )}
        </h3>

        {project.status !== "Live" && (
          <span className="shrink-0 text-xs font-sans text-dim/75 pt-1">
            {project.status}
          </span>
        )}
      </div>

      <p className="text-body/70 text-sm leading-relaxed font-sans mb-5">
        {project.description}
      </p>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <span key={tag} className="px-2.5 py-0.5 rounded-md text-xs bg-canvas text-dim border border-edge font-sans">
              {tag}
            </span>
          ))}
        </div>

        {(hasMedia || project.liveUrl || project.repoUrl) && (
          <div className="shrink-0 flex items-center gap-2">
            {project.repoUrl && (
              <Magnet padding={24} magnetStrength={4} maxOffset={5} wrapperClassName="shrink-0">
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.title} on GitHub`}
                  title="GitHub repository"
                  className="flex items-center justify-center text-dim hover:text-white border border-edge hover:border-accent-text/40 p-2 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-text/60"
                >
                  <Github className="w-3.5 h-3.5" />
                </a>
              </Magnet>
            )}

            {project.liveUrl && (
              <Magnet padding={24} magnetStrength={4} maxOffset={5} wrapperClassName="shrink-0">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${project.title}`}
                  title="Open live site"
                  className="flex items-center justify-center text-[#D4AF37]/85 hover:text-[#D4AF37] border border-[#D4AF37]/30 hover:border-[#D4AF37]/60 p-2 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37]/60"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </Magnet>
            )}

            {hasMedia && (
              <Magnet padding={28} magnetStrength={4} maxOffset={6} wrapperClassName="shrink-0">
                <button
                  type="button"
                  onClick={onView}
                  className="flex items-center gap-1.5 text-xs font-sans text-dim hover:text-white border border-edge hover:border-accent-text/40 px-3 py-1.5 rounded-md transition-colors cursor-pointer"
                >
                  {project.pdfUrl ? (
                    <FileText className="w-3.5 h-3.5" />
                  ) : (
                    <ImageIcon className="w-3.5 h-3.5" />
                  )}
                  {buttonLabel}
                </button>
              </Magnet>
            )}
          </div>
        )}
      </div>
    </SpotlightCard>
  );
}

export default function Projects() {
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  return (
    <>
      <section className="flex flex-col gap-4">
        {projects.map((project) => (
          <ProjectCard key={project.title} project={project} onView={() => setActiveProject(project)} />
        ))}
      </section>

      <AnimatePresence>
        {activeProject && (activeProject.pdfUrl || activeProject.images?.length) && (
          <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
        )}
      </AnimatePresence>
    </>
  )
}
