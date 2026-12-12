import { Github, Linkedin, Mail, ArrowUpRight } from "lucide-react";
import { site } from "@/data/site";
import SpotlightCard from "@/components/bits/SpotlightCard";

const socials = [
  {
    icon: Linkedin,
    label: "LinkedIn",
    handle: "timothy-josh-lazo",
    href: site.profiles.linkedin,
  },
  {
    icon: Github,
    label: "GitHub",
    handle: "@T-Lazo",
    href: site.profiles.github,
  },
  {
    icon: Mail,
    label: "Email",
    handle: "tj.clazo@gmail.com",
    href: "mailto:tj.clazo@gmail.com",
  },
]

export default function Socials() {
  return (
    <section className="flex flex-col gap-3 py-2">
      <p className="text-xs tracking-[0.2em] uppercase text-accent font-sans mb-5">Connect</p>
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
          <a
            href={social.href}
            target={social.href.startsWith("mailto:") ? undefined : "_blank"}
            rel={social.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
            className="flex items-center justify-between p-4 group"
          >
            <div className="flex items-center gap-4">
              <social.icon className="w-4 h-4 text-dim group-hover:text-white transition-colors" />
              <div>
                <p className="text-white text-sm font-medium font-sans">{social.label}</p>
                <p className="text-dim text-xs font-sans">{social.handle}</p>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-dim opacity-0 group-hover:opacity-100 group-hover:text-accent transition-all duration-200" />
          </a>
        </SpotlightCard>
      ))}
    </section>
  )
}
