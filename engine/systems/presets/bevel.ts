import { createSystem, r } from "../../system";
import type { Props } from "../../types";

/* ------------------------------------------------------------------ *
 * Bevel: made from the clerk-design skill (~/.claude/skills/clerk-design).
 * Style reference: Clerk.
 *
 * Marketing (outside the app shell): paper-grey page #f7f7f8, white cards
 * described by a four-layer shadow (no borders), 16px radii, tight bold
 * Geist headlines over 13-15px text, a floating 42px glass nav bar, small
 * 30px beveled buttons (dark by default; the accent only on the one
 * recommended action) and near-black chapters joined to the light page by
 * 45-degree cut corners.
 * Dashboard (inside appShell): the skill's light console. White page, a pale
 * grey tray sidebar, white panels with a hair of shadow, 14px/420 text,
 * 550 titles, 32px controls and the accent on the primary button. The skill
 * has no dark console, so dark mode derives one from its dark chapters
 * (#131316 ground, #212126 panels) and keeps the same shapes.
 * Rules that differ between the two read `--bv-*` variables set on appShell.
 * ------------------------------------------------------------------ */

type Pair = [string, string];
function colors(map: Record<string, Pair>): { tokens: Props; dark: Props } {
  const tokens: Props = {};
  const dark: Props = {};
  for (const [k, [l, d]] of Object.entries(map)) {
    tokens[`color.${k}`] = l;
    dark[`color.${k}`] = d;
  }
  return { tokens, dark };
}
const bz = (p: [number, number, number, number]) => ({ kind: "easing" as const, type: "bezier" as const, p });

const ACCENT = "#0f8a6d";
const ACCENT_DARK = "color-mix(in oklab, #0f8a6d 62%, white)";

const c = colors({
  bg: ["#f7f7f8", "#131316"],
  surface: ["#ffffff", "#212126"],
  "surface-raised": ["#ffffff", "#212126"],
  "surface-sunken": ["#eeeef0", "#1b1b1f"],
  "surface-inverse": ["#131316", "#f7f7f8"],
  overlay: ["rgb(19 19 22 / 0.32)", "rgb(0 0 0 / 0.6)"],
  text: ["#131316", "#ffffff"],
  "text-muted": ["#5e5f6e", "#9394a1"],
  "text-subtle": ["#6b6c7c", "#8a8b99"],
  "text-inverse": ["#ffffff", "#131316"],
  "text-on-accent": ["#ffffff", "#ffffff"],
  border: ["rgb(19 19 22 / 0.10)", "rgb(255 255 255 / 0.12)"],
  "border-strong": ["#b7b8c2", "#5e5f6e"],
  "border-subtle": ["rgb(19 19 22 / 0.06)", "rgb(255 255 255 / 0.07)"],
  accent: [ACCENT, "#14a382"],
  "accent-hover": ["color-mix(in oklab, #0f8a6d 86%, white)", "color-mix(in oklab, #14a382 86%, white)"],
  "accent-soft": ["color-mix(in oklab, #0f8a6d 8%, white)", "color-mix(in oklab, #0f8a6d 18%, #131316)"],
  "accent-text": ["#0c7259", ACCENT_DARK],
  success: ["#2fc04f", "#2fc04f"],
  "success-soft": ["rgb(21 137 43 / 0.05)", "rgb(47 192 79 / 0.12)"],
  "success-text": ["#15892b", "#5fd47a"],
  danger: ["#e02e2e", "#ee5350"],
  "danger-soft": ["rgb(224 46 46 / 0.05)", "rgb(238 83 80 / 0.14)"],
  "danger-text": ["#c42222", "#f47c79"],
  warning: ["#fd7224", "#fd7224"],
  "warning-soft": ["rgb(253 114 36 / 0.06)", "rgb(253 114 36 / 0.14)"],
  "warning-text": ["#c2470a", "#fd9a60"],
  info: ["#236dd7", "#5b9bf0"],
  "info-soft": ["rgb(35 109 215 / 0.05)", "rgb(91 155 240 / 0.14)"],
  "info-text": ["#236dd7", "#8ab8f5"],
  focus: ["#131316", "#ffffff"],
  selection: ["color-mix(in oklab, #0f8a6d 20%, transparent)", "color-mix(in oklab, #0f8a6d 36%, transparent)"],
  link: ["#0c7259", ACCENT_DARK],
  shadow: ["#2f3037", "#000000"],
  "chart-1": [ACCENT, "#2cc79f"],
  "chart-2": ["#b7b8c2", "#5e5f6e"],
  "chart-3": ["color-mix(in oklab, #0f8a6d 45%, #a8f0ff)", "#7fe0f0"],
  "chart-4": ["#42434d", "#d9d9de"],
  "chart-5": ["#2aa7d8", "#5cc4ea"],
  "chart-6": ["#d9d9de", "#373840"],
});

const SANS = "var(--font-geist), var(--font-vazirmatn), 'Helvetica Neue', Arial, sans-serif";
const MONO = "var(--font-geist-mono), ui-monospace, Menlo, monospace";

/* White card: four thin layers, the last a very wide haze. */
const CARD_SH = "0 1px 1px rgb(0 0 0 / 0.05), 0 2px 3px rgb(0 0 0 / 0.04), 0 4px 6px rgb(34 42 53 / 0.04), 0 24px 68px rgb(47 48 55 / 0.05)";
const CARD_SH_DARK = "inset 0 1px rgb(255 255 255 / 0.03), inset 0 0 0 1px rgb(255 255 255 / 0.05)";
const FLOAT_SH = "0 1px 1px -0.5px rgb(35 38 48 / 0.16), 0 2px 4px -1px rgb(50 54 68 / 0.10), 0 12px 24px -4px rgb(80 84 100 / 0.09), 0 32px 64px -12px rgb(80 84 100 / 0.09)";
/* Beveled button: half-pixel ring in a darker shade, 1px top highlight, white fade, stepped sheen. */
const BEVEL_IMG = "linear-gradient(rgb(255 255 255 / 0.075) 46%, rgb(255 255 255 / 0) 54%), linear-gradient(rgb(255 255 255 / var(--bv-hi, 0.10)), rgb(255 255 255 / 0))";
const BEVEL_SH = "0 0 0 0.5px color-mix(in oklab, var(--bv-b) 78%, black), inset 0 1px rgb(255 255 255 / 0.10), 0 1px 3px rgb(33 33 38 / 0.22)";
const WHITE_SH = "0 0 0 0.5px rgb(19 19 22 / 0.16), 0 1px 1px rgb(19 19 22 / 0.06), 0 2px 3px rgb(19 19 22 / 0.08), inset 0 -1px rgb(19 19 22 / 0.03)";
const FIELD_SH = "0 0 0 1px rgb(25 28 33 / 0.12), 0 2px 2px -1px rgb(0 0 0 / 0.06), 0 4px 4px -2px rgb(0 0 0 / 0.04)";
const PANEL_SH = "0 0 0 1px rgb(25 28 33 / 0.04), 0 1px 2px rgb(25 28 33 / 0.06), 0 0 2px rgb(0 0 0 / 0.08)";
const TAG = (rgb: string): Props => ({ bg: `rgb(${rgb} / 0.05)`, shadow: `inset 0 0 0 1px rgb(${rgb} / 0.18)`, borderColor: "transparent" });

/* The 45-degree join: the dark chapter rises into the page between the content edges. */
const CUT = "polygon(0 44px, max(0px, calc(50% - 644px)) 44px, max(44px, calc(50% - 600px)) 0, min(calc(100% - 44px), calc(50% + 600px)) 0, min(100%, calc(50% + 644px)) 44px, 100% 44px, 100% 100%, 0 100%)";

/* Dashboard tokens (light console). */
const CONSOLE: Props = {
  "--n-font-heading": SANS,
  "--n-font-display": SANS,
  "--n-type-label-font": SANS,
  "--n-type-label-case": "none",
  "--n-tracking-caps": "0em",
  "--n-weight-heading": "550",
  "--n-text-base": "14px",
  "--n-text-lg": "15px",
  "--n-text-2xl": "20px",
  "--n-text-3xl": "24px",
  "--n-text-4xl": "28px",
  "--n-radius-card": "12px",
  "--n-size-control-md": "32px",
  "--n-size-control-sm": "28px",
  "--n-size-control-xs": "24px",
  "--bv-b": "var(--n-color-accent)",
  "--bv-hi": "0.14",
  "--bv-card-sh": "var(--bv-panel-sh)",
  "--bv-label-fs": "12px",
  "--bv-label-fw": "550",
  "--bv-label-ls": "0",
  "--bv-th-fs": "12px",
  "--bv-td-fs": "14px",
  "--bv-th-bg": "var(--bv-tray)",
  "--bv-tab-fs": "14px",
  fontSize: "14px",
  fontWeight: 420,
  letterSpacing: "-0.007em",
};
const CONSOLE_LIGHT: Props = {
  "--n-color-bg": "#ffffff",
  "--n-color-surface": "#ffffff",
  "--n-color-surface-raised": "#ffffff",
  "--n-color-surface-sunken": "#f3f3f4",
  "--n-color-text": "#2b2b34",
  "--n-color-text-muted": "#5f5f6f",
  "--n-color-text-subtle": "#6e6e7d",
  "--n-color-border": "#ececee",
  "--n-color-border-subtle": "#ececee",
  "--bv-tray": "#fafafb",
  "--bv-active": "#e4e4e6",
  "--bv-panel-sh": PANEL_SH,
};
const CONSOLE_DARK: Props = {
  "--n-color-bg": "#131316",
  "--n-color-surface": "#1b1b1f",
  "--n-color-surface-raised": "#1b1b1f",
  "--n-color-surface-sunken": "#212126",
  "--n-color-border": "rgb(255 255 255 / 0.08)",
  "--bv-tray": "#17171a",
  "--bv-active": "#2a2a30",
  "--bv-panel-sh": "inset 0 0 0 1px rgb(255 255 255 / 0.07), inset 0 1px rgb(255 255 255 / 0.03)",
};

export const bevel = createSystem(
  {
    id: "bevel",
    name: "Bevel",
    description: "A precise, well-machined look: paper-grey pages, white cards drawn by soft layered shadows, tight bold headlines over small calm text, a floating glass nav, small beveled buttons and near-black chapters joined by cut corners.",
    tags: ["preset", "saas", "precise", "landing", "dashboard"],
  },
  {
    tokens: {
      ...c.tokens,
      "font.display": SANS,
      "font.heading": SANS,
      "font.body": SANS,
      "font.mono": MONO,
      "type.label-font": MONO,
      "type.label-case": "uppercase",
      "type.heading-stretch": 100,
      "type.measure": "28rem",
      "weight.regular": 400,
      "weight.medium": 500,
      "weight.semibold": 600,
      "weight.bold": 700,
      "weight.heading": 700,
      "text.xs": "0.6875rem",
      "text.sm": "0.8125rem",
      "text.base": "0.9375rem",
      "text.lg": "0.9375rem",
      "text.xl": "1.125rem",
      "text.2xl": "1.25rem",
      "text.3xl": "clamp(1.625rem, 1.4rem + 0.8vw, 2rem)",
      "text.4xl": "clamp(1.875rem, 1.4rem + 1.6vw, 3rem)",
      "text.5xl": "clamp(1.875rem, 1.2rem + 2.6vw, 3.5rem)",
      "text.display": "clamp(1.875rem, 1rem + 3.4vw, 4rem)",
      "leading.tight": 1.14,
      "leading.snug": 1.3,
      "leading.normal": 1.54,
      "leading.relaxed": 1.6,
      "tracking.tighter": "-0.035em",
      "tracking.tight": "-0.019em",
      "tracking.normal": "-0.008em",
      "tracking.wide": "0.04em",
      "tracking.caps": "0.1em",
      "radius.base": "6px",
      "radius.control": "6px",
      "radius.input": "6px",
      "radius.card": "16px",
      "radius.overlay": "12px",
      "radius.badge": "4px",
      "size.container": "79rem",
      "size.container-narrow": "48rem",
      "size.gutter": "clamp(1.5rem, 3vw, 2rem)",
      "size.section": "clamp(5rem, 9vw, 8rem)",
      "size.control-xs": "24px",
      "size.control-sm": "30px",
      "size.control-md": "32px",
      "size.control-lg": "36px",
      "size.sidebar": "15.0625rem",
      "shadow.1": "0 1px 1px rgb(0 0 0 / 0.05), 0 2px 3px rgb(0 0 0 / 0.04)",
      "shadow.2": CARD_SH,
      "shadow.3": FLOAT_SH,
      "shadow.4": "0 0 0 1px rgb(25 28 33 / 0.08), 0 16px 36px -6px rgb(0 0 0 / 0.07), 0 6px 16px -2px rgb(0 0 0 / 0.2)",
      "shadow.5": "0 0 0 0.5px rgb(19 19 22 / 0.16), 0 1px 2px rgb(0 0 0 / 0.08), 0 16px 48px rgb(47 48 55 / 0.14)",
      "shadow.press": "inset 0 1px rgb(255 255 255 / 0.10)",
      "shadow.halo": "0 0 0 1px var(--n-color-accent), 0 0 0 4px color-mix(in oklab, var(--n-color-accent) 16%, transparent)",
      "duration.instant": 80,
      "duration.fast": 200,
      "duration.base": 300,
      "duration.slow": 450,
      "duration.slower": 700,
      "easing.standard": bz([0.4, 0.36, 0, 1]),
      "easing.enter": bz([0.4, 0.36, 0, 1]),
      "motion.page-effect": "fade",
      "motion.page-duration": 300,
      "motion.page-easing": bz([0.4, 0.36, 0, 1]),
      "focus.width": "2px",
      "focus.offset": "3px",
    },
    dark: {
      ...c.dark,
      "shadow.1": "inset 0 0 0 1px rgb(255 255 255 / 0.05)",
      "shadow.2": CARD_SH_DARK,
      "shadow.3": "0 0 0 0.5px rgb(0 0 0 / 0.6), inset 0 1px rgb(255 255 255 / 0.09), 0 8px 16px rgb(0 0 0 / 0.3)",
    },
    rules: [
      r({}, { fontFamily: SANS, fontSize: "13px", letterSpacing: "-0.008em", "--bv-b": "#42434d", "--bv-card-sh": CARD_SH, "--bv-tray": "#fafafb", "--bv-active": "#e4e4e6", "--bv-panel-sh": PANEL_SH, "-webkit-font-smoothing": "antialiased" }),
      r({ mode: "dark" }, { "--bv-b": "#5d5e68", "--bv-card-sh": CARD_SH_DARK }),

      /* ---------- type ---------- */
      r({ component: "heading", variant: "h1" }, { fontWeight: 700, letterSpacing: "-0.035em", lineHeight: 1.14, "word-spacing": "-0.02em" }),
      r({ component: "heading", variant: "display" }, { fontWeight: 700, letterSpacing: "-0.036em", lineHeight: 1.12 }),
      r({ component: "heading", variant: "h2" }, { fontWeight: 600, letterSpacing: "-0.019em", lineHeight: 1.18, "word-spacing": "-0.015em" }),
      r({ component: "heading", variant: "h3" }, { fontWeight: 600, letterSpacing: "-0.012em", lineHeight: 1.3 }),
      r({ component: "heading", variant: "h4" }, { fontWeight: 600, letterSpacing: "-0.012em", lineHeight: 1.33 }),
      r({ component: "heading", variant: "h5" }, { fontWeight: 530, fontSize: "13px", letterSpacing: "-0.008em", lineHeight: 1.6 }),
      r({ component: "heading", variant: "eyebrow" }, { fontFamily: SANS, textTransform: "none", letterSpacing: "-0.008em", fontSize: "13px", fontWeight: 500, lineHeight: 1.85, color: "{color.accent-text}" }),
      r({ component: "text" }, { letterSpacing: "-0.008em" }),
      r({ component: "text", variant: "lead" }, { fontSize: "15px", lineHeight: 1.6, letterSpacing: "-0.01em", color: "{color.text-muted}" }),
      r({ component: "text", variant: "small" }, { lineHeight: 1.54 }),
      r({ component: "text", variant: "label" }, { fontWeight: 600, fontSize: "11px", color: "{color.text-subtle}" }),
      r({ component: "link" }, { fontWeight: 530 }),

      /* ---------- floating glass nav: 42px, 12px radius, 1228px wide, 8px from the top ---------- */
      r({ component: "navbar" }, { bg: "transparent", borderBottomWidth: 0, paddingTop: "8px" }),
      r({ component: "navbar", part: "inner" }, {
        height: "42px",
        maxWidth: "1228px",
        width: "calc(100% - 16px)",
        paddingLeft: "12px",
        paddingRight: "8px",
        radius: "12px",
        bg: "rgb(249 249 249 / 0.92)",
        backdropBlur: "10px",
        gap: "16px",
        shadow: "inset 0 0 0 0.5px rgb(255 255 255 / 0.9), inset 0 1px #fff, 0 0 0 0.5px rgb(19 19 22 / 0.15), 0 1px 1px rgb(0 0 0 / 0.05), 0 2px 3px rgb(0 0 0 / 0.04), 0 4px 6px rgb(34 42 53 / 0.04)",
      }),
      r({ component: "navbar", part: "inner", mode: "dark" }, { bg: "rgb(33 33 38 / 0.9)", shadow: "inset 0 0 0 0.5px rgb(255 255 255 / 0.08), inset 0 1px rgb(255 255 255 / 0.06), 0 0 0 0.5px rgb(0 0 0 / 0.6), 0 4px 12px rgb(0 0 0 / 0.3)" }),
      r({ component: "navbar", part: "brand" }, { fontFamily: SANS, fontSize: "18px", fontWeight: 600, letterSpacing: "-0.03em", paddingRight: "12px", borderRightWidth: "1px", borderStyle: "solid", borderColor: "rgb(19 19 22 / 0.13)", borderTopWidth: 0, borderBottomWidth: 0, borderLeftWidth: 0 }),
      r({ component: "navbar", part: "brand", mode: "dark" }, { borderColor: "rgb(255 255 255 / 0.13)" }),
      r({ component: "navbar", part: "nav", bp: "md" }, { marginLeft: 0, gap: "16px" }),
      r({ component: "navbar", part: "link" }, { fontSize: "13px", fontWeight: 530, color: "{color.text}", paddingX: 0, height: "26px", bg: "transparent" }),
      r({ component: "navbar", part: "link", state: "hover" }, { bg: "transparent", color: "{color.text-muted}" }),
      r({ component: "navbar", part: "link", state: "current" }, { fontWeight: 530, color: "{color.text}" }),
      r({ component: "navbar", part: "actions", bp: "md" }, { marginLeft: "auto" }),
      r({ component: "navbar", part: "mobile" }, { bg: "{color.surface}", marginX: "8px", radius: "12px", marginTop: "4px", shadow: "{shadow.3}", borderTopWidth: 0 }),

      /* ---------- buttons: 30px, 6px radius, beveled ---------- */
      r({ component: "button" }, { fontSize: "13px", fontWeight: 500, letterSpacing: "-0.008em", paddingX: "12px", gap: "8px", transitionProperty: "filter, background-color, box-shadow, color", transitionDuration: 300 }),
      r({ component: "button", state: "active" }, { translateY: 0 }),
      r({ component: "button", size: "lg" }, { fontSize: "13px", paddingX: "16px", radius: "8px" }),
      r({ component: "button", size: "sm" }, { fontSize: "13px", paddingX: "12px" }),
      r({ component: "button", size: "xs" }, { fontSize: "12px", paddingX: "8px", radius: "5px" }),
      r({ component: "button", variant: "solid" }, { bg: "var(--bv-b)", color: "var(--bv-fg, #ffffff)", backgroundImage: BEVEL_IMG, backgroundSize: "100% 100%", shadow: BEVEL_SH, borderColor: "transparent" }, "Dark beveled button; the accent only on the one recommended action"),
      r({ component: "button", variant: "solid", state: "hover" }, { bg: "var(--bv-b)", brightness: 1.09 }),
      r({ component: "button", variant: "solid", state: "active" }, { brightness: 0.95, shadow: BEVEL_SH }),
      r({ component: "button", variant: "ink" }, { bg: "#42434d", color: "#ffffff", backgroundImage: BEVEL_IMG, backgroundSize: "100% 100%", shadow: "0 0 0 0.5px #26272d, inset 0 1px rgb(255 255 255 / 0.10), 0 1px 3px rgb(33 33 38 / 0.22)" }),
      r({ component: "button", variant: "danger" }, { "--bv-b": "#e02e2e", bg: "#e02e2e", backgroundImage: "linear-gradient(#ee5350, #e02e2e)", backgroundSize: "100% 100%", shadow: "inset 0 1px 1px rgb(255 255 255 / 0.14), 0 0 0 1px #e02e2e, 0 1px 0 1px #bf2020, 0 2px 2px rgb(0 0 0 / 0.16)" }),
      r({ component: "button", variant: "outline" }, { bg: "#ffffff", color: "#131316", borderColor: "transparent", shadow: WHITE_SH, backgroundImage: "linear-gradient(to top, rgb(0 0 0 / 0.024), transparent 62%)", backgroundSize: "100% 100%" }),
      r({ component: "button", variant: "outline", state: "hover" }, { bg: "#f7f7f8", borderColor: "transparent" }),
      r({ component: "button", variant: "outline", mode: "dark" }, { bg: "#2a2a30", color: "#ffffff", shadow: "0 0 0 0.5px rgb(0 0 0 / 0.6), inset 0 1px rgb(255 255 255 / 0.08), 0 1px 2px rgb(0 0 0 / 0.3)", backgroundImage: "none" }),
      r({ component: "button", variant: "outline", state: "hover", mode: "dark" }, { bg: "#33333a" }),
      r({ component: "button", variant: "ghost", state: "hover" }, { bg: "rgb(120 120 134 / 0.08)" }),
      r({ component: "button", variant: "soft" }, { bg: "rgb(19 19 22 / 0.05)", color: "{color.text}" }),
      r({ component: "button", variant: "soft", mode: "dark" }, { bg: "rgb(255 255 255 / 0.10)" }),
      r({ component: "button", variant: "link" }, { color: "{color.text}", fontWeight: 530, textDecorationLine: "none" }),
      r({ component: "button", variant: "link", state: "hover" }, { color: "{color.text-muted}" }),
      r({ component: "iconButton" }, { radius: "6px" }),
      r({ component: "iconButton", variant: "outline" }, { bg: "{color.surface}", borderColor: "transparent", shadow: WHITE_SH }),
      r({ component: "iconButton", variant: "ghost", state: "hover" }, { bg: "rgb(120 120 134 / 0.1)" }),

      /* ---------- sections and the dark chapter ---------- */
      r({ component: "section", variant: "muted" }, { bg: "#ffffff" }),
      r({ component: "section", variant: "muted", mode: "dark" }, { bg: "#0a0a0b" }),
      r({ component: "section", variant: "bordered" }, { borderColor: "{color.border}" }),
      r({ component: "section", variant: "accent" }, { bg: "{color.bg}" }),
      r({ component: "section", variant: "inverse" }, {
        bg: "#131316",
        clipPath: CUT,
        paddingTop: "calc(var(--n-size-section) + 44px)",
        marginTop: "-44px",
        gradient: { kind: "gradient", type: "radial", shape: "ellipse", at: "50% 0%", stops: [{ color: "color-mix(in oklab, #0f8a6d 16%, transparent)", pos: 0 }, { color: "transparent", pos: 60 }] },
        "--n-color-text-muted": "#9394a1",
        "--n-color-text-subtle": "#747686",
        "--n-color-border": "rgb(255 255 255 / 0.12)",
        "--n-color-surface": "#212126",
        "--n-color-surface-raised": "#212126",
        "--n-color-accent-text": ACCENT_DARK,
        "--bv-b": "#ffffff",
        "--bv-fg": "#131316",
        "--bv-card-sh": CARD_SH_DARK,
      }, "Near-black chapter rising into the page through 45-degree cuts"),
      r({ component: "section", variant: "inverse", mode: "dark" }, { bg: "#0a0a0b" }),

      /* ---------- hero ---------- */
      r({ component: "hero" }, { paddingTop: "clamp(6rem, 10vw, 9.5rem)", paddingBottom: "clamp(4rem, 8vw, 7.75rem)" }),
      r({ component: "hero", part: "title" }, { fontSize: "clamp(1.875rem, 1.2rem + 2.4vw, 3rem)", fontWeight: 700, letterSpacing: "-0.036em", lineHeight: 1.16, "word-spacing": "-0.02em" }),
      r({ component: "hero", part: "lead" }, { fontSize: "18px", lineHeight: 1.55, letterSpacing: "-0.012em", maxWidth: "43rem" }),
      r({ component: "hero", part: "copy" }, { gap: "16px" }),
      r({ component: "hero", part: "actions" }, { marginTop: "16px", gap: "12px" }),
      r({ component: "hero", part: "meta" }, { fontSize: "13px", marginTop: "8px" }),

      /* ---------- cards: white, no visible border, four-layer shadow, 16px radius ---------- */
      r({ component: "card" }, { borderColor: "transparent", borderWidth: 0, shadow: "var(--bv-card-sh)", "--n-card-pad": "var(--n-space-6)" }),
      r({ component: "card", variant: "outline" }, { bg: "{color.surface}", shadow: "0 0 0 0.5px rgb(19 19 22 / 0.15), 0 1px 1px rgb(0 0 0 / 0.04)" }),
      r({ component: "card", variant: "outline", mode: "dark" }, { shadow: CARD_SH_DARK }),
      r({ component: "card", state: "selected" }, {
        "--bv-b": "var(--n-color-accent)",
        "--bv-fg": "#ffffff",
        "--bv-hi": "0.13",
        shadow: "0 0 0 1px color-mix(in oklab, var(--n-color-accent) 40%, transparent), var(--bv-card-sh)",
        gradient: { kind: "gradient", type: "radial", shape: "ellipse", at: "50% 0%", stops: [{ color: "color-mix(in oklab, color-mix(in oklab, #0f8a6d 45%, #a8f0ff) 18%, transparent)", pos: 0 }, { color: "color-mix(in oklab, #0f8a6d 6%, transparent)", pos: 45 }, { color: "transparent", pos: 80 }] },
      }, "The recommended plan carries the accent button and a soft glow"),
      r({ component: "card", variant: "interactive", state: "hover" }, { translateY: 0, shadow: FLOAT_SH }),
      r({ component: "card", part: "eyebrow" }, { fontSize: "var(--bv-label-fs, 11px)", fontWeight: "var(--bv-label-fw, 600)", letterSpacing: "var(--bv-label-ls, 0.1em)", color: "{color.text-subtle}", marginBottom: "6px" }),
      r({ component: "card", part: "title" }, { fontSize: "15px", fontWeight: 600, letterSpacing: "-0.012em", lineHeight: 1.6 }),
      r({ component: "card", part: "description" }, { fontSize: "13px", lineHeight: 1.54, color: "{color.text-muted}" }),
      r({ component: "card", part: "body" }, { fontSize: "13px", lineHeight: 1.54 }),
      r({ component: "card", part: "footer" }, { borderColor: "{color.border-subtle}" }),

      r({ component: "feature", variant: "card" }, { radius: "16px", padding: "24px", borderWidth: 0, shadow: "var(--bv-card-sh)", gap: "8px" }),
      r({ component: "feature", variant: "card", state: "hover" }, { translateY: 0, shadow: FLOAT_SH }),
      r({ component: "feature", part: "icon" }, { size: "32px", radius: "6px", bg: "{color.surface}", color: "{color.text}", iconSize: "16px", iconStroke: 1.25, shadow: "0 2px 2px -1px rgb(0 0 0 / 0.15), 0 0 0 0.5px rgb(19 19 22 / 0.15)", marginBottom: "8px" }),
      r({ component: "feature", part: "icon", mode: "dark" }, { bg: "#2a2a31", shadow: "0 0 0 0.5px rgb(255 255 255 / 0.14), 0 2px 2px -1px rgb(0 0 0 / 0.4)" }),
      r({ component: "feature", part: "title" }, { fontSize: "13px", fontWeight: 530, letterSpacing: "-0.008em", lineHeight: 1.85 }),
      r({ component: "feature", part: "text" }, { fontSize: "13px", lineHeight: 1.54 }),

      r({ component: "box", variant: "surface" }, { borderWidth: 0, shadow: "var(--bv-card-sh)", radius: "16px" }),
      r({ component: "box", variant: "raised" }, { borderWidth: 0, shadow: "var(--bv-card-sh)", radius: "16px" }),

      /* ---------- numbers ---------- */
      r({ component: "stat", part: "value" }, { fontWeight: 600, letterSpacing: "-0.022em", fontSize: "{text.2xl}", lineHeight: 1.3 }),
      r({ component: "stat", size: "lg", part: "value" }, { fontSize: "{text.3xl}", lineHeight: 1.2 }),
      r({ component: "stat", part: "label" }, { fontSize: "var(--bv-label-fs, 11px)", fontWeight: "var(--bv-label-fw, 600)", letterSpacing: "var(--bv-label-ls, 0.1em)" }),
      r({ component: "stat", part: "meta" }, { fontSize: "11px" }),
      r({ component: "stat", variant: "card" }, { borderWidth: 0, shadow: "var(--bv-card-sh)", radius: "{radius.card}", padding: "20px" }),
      r({ component: "price", part: "amount" }, { fontWeight: 600, letterSpacing: "-0.022em" }),
      r({ component: "price", variant: "large", part: "amount" }, { fontSize: "32px", lineHeight: 1.5 }),
      r({ component: "price", part: "period" }, { fontSize: "13px" }),

      /* ---------- badges: tinted tags with an inner ring; the accent one is the floating note ---------- */
      r({ component: "badge" }, { fontFamily: SANS, textTransform: "none", letterSpacing: "0.015em", fontSize: "11px", fontWeight: 550, height: "18px", paddingX: "6px", radius: "4px", borderWidth: 0, color: "{color.text-muted}", ...TAG("120 120 134") }),
      r({ component: "badge", variant: "success" }, { color: "{color.success-text}", ...TAG("21 137 43") }),
      r({ component: "badge", variant: "danger" }, { color: "{color.danger-text}", ...TAG("224 46 46") }),
      r({ component: "badge", variant: "warning" }, { color: "{color.warning-text}", ...TAG("253 114 36") }),
      r({ component: "badge", variant: "info" }, { color: "{color.info-text}", ...TAG("35 109 215") }),
      r({ component: "badge", variant: "accent" }, { height: "26px", paddingX: "10px", radius: "13px", color: "{color.text}", fontWeight: 500, letterSpacing: "-0.008em", gradient: { kind: "gradient", type: "linear", angle: 180, stops: [{ color: "{color.surface}", pos: 0 }, { color: "{color.bg}", pos: 100 }] }, shadow: "0 0 0 0.5px color-mix(in oklab, var(--n-color-accent) 38%, #b7b8c2), 0 2px 6px color-mix(in oklab, var(--n-color-accent) 12%, transparent)" }),
      r({ component: "badge", variant: "inverse" }, { bg: "#ffffff", color: "#131316", shadow: "none" }),
      r({ component: "badge", variant: "outline" }, { bg: "transparent", shadow: "none", borderWidth: "1px", borderStyle: "dashed", borderColor: "rgb(120 120 134 / 0.5)" }),

      /* ---------- tabs and segmented: grey capsule with a raised white tab ---------- */
      r({ component: "tabs", variant: "pill", part: "list" }, { bg: "#ececee", padding: "1px", gap: 0, shadow: "inset 0 0 0 0.5px rgb(19 19 22 / 0.07), inset 0 1px 1px rgb(19 19 22 / 0.04)" }),
      r({ component: "tabs", variant: "pill", part: "list", mode: "dark" }, { bg: "#27272d", shadow: "inset 0 0 0 0.5px rgb(255 255 255 / 0.08)" }),
      r({ component: "tabs", variant: "pill", part: "trigger" }, { height: "32px", paddingX: "14px", fontSize: "13px", fontWeight: 500, color: "{color.text-muted}" }),
      r({ component: "tabs", variant: "pill", part: "trigger", state: "selected" }, { color: "{color.text}" }),
      r({ component: "tabs", variant: "pill", part: "indicator" }, { bg: "{color.surface}", shadow: "inset 0 1px #fff, inset 0 -1px rgb(110 118 140 / 0.12), 0 1px 1px -0.5px rgb(35 38 48 / 0.16), 0 2px 4px -1px rgb(50 54 68 / 0.1)" }),
      r({ component: "tabs", variant: "pill", part: "indicator", mode: "dark" }, { bg: "#3a3a42", shadow: "inset 0 1px rgb(255 255 255 / 0.08)" }),
      r({ component: "tabs", variant: "line", part: "list" }, { gap: "24px", borderColor: "{color.border}" }),
      r({ component: "tabs", variant: "line", part: "trigger" }, { paddingX: 0, height: "37px", fontSize: "var(--bv-tab-fs, 13px)", fontWeight: "var(--bv-label-fw, 500)", color: "{color.text-muted}" }),
      r({ component: "tabs", variant: "line", part: "trigger", state: "selected" }, { color: "{color.text}" }),
      r({ component: "tabs", variant: "line", part: "indicator" }, { height: "1px", bg: "{color.text}", radius: 0 }),
      r({ component: "segmented" }, { bg: "#ececee", borderWidth: 0, padding: "1px", height: "34px", radius: "17px", shadow: "inset 0 0 0 0.5px rgb(19 19 22 / 0.07), inset 0 1px 1px rgb(19 19 22 / 0.04)", fontSize: "13px" }),
      r({ component: "segmented", mode: "dark" }, { bg: "#27272d", shadow: "inset 0 0 0 0.5px rgb(255 255 255 / 0.08)" }),
      r({ component: "segmented", part: "item" }, { paddingX: "14px", radius: "16px", color: "{color.text-muted}", fontWeight: 500 }),
      r({ component: "segmented", part: "item", state: "selected" }, { color: "{color.text}" }),
      r({ component: "segmented", part: "thumb" }, { radius: "16px", bg: "{color.surface}", borderWidth: 0, top: "1px", bottom: "1px", shadow: "inset 0 1px #fff, inset 0 -1px rgb(110 118 140 / 0.12), 0 1px 1px -0.5px rgb(35 38 48 / 0.16), 0 2px 4px -1px rgb(50 54 68 / 0.1)" }),
      r({ component: "segmented", variant: "pill", part: "thumb" }, { bg: "{color.surface}" }),
      r({ component: "segmented", variant: "pill", part: "item", state: "selected" }, { color: "{color.text}" }),
      r({ component: "segmented", part: "thumb", mode: "dark" }, { bg: "#3a3a42", shadow: "inset 0 1px rgb(255 255 255 / 0.08)" }),

      /* ---------- inputs: 32px fields drawn by a shadow ring, accent focus ---------- */
      r({ component: "input", part: "control" }, { height: "32px", bg: "{color.surface}", borderWidth: 0, shadow: FIELD_SH, fontSize: "14px", radius: "6px" }),
      r({ component: "input", part: "control", state: "focus" }, { shadow: "{shadow.halo}" }),
      r({ component: "input", part: "control", state: "error" }, { shadow: "0 0 0 1px var(--n-color-danger), 0 0 0 4px rgb(224 46 46 / 0.1)" }),
      r({ component: "input", part: "control", mode: "dark" }, { shadow: "0 0 0 1px rgb(255 255 255 / 0.12), 0 1px 2px rgb(0 0 0 / 0.3)" }),
      r({ component: "input", part: "label" }, { fontSize: "13px", fontWeight: 500 }),
      r({ component: "input", part: "optional" }, { fontFamily: SANS, textTransform: "none", letterSpacing: 0, fontSize: "11px", bg: "{color.surface-sunken}", radius: "3px", paddingX: "5px" }),
      r({ component: "input", part: "hint" }, { fontSize: "12px" }),
      r({ component: "textarea", part: "control" }, { bg: "{color.surface}", borderWidth: 0, shadow: FIELD_SH, fontSize: "14px" }),
      r({ component: "textarea", part: "control", state: "focus" }, { shadow: "{shadow.halo}" }),
      r({ component: "textarea", part: "label" }, { fontSize: "13px", fontWeight: 500 }),
      r({ component: "select", part: "trigger" }, { height: "32px", bg: "{color.surface}", borderWidth: 0, shadow: "0 0 0 1px rgb(0 0 0 / 0.1), 0 2px 2px -1px rgb(0 0 0 / 0.06), 0 4px 4px -2px rgb(0 0 0 / 0.04)", fontWeight: 550, fontSize: "14px" }),
      r({ component: "select", part: "label" }, { fontSize: "13px", fontWeight: 500 }),
      r({ component: "switch", part: "track" }, { width: "26px", height: "18px", bg: "#dbdbe0", borderWidth: 0, shadow: "inset 0 0 0 1px rgb(0 0 0 / 0.08)" }),
      r({ component: "switch", part: "track", mode: "dark" }, { bg: "#373840" }),
      r({ component: "switch", part: "thumb" }, { size: "14px", bg: "#fdfdfd", borderWidth: 0, shadow: "0 1px 2px rgb(0 0 0 / 0.2)" }),
      r({ component: "switch", state: "selected", part: "thumb" }, { translateX: "8px" }),

      /* ---------- accordion, quote, media, avatar ---------- */
      r({ component: "accordion" }, { borderTopWidth: 0 }),
      r({ component: "accordion", part: "item" }, { borderColor: "{color.border-subtle}" }),
      r({ component: "accordion", part: "trigger" }, { fontSize: "15px", lineHeight: 1.6, fontWeight: 500, paddingY: "24px" }),
      r({ component: "accordion", part: "trigger", state: "hover" }, { color: "{color.text}" }),
      r({ component: "accordion", part: "content" }, { fontSize: "13px", lineHeight: 1.54 }),
      r({ component: "accordion", variant: "separated" }, { gap: "8px" }),
      r({ component: "accordion", variant: "separated", part: "item" }, { borderWidth: 0, radius: "12px", shadow: "var(--bv-card-sh)", paddingX: "24px" }),
      r({ component: "quote", variant: "card" }, { borderWidth: 0, radius: "12px", padding: "20px", bg: "{color.surface}", shadow: "0 0 0 0.5px rgb(19 19 22 / 0.10), 0 1px 2px -1px rgb(0 0 0 / 0.08), 0 4px 8px -4px rgb(0 0 0 / 0.06), inset 0 0 24px #fff" }),
      r({ component: "quote", variant: "card", mode: "dark" }, { shadow: CARD_SH_DARK }),
      r({ component: "quote", part: "text" }, { fontFamily: SANS, fontSize: "15px", lineHeight: 1.6, letterSpacing: "-0.01em" }),
      r({ component: "quote", variant: "card", part: "text" }, { fontSize: "13px", lineHeight: 1.54 }),
      r({ component: "quote", variant: "large", part: "text" }, { fontSize: "{text.3xl}", fontWeight: 600, lineHeight: 1.18, letterSpacing: "-0.019em" }),
      r({ component: "quote", part: "cite" }, { fontSize: "11px" }),
      r({ component: "media" }, { radius: "12px", shadow: "var(--bv-card-sh)" }),
      r({ component: "avatar" }, { borderWidth: 0, shadow: "inset 0 0.5px rgb(255 255 255 / 0.7), 0 0 0 0.5px rgb(0 0 0 / 0.22), 0 1px 2px -1px rgb(0 0 0 / 0.45)" }),

      /* ---------- table: dotted dividers, 13px; in the app a pale tray with white rows ---------- */
      r({ component: "table", variant: "boxed" }, { radius: "16px", bg: "var(--bv-tray)", borderWidth: 0, padding: "0 4px 4px", shadow: "none" }),
      r({ component: "table", part: "head" }, { bg: "transparent" }),
      r({ component: "table", part: "th" }, { fontFamily: SANS, textTransform: "none", letterSpacing: "-0.007em", fontSize: "var(--bv-th-fs, 13px)", fontWeight: 550, color: "{color.text-muted}", paddingX: "20px", paddingY: "12px", borderColor: "transparent" }),
      r({ component: "table", part: "td" }, { fontSize: "var(--bv-td-fs, 13px)", paddingX: "20px", paddingY: "16px", bg: "{color.surface}", borderColor: "{color.border}", color: "{color.text}" }),
      r({ component: "table", part: "row", state: "hover" }, { bg: "transparent" }),
      r({ component: "table", variant: "plain", part: "td" }, { bg: "transparent" }),
      r({ component: "progress", part: "track" }, { bg: "#e3e3e7" }),
      r({ component: "progress", part: "track", mode: "dark" }, { bg: "#2f3037" }),

      /* ---------- footer ---------- */
      r({ component: "footer" }, { borderTopWidth: 0, paddingTop: "92px", paddingBottom: "72px" }),
      r({ component: "footer", part: "title" }, { fontFamily: SANS, fontSize: "13px", fontWeight: 450, textTransform: "none", letterSpacing: 0, color: "#9394a1", marginBottom: "4px" }),
      r({ component: "footer", part: "column" }, { gap: "12px" }),
      r({ component: "footer", part: "link" }, { fontSize: "13px", fontWeight: 500, color: "{color.text}" }),
      r({ component: "footer", part: "link", state: "hover" }, { color: "{color.text-muted}" }),
      r({ component: "footer", part: "brand" }, { fontSize: "13px" }),
      r({ component: "footer", part: "bottom" }, { fontSize: "11px", borderColor: "{color.border-subtle}" }),

      /* ---------- dashboard: the light console ---------- */
      r({ component: "appShell" }, { ...CONSOLE, bg: "{color.bg}" }, "Dashboard mode: white page, pale tray sidebar, accent on the primary button"),
      r({ component: "appShell", mode: "light" }, CONSOLE_LIGHT),
      r({ component: "appShell", mode: "dark" }, CONSOLE_DARK),
      r({ component: "appShell", part: "bar" }, { height: "52px", paddingY: 0, paddingX: "16px", bg: "{color.bg}", backdropBlur: "0px", borderColor: "{color.border}" }),
      r({ component: "appShell", part: "content" }, { paddingTop: "20px", paddingX: "24px", width: "100%", maxWidth: "75rem", marginX: "auto" }),
      r({ component: "sidebar", variant: "sunken" }, { bg: "var(--bv-tray)" }),
      r({ component: "sidebar" }, { bg: "var(--bv-tray)", borderRightWidth: 0, shadow: "inset -1px 0 0 var(--n-color-border)", padding: "12px", gap: "12px" }),
      r({ component: "sidebar", part: "header" }, { height: "36px", paddingX: "6px", fontWeight: 550, fontSize: "14px", letterSpacing: "-0.02em" }),
      r({ component: "sidebar", part: "section" }, { gap: "1px" }),
      r({ component: "sidebar", part: "sectionLabel" }, { fontFamily: SANS, fontSize: "13px", textTransform: "none", letterSpacing: 0, fontWeight: 500, color: "{color.text-muted}", paddingX: "6px", marginBottom: "4px" }),
      r({ component: "sidebar", part: "item" }, { height: "32px", paddingX: "6px", gap: "8px", radius: "6px", fontSize: "14px", color: "{color.text}" }),
      r({ component: "sidebar", part: "item", state: "hover" }, { bg: "rgb(120 120 134 / 0.08)", color: "{color.text}" }),
      r({ component: "sidebar", part: "item", state: "current" }, { bg: "var(--bv-active)", shadow: "none", fontWeight: 420 }),
      r({ component: "sidebar", part: "itemIcon" }, { iconSize: "16px", iconStroke: 1.5, color: "#90909d" }),
      r({ component: "sidebar", part: "count" }, { fontFamily: SANS, fontSize: "12px", color: "{color.text-muted}" }),
      r({ component: "sidebar", part: "footer" }, { borderWidth: 0, borderTopWidth: "1px", borderStyle: "solid", borderColor: "{color.border}", marginX: "-12px", paddingX: "12px", paddingTop: "10px" }),
      r({ component: "pageHeader" }, { paddingBottom: "22px", marginBottom: "8px", borderBottomWidth: "1px", borderStyle: "solid", borderColor: "{color.border}", borderTopWidth: 0, borderLeftWidth: 0, borderRightWidth: 0, alignItems: "center" }),
      r({ component: "pageHeader", part: "title" }, { fontSize: "20px", fontWeight: 550, lineHeight: 1.4, letterSpacing: "-0.018em" }),
      r({ component: "pageHeader", part: "description" }, { fontSize: "12px", lineHeight: 1.33, letterSpacing: 0, color: "{color.text-muted}" }),
      r({ component: "pageHeader", part: "eyebrow" }, { fontFamily: SANS, textTransform: "none", letterSpacing: 0, fontSize: "12px", fontWeight: 550, color: "{color.text-muted}" }),
      r({ component: "dataList", part: "label" }, { fontSize: "12px", fontWeight: 550, color: "{color.text-muted}" }),
      r({ component: "dialog", part: "panel" }, { radius: "12px", shadow: "{shadow.4}", borderWidth: 0 }),
      r({ component: "dropdown", part: "content" }, { radius: "8px", shadow: "{shadow.4}", borderWidth: 0 }),
      r({ component: "chart", part: "bar" }, { radius: "3px" }),
    ],
    guide: {
      feel: "Precise, quiet and well machined: paper-grey pages, white cards whose edges come from four thin shadow layers rather than lines, very tight bold headlines over small calm 13-15px text. Buttons are small 30px beveled pieces, dark by default; the one accent colour is rationed to a few small places. Dark chapters slot into the light page through 45-degree cut corners. In the product it is a light console: white panels in pale grey trays and a grey sidebar.",
      product: "",
      packs: [],
      rules: [
        { id: "bv-accent", kind: "do", text: "Ration the accent: eyebrows on at most two sections, the active dot, chart bars, small status chips and one accent button for the recommended action. Never a filled block." },
        { id: "bv-cards", kind: "do", text: "Cards are white, 16px radius, 24px padding, with the four-layer shadow and no visible border." },
        { id: "bv-type", kind: "do", text: "Headlines 700 at -0.035em on two balanced lines; section titles 32px at 600; almost everything else 13px or 15px." },
        { id: "bv-buttons", kind: "do", text: "Buttons are 30px high, 6px radius and beveled (ring, top highlight, stepped sheen); the hero offers one dark button beside one white one." },
        { id: "bv-bands", kind: "dont", text: "No tinted or coloured section bands, no gradient text and no large drop shadows; light sections are separated by space alone." },
        { id: "bv-chapters", kind: "do", text: "Give a light page one or two near-black chapters, joined to it by the 45-degree cut." },
        { id: "bv-glass", kind: "dont", text: "No glass panels other than the floating nav, no pill-shaped buttons outside the hero action, no icon in a coloured circle." },
        { id: "bv-console", kind: "do", text: "In the app keep a light console: 14px/420 text, 550 titles, a pale tray sidebar with 32px items, tables in a tray with white rows." },
      ],
      lessons: "",
      language: "English and Persian (RTL)",
    },
  },
);
