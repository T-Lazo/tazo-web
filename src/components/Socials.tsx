"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail } from "lucide-react";
import { site } from "@/data/site";
import SpotlightCard from "@/components/bits/SpotlightCard";

const EMAIL = "tj.clazo@gmail.com";

const socials = [
  {
    icon: Linkedin,
    label: "LinkedIn",
    handle: "timothy-josh-lazo",
    href: site.profiles.linkedin,
    copyValue: undefined,
  },
  {
    icon: Github,
    label: "GitHub",
    handle: "@T-Lazo",
    href: site.profiles.github,
    copyValue: undefined,
  },
  {
    icon: Mail,
    label: "Email",
    handle: EMAIL,
    href: `mailto:${EMAIL}`,
    copyValue: EMAIL,
  },
];

export default function Socials() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked: mailto link still works directly
    }
  };

  return (
    <section className="flex flex-col gap-3 py-2">
      <h2 className="text-sm font-semibold tracking-wide text-accent-text font-sans mb-4">Connect</h2>
      {socials.map((social) => (
        <SpotlightCard
          key={social.label}
          spotlightColor="#1D6142"
          intensity={0.22}
          borderGlow={0.65}
          proximity={70}
          spotlightSize={240}
          className="rounded-xl"
        >
          <div className="flex items-center justify-between gap-2 group">
            <a
              href={social.href}
              target={social.href.startsWith("mailto:") ? undefined : "_blank"}
              rel={social.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
              className="flex flex-1 items-center justify-between p-4 min-w-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-text/60 rounded-xl"
            >
              <div className="flex items-center gap-4 min-w-0">
                <social.icon className="w-4 h-4 text-dim group-hover:text-white transition-colors shrink-0" />
                <div className="min-w-0">
                  <p className="text-white text-sm font-medium font-sans">{social.label}</p>
                  <p className="text-dim text-xs font-sans truncate">{social.handle}</p>
                </div>
              </div>
              {!social.copyValue && (
                <ArrowUpRight className="w-4 h-4 text-dim opacity-0 group-hover:opacity-100 group-hover:text-accent-text transition-all duration-200 shrink-0" />
              )}
            </a>

            {social.copyValue && (
              <div className="flex items-center gap-2 pr-4 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopy(social.copyValue!)}
                  aria-label={copied ? "Email copied" : "Copy email address"}
                  className="flex items-center gap-1 rounded-md border border-edge bg-canvas/60 px-2.5 py-1 text-xs font-sans text-dim hover:text-white hover:border-accent-text/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-text/60"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-accent-text" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </>
                  )}
                </button>
                <a
                  href={social.href}
                  aria-label="Open email client"
                  className="text-dim opacity-0 group-hover:opacity-100 group-hover:text-accent-text transition-all duration-200"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            )}
          </div>
        </SpotlightCard>
      ))}
    </section>
  );
}
