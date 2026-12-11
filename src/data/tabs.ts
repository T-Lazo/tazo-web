export const tabs = [
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "socials", label: "Socials" },
] as const;

export type TabId = (typeof tabs)[number]["id"];

export const DEFAULT_TAB: TabId = "about";
export const TABS_SECTION_ID = "content";

export function parseTabHash(hash: string): TabId | null {
  const raw = hash.replace(/^#/, "").toLowerCase();
  return tabs.some((t) => t.id === raw) ? (raw as TabId) : null;
}
