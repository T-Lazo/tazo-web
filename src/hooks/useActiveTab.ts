"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_TAB, parseTabHash, type TabId } from "@/data/tabs";

const TAB_CHANGE_EVENT = "tazo:tab-change";

function getClientTab(): TabId {
  return parseTabHash(window.location.hash) ?? DEFAULT_TAB;
}

function subscribeTab(callback: () => void): () => void {
  window.addEventListener("hashchange", callback);
  window.addEventListener("popstate", callback);
  window.addEventListener(TAB_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("hashchange", callback);
    window.removeEventListener("popstate", callback);
    window.removeEventListener(TAB_CHANGE_EVENT, callback);
  };
}

// Reads the active tab from the URL hash (#about, #projects, #socials), defaulting to "about".
export function useActiveTab(): TabId {
  return useSyncExternalStore(subscribeTab, getClientTab, () => DEFAULT_TAB);
}

// Updates the URL hash and notifies subscribers without triggering a native browser anchor jump.
export function setUrlTab(tab: TabId, mode: "push" | "replace" = "replace") {
  const nextHash = `#${tab}`;
  if (window.location.hash !== nextHash) {
    const url = `${window.location.pathname}${window.location.search}${nextHash}`;
    if (mode === "push") window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
  }
  window.dispatchEvent(new Event(TAB_CHANGE_EVENT));
}

export function clearUrlTab() {
  if (!window.location.hash) return;
  const url = `${window.location.pathname}${window.location.search}`;
  window.history.replaceState(null, "", url);
  window.dispatchEvent(new Event(TAB_CHANGE_EVENT));
}
