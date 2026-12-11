"use client";

import { useEffect, useState } from "react";
import { applyMode, applySystem } from "@/engine/runtime/apply";
import { STUDIO_SYSTEM } from "@/engine/systems/studio";
import "./studio.css";

/* The Studio's own chrome (workspace, setup, editor): its fixed system and one
 * light/dark preference shared with the pages being designed. */

export const UI_KEY = "normy:studio-ui";
export type ChromeMode = "light" | "dark";

export function readUiPrefs(): { mode?: ChromeMode; size?: string; width?: number; nav?: number; navOpen?: boolean } {
  try {
    return JSON.parse(localStorage.getItem(UI_KEY) ?? "{}");
  } catch {
    return {};
  }
}
export function writeUiPrefs(patch: Record<string, unknown>) {
  try {
    localStorage.setItem(UI_KEY, JSON.stringify({ ...readUiPrefs(), ...patch }));
  } catch {
    /* ignore */
  }
}
export function initialMode(): ChromeMode {
  const p = readUiPrefs();
  if (p.mode === "light" || p.mode === "dark") return p.mode;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Apply the chrome system + the saved theme; returns [mode, setMode]. */
export function useChromeTheme(): [ChromeMode, (m: ChromeMode) => void] {
  const [mode, setMode] = useState<ChromeMode>("light");
  useEffect(() => {
    applySystem(STUDIO_SYSTEM);
    const m = initialMode();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore the persisted theme on mount
    setMode(m);
    applyMode(m, false);
  }, []);
  return [
    mode,
    (m) => {
      setMode(m);
      applyMode(m, false);
      writeUiPrefs({ mode: m });
    },
  ];
}
