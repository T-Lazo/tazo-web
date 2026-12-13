"use client";

import { motion, AnimatePresence } from "framer-motion";
import { tabs } from "@/data/tabs";
import { setUrlTab, useActiveTab } from "@/hooks/useActiveTab";
import About from "./About";
import Projects from "./Projects";
import Socials from "./Socials";

export default function TabbedInterface() {
  const activeTab = useActiveTab();

  return (
    <div className="w-full max-w-3xl mx-auto px-6 pt-20 pb-32">

      {/* Tab bar */}
      <div role="tablist" aria-label="Portfolio sections" className="flex justify-center gap-10 border-b border-edge mb-14">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            role="tab"
            type="button"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            onClick={() => setUrlTab(tab.id, "replace")}
            className="relative pb-4 text-sm font-medium outline-none cursor-pointer focus-visible:ring-1 focus-visible:ring-accent/60 rounded-sm"
          >
            <span
              className={`transition-colors duration-200 ${
                activeTab === tab.id ? "text-white" : "text-dim hover:text-body"
              }`}
            >
              {tab.label}
            </span>

            {activeTab === tab.id && (
              <motion.div
                layoutId="tabUnderline"
                className="absolute bottom-0 left-0 right-0 h-px bg-accent"
                transition={{ type: "spring", bounce: 0.15, duration: 0.45 }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          id={`panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeTab}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: "easeInOut" }}
        >
          {activeTab === "about"    && <About />}
          {activeTab === "projects" && <Projects />}
          {activeTab === "socials"  && <Socials />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
