import { createSystem, r } from "../../system";
import type { Props } from "../../types";

/* ------------------------------------------------------------------ *
 * Noir: made from the resend-design skill (~/.claude/skills/resend-design).
 * Style reference: Resend.
 *
 * Dark-first. Marketing (outside the app shell) is a black "photo studio":
 * pure #000 from top to bottom, a high-contrast serif for page titles,
 * grotesk headlines at weight 400 that fade diagonally from white to half
 * white, Inter text in grey, dark glass buttons with 16px corners (white only
 * on hover), 24px hairline frames that dissolve towards the bottom and an
 * accent used only as light (charts, one tag, switches, focus).
 * Dashboard (inside appShell) is the skill's flat console: Inter 14px, a
 * hairline sidebar, 12px-radius pill tabs and controls, outlined cards, one
 * white main button and a grotesk page title. Light mode follows the skill's
 * own data-theme="light" console values (black main button); the light
 * marketing page is derived from it (white page, ink headlines fading to grey).
 * Rules that differ between the two read `--nr-*` variables set on appShell.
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

const ACCENT = "#ff8a3d";

/* [light, dark] */
const c = colors({
  bg: ["#fdfdfd", "#000000"],
  surface: ["#ffffff", "#111111"],
  "surface-raised": ["#ffffff", "#111111"],
  "surface-sunken": ["#f1f1f1", "#141517"],
  "surface-inverse": ["#000000", "#ffffff"],
  overlay: ["rgb(253 253 253 / 0.9)", "rgb(0 0 0 / 0.88)"],
  text: ["#191919", "#f0f0f0"],
  "text-muted": ["#4d4d4d", "#a1a4a5"],
  "text-subtle": ["#6b6b6b", "#808587"],
  "text-inverse": ["#ffffff", "#000000"],
  "text-on-accent": ["#000000", "#000000"],
  border: ["#d7d7d7", "rgb(214 235 253 / 0.19)"],
  "border-strong": ["#b5b5b5", "rgb(214 235 253 / 0.32)"],
  "border-subtle": ["#e4e4e4", "rgb(217 237 254 / 0.1)"],
  accent: ["color-mix(in oklab, #ff8a3d 74%, black)", ACCENT],
  "accent-hover": ["color-mix(in oklab, #ff8a3d 64%, black)", "color-mix(in oklab, #ff8a3d 80%, white)"],
  "accent-soft": ["color-mix(in oklab, #ff8a3d 14%, white)", "color-mix(in oklab, #ff8a3d 27%, black)"],
  "accent-text": ["color-mix(in oklab, #ff8a3d 62%, black)", "color-mix(in oklab, #ff8a3d 62%, white)"],
  success: ["#24803d", "#3dd68c"],
  "success-soft": ["color-mix(in oklab, #24803d 14%, white)", "color-mix(in oklab, #3dd68c 27%, black)"],
  "success-text": ["#1f6f35", "#3dd68c"],
  warning: ["#8f5f00", "#ffca16"],
  "warning-soft": ["color-mix(in oklab, #ffca16 22%, white)", "color-mix(in oklab, #ffca16 27%, black)"],
  "warning-text": ["#7a5100", "#ffca16"],
  danger: ["#d3292f", "#ff6465"],
  "danger-soft": ["color-mix(in oklab, #d3292f 12%, white)", "color-mix(in oklab, #ff9592 27%, black)"],
  "danger-text": ["#b71f25", "#ff9592"],
  info: ["#0b68cb", "#70b8ff"],
  "info-soft": ["color-mix(in oklab, #0b68cb 12%, white)", "color-mix(in oklab, #70b8ff 27%, black)"],
  "info-text": ["#0b5bb0", "#70b8ff"],
  focus: ["color-mix(in oklab, #191919 55%, white)", "color-mix(in oklab, #ff8a3d 60%, white)"],
  selection: ["rgb(0 0 0 / 0.12)", "rgb(255 255 255 / 0.2)"],
  link: ["#191919", "#f0f0f0"],
  shadow: ["#000000", "#000000"],
  "chart-1": ["color-mix(in oklab, #ff8a3d 74%, black)", ACCENT],
  "chart-2": ["#b5b5b5", "#52595b"],
  "chart-3": ["#767676", "#a1a4a5"],
  "chart-4": ["#191919", "#f0f0f0"],
  "chart-5": ["#0b68cb", "#70b8ff"],
  "chart-6": ["#d7d7d7", "#2b2f34"],
});

const SERIF = "var(--font-instrument-serif), var(--font-vazirmatn), Georgia, serif";
const DISPLAY = "var(--font-familjen), var(--font-vazirmatn), 'Helvetica Neue', Arial, sans-serif";
const SANS = "var(--font-inter), var(--font-vazirmatn), ui-sans-serif, system-ui, sans-serif";
const TITLE = "var(--font-host-grotesk), var(--font-inter), var(--font-vazirmatn), sans-serif";
const MONO = "var(--font-jetbrains), ui-monospace, Menlo, monospace";

/* The diagonal fade on titles, headlines and big figures: full ink at 30% to half ink. */
const FADE: Props = {
  gradient: { kind: "gradient", type: "linear", angle: 135, stops: [{ color: "{color.text}", pos: 30 }, { color: "color-mix(in oklab, var(--n-color-text) 50%, transparent)", pos: 100 }] },
  backgroundClip: "text",
  "-webkit-text-fill-color": "transparent",
};
/* Dark glass button. */
const GLASS: Props = {
  bg: "transparent",
  gradient: { kind: "gradient", type: "linear", angle: 104, stops: [{ color: "var(--nr-glass-a)", pos: 5 }, { color: "var(--nr-glass-b)", pos: 100 }] },
  borderWidth: "2px",
  borderColor: "var(--nr-glass-edge)",
  backdropBlur: "25px",
  shadow: "0 1px 3px rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
  color: "var(--nr-sol-fg, var(--n-color-text))",
};
/* A hairline frame that dissolves towards the bottom, light on its top edge. */
const FRAME: Props = {
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: "var(--nr-line-2)",
  borderBottomColor: "transparent",
  shadow: "none",
};
const CARD_FILL: Props = {
  bg: "transparent",
  gradient: { kind: "gradient", type: "linear", angle: 180, stops: [{ color: "var(--nr-card-a)", pos: 0 }, { color: "var(--nr-card-b)", pos: 100 }] },
};
const TAG = (c: string): Props => ({ color: c, bg: `color-mix(in oklab, ${c} var(--nr-tag-mix), var(--n-color-bg))`, borderColor: "transparent" });

const OUT: Props = {
  "--nr-text": "var(--n-color-text)",
  "--nr-muted": "var(--n-color-text-muted)",
  "--nr-subtle": "var(--n-color-text-subtle)",
  "--nr-border": "var(--n-color-border)",
};

/* Console tokens: Inter 14px, 12px radii, 32px controls, a grotesk title. */
const CONSOLE: Props = {
  "--n-font-heading": TITLE,
  "--n-font-display": TITLE,
  "--n-type-label-font": SANS,
  "--n-type-label-case": "none",
  "--n-tracking-caps": "0em",
  "--n-weight-heading": "500",
  "--n-text-base": "14px",
  "--n-text-lg": "15px",
  "--n-text-2xl": "20px",
  "--n-text-3xl": "24px",
  "--n-text-4xl": "28px",
  "--n-radius-card": "16px",
  "--n-radius-control": "12px",
  "--n-radius-input": "12px",
  "--n-size-control-md": "32px",
  "--n-size-control-sm": "32px",
  "--n-size-control-xs": "24px",
  "--nr-btn-fs": "14px",
  "--nr-btn-fw": "500",
  "--nr-card-a": "transparent",
  "--nr-card-b": "transparent",
  "--nr-card-bottom": "var(--nr-line-2)",
  "--nr-fade-clip": "border-box",
  "--nr-fade-fill": "currentColor",
  "--nr-label-fs": "12px",
  "--nr-label-case": "none",
  "--nr-label-ls": "0",
  "--nr-glass-a": "var(--nr-inv)",
  "--nr-glass-b": "var(--nr-inv)",
  "--nr-glass-edge": "transparent",
  "--nr-sol-fg": "var(--nr-inv-fg)",
  "--nr-glass-hover": "var(--nr-inv-h)",
  "--nr-glass-hover-fg": "var(--nr-inv-fg)",
  "--nr-out-bg": "var(--n-color-surface-sunken)",
  "--nr-out-bd": "var(--n-color-border-strong)",
  "--nr-out-bg-h": "var(--nr-fill-2)",
  fontFamily: SANS,
  fontSize: "14px",
  lineHeight: 1.43,
};
const CONSOLE_DARK: Props = {
  "--n-color-bg": "#000000",
  "--n-color-surface": "#151619",
  "--n-color-surface-raised": "#151619",
  "--n-color-surface-sunken": "#151619",
  "--n-color-border": "#212629",
  "--n-color-border-subtle": "#191b1e",
  "--n-color-border-strong": "#2b2f34",
  "--n-color-text-subtle": "#808587",
  "--nr-line-2": "#212629",
  "--nr-fill-2": "#1d2225",
  ...OUT,
};
const CONSOLE_LIGHT: Props = {
  "--n-color-bg": "#fdfdfd",
  "--n-color-surface": "#e9e9e9",
  "--n-color-surface-raised": "#ffffff",
  "--n-color-surface-sunken": "#e9e9e9",
  "--n-color-border": "#d7d7d7",
  "--n-color-border-subtle": "#eeeeee",
  "--n-color-border-strong": "#c6c6c6",
  "--nr-line-2": "#d7d7d7",
  "--nr-fill-2": "#dadada",
  ...OUT,
};

export const noir = createSystem(
  {
    id: "noir",
    name: "Noir",
    description: "A black photo-studio look: pure black pages, a high-contrast serif title, light grotesk headlines that fade from white to grey, dark glass buttons, hairline frames that dissolve and one accent used only as light.",
    tags: ["preset", "saas", "premium", "dark-first", "landing", "dashboard"],
  },
  {
    tokens: {
      ...c.tokens,
      "font.display": DISPLAY,
      "font.heading": DISPLAY,
      "font.body": SANS,
      "font.mono": MONO,
      "type.label-font": SANS,
      "type.label-case": "uppercase",
      "type.heading-stretch": 100,
      "type.measure": "43rem",
      "weight.heading": 400,
      "weight.medium": 500,
      "weight.semibold": 600,
      "weight.bold": 600,
      "text.xs": "0.75rem",
      "text.sm": "0.875rem",
      "text.base": "1rem",
      "text.lg": "1.125rem",
      "text.xl": "1.25rem",
      "text.2xl": "clamp(1.75rem, 1.3rem + 1.4vw, 2.3rem)",
      "text.3xl": "clamp(2.25rem, 1.4rem + 2.8vw, 3.625rem)",
      "text.4xl": "clamp(2.5rem, 1.5rem + 3.2vw, 4rem)",
      "text.5xl": "clamp(3rem, 1.4rem + 5vw, 4.8rem)",
      "text.display": "clamp(3.25rem, 1.2rem + 6.4vw, 6rem)",
      "leading.tight": 1.1,
      "leading.snug": 1.3,
      "leading.normal": 1.5,
      "leading.relaxed": 1.6,
      "tracking.tighter": "-0.034em",
      "tracking.tight": "-0.02em",
      "tracking.normal": "0em",
      "tracking.wide": "0.02em",
      "tracking.caps": "0.02em",
      "radius.base": "8px",
      "radius.control": "16px",
      "radius.input": "12px",
      "radius.card": "24px",
      "radius.overlay": "16px",
      "radius.badge": "6px",
      "size.container": "80rem",
      "size.container-narrow": "64rem",
      "size.gutter": "24px",
      "size.section": "clamp(4.5rem, 9vw, 9rem)",
      "size.control-xs": "28px",
      "size.control-sm": "40px",
      "size.control-md": "44px",
      "size.control-lg": "48px",
      "size.sidebar": "15.625rem",
      "shadow.1": "none",
      "shadow.2": "none",
      "shadow.3": "0 10px 24px -6px rgb(0 0 0 / 0.16)",
      "shadow.4": "0 10px 24px -6px rgb(0 0 0 / 0.2)",
      "shadow.5": "0 24px 48px -12px rgb(0 0 0 / 0.3)",
      "shadow.press": "none",
      "shadow.halo": "0 0 0 2px var(--n-color-surface-sunken), 0 0 0 3px var(--n-color-border-strong)",
      "duration.instant": 80,
      "duration.fast": 150,
      "duration.base": 200,
      "duration.slow": 400,
      "duration.slower": 700,
      "easing.standard": bz([0.4, 0, 0.2, 1]),
      "easing.enter": bz([0.16, 1, 0.3, 1]),
      "motion.page-effect": "fade",
      "motion.page-duration": 300,
      "focus.width": "2px",
      "focus.offset": "3px",
    },
    dark: {
      ...c.dark,
      "shadow.3": "0 10px 24px -6px rgb(0 0 0 / 0.7)",
      "shadow.4": "0 10px 24px -6px rgb(0 0 0 / 0.7)",
      "shadow.halo": "0 0 0 2px #1d2225, 0 0 0 3px #2b2f34",
    },
    rules: [
      r({}, {
        fontFamily: SANS,
        "-webkit-font-smoothing": "antialiased",
        "--nr-glass-a": "rgb(0 0 0 / 0.03)",
        "--nr-glass-b": "rgb(0 0 0 / 0.06)",
        "--nr-glass-edge": "rgb(0 0 0 / 0.06)",
        "--nr-glass-hover": "rgb(0 0 0 / 0.9)",
        "--nr-glass-hover-fg": "#ffffff",
        "--nr-line-2": "#dcdcdc",
        "--nr-card-a": "#f6f6f6",
        "--nr-card-b": "#ffffff",
        "--nr-tag-mix": "14%",
        "--nr-inv": "#000000",
        "--nr-inv-fg": "#ffffff",
        "--nr-inv-h": "#2a2a2a",
        "--nr-fill-2": "#dadada",
        ...OUT,
      }),
      r({ mode: "dark" }, {
        "--nr-glass-a": "rgb(253 253 253 / 0.05)",
        "--nr-glass-b": "rgb(240 240 228 / 0.1)",
        "--nr-glass-edge": "rgb(255 255 255 / 0.05)",
        "--nr-glass-hover": "rgb(255 255 255 / 0.9)",
        "--nr-glass-hover-fg": "#000000",
        "--nr-line-2": "rgb(217 237 254 / 0.145)",
        "--nr-card-a": "#111111",
        "--nr-card-b": "rgb(0 0 0 / 0.5)",
        "--nr-tag-mix": "27%",
        "--nr-inv": "#ffffff",
        "--nr-inv-fg": "#000000",
        "--nr-inv-h": "#e2e3e4",
        "--nr-fill-2": "#1d2225",
      }),

      /* ---------- type: serif titles, fading grotesk headlines, grey Inter text ---------- */
      r({ component: "heading" }, { fontWeight: 400 }),
      r({ component: "heading", variant: "display" }, { fontFamily: SERIF, letterSpacing: "-0.02em", lineHeight: 1, paddingBottom: "0.12em", ...FADE }),
      r({ component: "heading", variant: "h1" }, { fontFamily: SERIF, fontSize: "{text.5xl}", letterSpacing: "-0.02em", lineHeight: 1, paddingBottom: "0.12em", ...FADE }),
      r({ component: "heading", variant: "h2" }, { letterSpacing: "-0.034em", lineHeight: 1.15, paddingBottom: "0.08em", ...FADE }),
      r({ component: "heading", variant: "h3" }, { letterSpacing: "-0.034em", lineHeight: 1.27, color: "color-mix(in oklab, var(--n-color-text) 94%, transparent)" }),
      r({ component: "heading", variant: "h4" }, { letterSpacing: "0.008em", lineHeight: 1.3 }),
      r({ component: "heading", variant: "h5" }, { fontSize: "16.5px", letterSpacing: "-0.03em", lineHeight: 1.45 }),
      r({ component: "heading", variant: "eyebrow" }, { fontFamily: SANS, textTransform: "none", letterSpacing: 0, fontSize: "1rem", fontWeight: 400, lineHeight: 1.5, color: "{color.text-muted}" }),
      r({ component: "heading", part: "accent" }, { color: "{color.accent-text}" }),
      r({ component: "text", variant: "lead" }, { fontSize: "18px", lineHeight: 1.5, color: "{color.text-muted}" }),
      r({ component: "text", variant: "body" }, { color: "{color.text-muted}" }),
      r({ component: "text", variant: "small" }, { fontSize: "14px", lineHeight: 1.6 }),
      r({ component: "text", variant: "label" }, { fontSize: "12px", color: "{color.text-muted}", letterSpacing: "0.02em" }),
      r({ component: "link" }, { color: "{color.text}", textDecorationLine: "underline", textDecorationThickness: "1px", textUnderlineOffset: "3px", textDecorationColor: "color-mix(in oklab, var(--n-color-text) 45%, transparent)" }),
      r({ component: "link", variant: "subtle" }, { color: "{color.text-muted}", textDecorationLine: "none", fontWeight: 500 }),
      r({ component: "link", variant: "nav" }, { textDecorationLine: "none" }),

      /* ---------- header: 58px, transparent, blurred glass ---------- */
      r({ component: "navbar" }, { bg: "color-mix(in oklab, var(--n-color-bg) 60%, transparent)", backdropBlur: "12px", borderBottomWidth: 0 }),
      r({ component: "navbar", part: "inner" }, { height: "58px" }),
      r({ component: "navbar", part: "brand" }, { fontFamily: SANS, fontWeight: 600, fontSize: "16px", letterSpacing: "-0.02em" }),
      r({ component: "navbar", part: "nav", bp: "md" }, { marginLeft: "auto", marginRight: "auto", gap: 0 }),
      r({ component: "navbar", part: "link" }, { fontSize: "14px", fontWeight: 500, color: "{color.text-muted}", paddingX: "11px", bg: "transparent" }),
      r({ component: "navbar", part: "link", state: "hover" }, { color: "{color.text}", bg: "transparent" }),
      r({ component: "navbar", part: "link", state: "current" }, { color: "{color.text}", fontWeight: 500 }),
      r({ component: "navbar", part: "actions" }, { gap: "12px" }),

      /* ---------- buttons: glass, 16px corners, white only on hover; one quiet text action beside ---------- */
      r({ component: "button" }, { fontFamily: SANS, fontWeight: "var(--nr-btn-fw, 600)", fontSize: "var(--nr-btn-fs, 1rem)", paddingX: "20px", letterSpacing: 0, transitionProperty: "background-color, background-image, color, border-color", transitionDuration: 200 }),
      r({ component: "button", state: "active" }, { translateY: 0 }),
      r({ component: "button", size: "sm" }, { fontSize: "var(--nr-btn-fs, 14px)", paddingX: "16px", radius: "var(--nr-btn-r-sm, 14px)" }),
      r({ component: "button", size: "xs" }, { fontSize: "12px", paddingX: "8px", radius: "8px" }),
      r({ component: "button", variant: "solid" }, { ...GLASS }, "Glass main button (white fill only on hover)"),
      r({ component: "button", variant: "solid", state: "hover" }, { bg: "var(--nr-glass-hover)", color: "var(--nr-glass-hover-fg)" }),
      r({ component: "button", variant: "outline" }, { bg: "var(--nr-out-bg, transparent)", borderColor: "var(--nr-out-bd, transparent)", shadow: "none", color: "{color.text-muted}" }),
      r({ component: "button", variant: "outline", state: "hover" }, { color: "{color.text}", borderColor: "var(--nr-out-bd, transparent)", bg: "var(--nr-out-bg-h, transparent)" }),
      r({ component: "button", variant: "ghost" }, { color: "{color.text-muted}" }),
      r({ component: "button", variant: "ghost", state: "hover" }, { color: "{color.text}", bg: "transparent" }),
      r({ component: "button", variant: "soft" }, { ...GLASS }),
      r({ component: "button", variant: "ink" }, { bg: "var(--nr-inv)", color: "var(--nr-inv-fg)", shadow: "none" }),
      r({ component: "button", variant: "ink", state: "hover" }, { bg: "var(--nr-inv-h)", opacity: 1 }),
      r({ component: "button", variant: "danger" }, { bg: "color-mix(in srgb, var(--n-color-danger) 14%, var(--n-color-bg))", borderColor: "color-mix(in srgb, var(--n-color-danger) 26%, var(--n-color-bg))", color: "{color.danger}", shadow: "none" }),
      r({ component: "button", variant: "danger", state: "hover" }, { bg: "color-mix(in srgb, var(--n-color-danger) 22%, var(--n-color-bg))", brightness: 1 }),
      r({ component: "button", variant: "link" }, { color: "{color.text}", textDecorationColor: "color-mix(in oklab, currentColor 45%, transparent)" }),
      r({ component: "iconButton" }, { radius: "12px" }),
      r({ component: "iconButton", variant: "outline" }, { bg: "{color.surface-sunken}", borderColor: "{color.border-strong}", shadow: "none" }),

      /* ---------- sections: black top to bottom, no bands; light rests on top edges ---------- */
      r({ component: "section", variant: "muted" }, { bg: "transparent" }),
      r({ component: "section", variant: "accent" }, { bg: "transparent" }),
      r({ component: "section", variant: "bordered" }, { borderColor: "var(--nr-line-2)" }),
      r({ component: "section", variant: "inverse" }, {
        bg: "transparent",
        gradient: { kind: "gradient", type: "radial", shape: "ellipse", at: "50% 0%", stops: [{ color: "color-mix(in oklab, var(--n-color-text) 7%, transparent)", pos: 0 }, { color: "transparent", pos: 55 }] },
        "--n-color-text": "var(--nr-text)",
        "--n-color-text-muted": "var(--nr-muted)",
        "--n-color-text-subtle": "var(--nr-subtle)",
        "--n-color-border": "var(--nr-border)",
        color: "var(--nr-text)",
        borderTopWidth: "1px",
        borderStyle: "solid",
        borderColor: "var(--nr-line-2)",
        borderLeftWidth: 0,
        borderRightWidth: 0,
        borderBottomWidth: 0,
      }, "No inverse bands: the close stays on the black ground under a top light"),
      r({ component: "hero" }, {
        gradient: { kind: "gradient", type: "radial", shape: "ellipse", at: "70% 0%", stops: [{ color: "color-mix(in oklab, var(--n-color-text) 9%, transparent)", pos: 0 }, { color: "transparent", pos: 60 }] },
        paddingTop: "clamp(4rem, 8vw, 7.5rem)",
      }),
      r({ component: "hero", part: "title" }, { fontFamily: SERIF, fontWeight: 400, fontSize: "clamp(3.25rem, 1.4rem + 5.6vw, 6rem)", letterSpacing: "-0.02em", lineHeight: 1, paddingBottom: "0.12em", ...FADE }),
      r({ component: "hero", part: "lead" }, { fontSize: "18px", lineHeight: 1.5, color: "{color.text-muted}" }),
      r({ component: "hero", part: "copy" }, { gap: "20px" }),
      r({ component: "hero", part: "actions" }, { gap: "16px", marginTop: "12px" }),

      /* ---------- cards: 24px hairline frames that dissolve downward ---------- */
      r({ component: "card" }, { ...FRAME, ...CARD_FILL, borderBottomColor: "var(--nr-card-bottom, transparent)", "--n-card-pad": "var(--n-space-8)" }),
      r({ component: "card", variant: "outline" }, { ...FRAME, borderBottomColor: "var(--nr-card-bottom, transparent)" }),
      r({ component: "card", state: "selected" }, { borderColor: "var(--nr-line-2)", borderBottomColor: "var(--nr-card-bottom, transparent)", shadow: "none" }, "No highlighted plan"),
      r({ component: "card", variant: "interactive", state: "hover" }, { translateY: 0, shadow: "none", borderColor: "{color.border-strong}" }),
      r({ component: "card", part: "eyebrow" }, { fontSize: "var(--nr-label-fs, 12px)", textTransform: "var(--nr-label-case, uppercase)", letterSpacing: "var(--nr-label-ls, 0.02em)", color: "{color.text-muted}" }),
      r({ component: "card", part: "title" }, { fontFamily: SANS, fontSize: "20px", fontWeight: 400, letterSpacing: 0, lineHeight: 1.4 }),
      r({ component: "card", part: "description" }, { fontSize: "14px", lineHeight: 1.6 }),
      r({ component: "card", part: "body" }, { fontSize: "14px", lineHeight: 1.6 }),
      r({ component: "card", part: "footer" }, { borderColor: "var(--nr-line-2)" }),

      r({ component: "feature", variant: "card" }, { ...FRAME, ...CARD_FILL, radius: "24px", padding: "32px 32px 24px" }),
      r({ component: "feature", variant: "card", state: "hover" }, { translateY: 0, borderColor: "var(--nr-line-2)" }),
      r({ component: "feature", part: "icon" }, { bg: "transparent", color: "{color.text}", size: "24px", iconSize: "20px", iconStroke: 1.6, justifyContent: "flex-start", marginBottom: "16px" }),
      r({ component: "feature", part: "title" }, { fontFamily: SANS, fontSize: "20px", fontWeight: 400, letterSpacing: 0, lineHeight: 1.4 }),
      r({ component: "feature", part: "text" }, { fontSize: "14px", lineHeight: 1.43 }),
      r({ component: "box", variant: "surface" }, { ...FRAME, ...CARD_FILL }),
      r({ component: "box", variant: "raised" }, { ...FRAME, ...CARD_FILL }),

      /* ---------- figures ---------- */
      r({ component: "stat", part: "value" }, { fontFamily: DISPLAY, fontWeight: 400, letterSpacing: "-0.034em", lineHeight: 1.1, ...FADE }),
      r({ component: "stat", part: "label" }, { fontSize: "var(--nr-label-fs, 12px)", textTransform: "var(--nr-label-case, uppercase)", color: "{color.text-muted}" }),
      r({ component: "stat", variant: "card" }, { ...FRAME, bg: "transparent", radius: "16px", padding: "20px", borderBottomColor: "var(--nr-card-bottom, transparent)" }),
      r({ component: "price", part: "amount" }, { fontFamily: DISPLAY, fontWeight: 400, letterSpacing: "-0.034em" }),
      r({ component: "price", variant: "large", part: "amount" }, { fontSize: "{text.2xl}" }),
      r({ component: "price", part: "period" }, { fontSize: "14px" }),

      /* ---------- tags: tinted, 6px corners, 12px/500 ---------- */
      r({ component: "badge" }, { fontFamily: SANS, textTransform: "none", letterSpacing: 0, fontSize: "12px", fontWeight: 500, height: "24px", paddingX: "8px", radius: "6px", borderWidth: 0, ...TAG("var(--n-color-text-muted)") }),
      r({ component: "badge", variant: "success" }, TAG("var(--n-color-success)")),
      r({ component: "badge", variant: "danger" }, TAG("var(--n-color-danger-text)")),
      r({ component: "badge", variant: "warning" }, TAG("var(--n-color-warning)")),
      r({ component: "badge", variant: "info" }, TAG("var(--n-color-info)")),
      r({ component: "badge", variant: "accent" }, TAG("var(--n-color-accent)")),
      r({ component: "badge", variant: "outline" }, { bg: "transparent", borderWidth: "1px", borderColor: "{color.border}", color: "{color.text-muted}" }),
      r({ component: "badge", variant: "inverse" }, { bg: "var(--nr-inv)", color: "var(--nr-inv-fg)" }),

      /* ---------- tabs and switches: 12px pills on a fill, no container ---------- */
      r({ component: "tabs", variant: "pill", part: "list" }, { bg: "transparent", padding: 0, gap: "8px" }),
      r({ component: "tabs", variant: "pill", part: "trigger" }, { height: "32px", paddingX: "12px", radius: "12px", fontSize: "14px", fontWeight: 600, color: "{color.text-muted}" }),
      r({ component: "tabs", variant: "pill", part: "trigger", state: "hover" }, { color: "{color.text}" }),
      r({ component: "tabs", variant: "pill", part: "trigger", state: "selected" }, { color: "{color.text}" }),
      r({ component: "tabs", variant: "pill", part: "indicator" }, { bg: "{color.surface-sunken}", shadow: "none", radius: "12px" }),
      r({ component: "tabs", variant: "line", part: "list" }, { borderColor: "var(--nr-line-2)" }),
      r({ component: "tabs", variant: "line", part: "trigger" }, { fontWeight: 600, fontSize: "14px" }),
      r({ component: "tabs", variant: "line", part: "indicator" }, { bg: "{color.text}", height: "1px" }),
      r({ component: "segmented" }, { bg: "{color.surface-sunken}", borderColor: "var(--nr-line-2)", radius: "14px", height: "40px", padding: "3px" }),
      r({ component: "segmented", part: "item" }, { radius: "11px", fontWeight: 500, color: "{color.text-muted}" }),
      r({ component: "segmented", part: "item", state: "selected" }, { color: "{color.text}" }),
      r({ component: "segmented", part: "thumb" }, { radius: "11px", bg: "var(--nr-fill-2)", borderColor: "transparent", shadow: "none" }),
      r({ component: "segmented", variant: "pill", part: "thumb" }, { bg: "var(--nr-fill-2)" }),
      r({ component: "segmented", variant: "pill", part: "item", state: "selected" }, { color: "{color.text}" }),
      r({ component: "segmented", variant: "pill" }, { radius: "14px" }),
      r({ component: "segmented", variant: "pill", part: "item" }, { radius: "11px" }),

      /* ---------- fields ---------- */
      r({ component: "input", part: "control" }, { height: "var(--n-size-control-sm)", bg: "{color.surface-sunken}", borderColor: "{color.border-strong}", radius: "12px", fontSize: "14px" }),
      r({ component: "input", part: "control", state: "hover" }, { borderColor: "{color.border-strong}" }),
      r({ component: "input", part: "control", state: "focus" }, { borderColor: "{color.border-strong}", shadow: "{shadow.halo}" }),
      r({ component: "input", part: "label" }, { fontWeight: 400, color: "{color.text-muted}" }),
      r({ component: "input", part: "optional" }, { fontFamily: SANS, textTransform: "none", letterSpacing: 0, fontSize: "12px" }),
      r({ component: "textarea", part: "control" }, { bg: "{color.surface-sunken}", borderColor: "{color.border-strong}", radius: "12px" }),
      r({ component: "textarea", part: "label" }, { fontWeight: 400, color: "{color.text-muted}" }),
      r({ component: "select", part: "trigger" }, { height: "var(--n-size-control-sm)", bg: "{color.surface-sunken}", borderColor: "{color.border-strong}", radius: "12px", shadow: "none" }),
      r({ component: "select", part: "label" }, { fontWeight: 400, color: "{color.text-muted}" }),
      r({ component: "switch", part: "track" }, { width: "36px", height: "20px", bg: "var(--nr-fill-2)", borderWidth: 0, padding: "2px" }),
      r({ component: "switch", part: "thumb" }, { size: "16px", bg: "#ffffff", borderWidth: 0, shadow: "none" }),
      r({ component: "switch", state: "selected", part: "thumb" }, { translateX: "16px", bg: "#ffffff" }),
      r({ component: "switch", state: "selected", part: "track" }, { bg: "{color.accent}" }),

      /* ---------- questions, quotes, media ---------- */
      r({ component: "accordion" }, { borderTopWidth: 0, gap: "16px" }),
      r({ component: "accordion", part: "item" }, { bg: "{color.surface-sunken}", borderWidth: "1px", borderStyle: "solid", borderColor: "var(--nr-line-2)", radius: "16px", paddingX: "16px" }),
      r({ component: "accordion", variant: "separated" }, { gap: "16px" }),
      r({ component: "accordion", variant: "separated", part: "item" }, { bg: "{color.surface-sunken}", radius: "16px", paddingX: "16px", borderColor: "var(--nr-line-2)" }),
      r({ component: "accordion", part: "trigger" }, { minHeight: "56px", paddingY: "16px", fontSize: "16px", fontWeight: 400 }),
      r({ component: "accordion", part: "trigger", state: "hover" }, { color: "{color.text}" }),
      r({ component: "accordion", part: "content" }, { fontSize: "14px", lineHeight: 1.6 }),
      r({ component: "quote" }, { borderLeftWidth: 0, paddingLeft: 0 }),
      r({ component: "quote", part: "text" }, { fontFamily: SANS, fontSize: "24px", lineHeight: 1.5, fontWeight: 500, letterSpacing: 0 }),
      r({ component: "quote", variant: "card" }, { ...FRAME, ...CARD_FILL, radius: "16px", padding: "25px 32px" }),
      r({ component: "quote", variant: "card", part: "text" }, { fontSize: "14px", lineHeight: 1.72, fontWeight: 400, color: "{color.text-muted}" }),
      r({ component: "quote", part: "cite" }, { fontSize: "14px" }),
      r({ component: "media" }, { radius: "24px", borderWidth: "1px", borderStyle: "solid", borderColor: "var(--nr-line-2)", grayscale: 0.35 }),
      r({ component: "media", part: "caption" }, { fontFamily: SANS }),
      r({ component: "avatar" }, { bg: "{color.surface-sunken}", borderColor: "{color.border}" }),

      /* ---------- table: hairline grid, small grey header on a dark strip ---------- */
      r({ component: "table", variant: "boxed" }, { radius: "12px", bg: "transparent", borderColor: "var(--nr-line-2)" }),
      r({ component: "table", part: "head" }, { bg: "{color.surface-sunken}" }),
      r({ component: "table", part: "th" }, { fontFamily: SANS, textTransform: "none", letterSpacing: 0, fontSize: "12px", fontWeight: "var(--nr-th-fw, 600)", color: "{color.text-muted}", paddingY: "9px", borderColor: "var(--nr-line-2)" }),
      r({ component: "table", part: "td" }, { fontSize: "14px", paddingY: "var(--nr-td-py, 16px)", borderColor: "var(--nr-line-2)" }),
      r({ component: "table", part: "row", state: "hover" }, { bg: "color-mix(in oklab, var(--n-color-text) 3%, transparent)" }),

      /* ---------- footer ---------- */
      r({ component: "footer" }, { borderColor: "var(--nr-line-2)", paddingTop: "clamp(5rem, 10vw, 9rem)", paddingBottom: "48px" }),
      r({ component: "footer", part: "title" }, { fontFamily: SANS, fontSize: "14px", textTransform: "none", letterSpacing: 0, color: "{color.text}", marginBottom: "12px" }),
      r({ component: "footer", part: "column" }, { gap: "20px" }),
      r({ component: "footer", part: "link" }, { fontSize: "14px", color: "color-mix(in oklab, var(--n-color-text) 71%, transparent)" }),
      r({ component: "footer", part: "link", state: "hover" }, { color: "{color.text}" }),
      r({ component: "footer", part: "bottom" }, { borderColor: "var(--nr-line-2)" }),

      /* ---------- dashboard: the flat console ---------- */
      r({ component: "appShell" }, { ...CONSOLE, bg: "{color.bg}", "--nr-th-fw": "500", "--nr-td-py": "18px" }, "Dashboard mode: flat Inter console with one white (or black) main button"),
      r({ component: "appShell", mode: "dark" }, CONSOLE_DARK),
      r({ component: "appShell", mode: "light" }, CONSOLE_LIGHT),
      r({ component: "appShell", part: "bar" }, { bg: "{color.bg}", backdropBlur: "0px", borderColor: "{color.border}", paddingY: "10px" }),
      r({ component: "appShell", part: "content" }, { paddingTop: "32px", paddingX: "clamp(1rem, 3vw, 2.6875rem)", width: "100%", maxWidth: "82.875rem", marginX: "auto" }),
      r({ component: "sidebar", variant: "sunken" }, { bg: "{color.bg}" }),
      r({ component: "sidebar" }, { bg: "{color.bg}", borderColor: "{color.border}", paddingTop: "11px", paddingX: "16px", gap: "8px" }),
      r({ component: "sidebar", part: "header" }, { height: "40px", paddingX: "9px", fontWeight: 600, color: "{color.text-muted}", letterSpacing: "-0.35px", fontSize: "14px" }),
      r({ component: "sidebar", part: "section" }, { gap: "8px", paddingTop: "16px", borderTopWidth: "1px", borderStyle: "solid", borderColor: "{color.border}", borderLeftWidth: 0, borderRightWidth: 0, borderBottomWidth: 0, marginX: "12px" }),
      r({ component: "sidebar", part: "sectionLabel" }, { fontFamily: SANS, fontSize: "12px", textTransform: "none", letterSpacing: 0, color: "{color.text-subtle}", paddingX: 0 }),
      r({ component: "sidebar", part: "item" }, { height: "32px", paddingX: "12px", marginX: "-12px", width: "calc(100% + 24px)", radius: "12px", fontSize: "14px", color: "{color.text-muted}", gap: "8px" }),
      r({ component: "sidebar", part: "item", state: "hover" }, { bg: "{color.surface-sunken}", color: "{color.text-muted}" }),
      r({ component: "sidebar", part: "item", state: "current" }, { bg: "{color.surface-sunken}", color: "{color.text}", shadow: "none", fontWeight: 400 }),
      r({ component: "sidebar", part: "itemIcon" }, { iconSize: "18px", iconStroke: 1.9, color: "{color.text}" }),
      r({ component: "sidebar", part: "count" }, { fontFamily: SANS, fontSize: "12px" }),
      r({ component: "pageHeader" }, { marginBottom: "30px" }),
      r({ component: "pageHeader", part: "title" }, { fontFamily: TITLE, fontSize: "28.5px", fontWeight: 500, letterSpacing: "-0.4px", lineHeight: 1.2 }),
      r({ component: "pageHeader", part: "description" }, { fontSize: "14px", color: "{color.text-muted}", marginTop: "4px" }),
      r({ component: "pageHeader", part: "eyebrow" }, { fontFamily: SANS, textTransform: "none", letterSpacing: 0, fontSize: "12px", color: "{color.text-subtle}" }),
      /* In the console the main button is a flat white (black in light) fill; secondary is a filled hairline pill. */
      r({ component: "dialog", part: "panel" }, { radius: "16px", borderColor: "var(--nr-line-2)" }),
      r({ component: "dropdown", part: "content" }, { radius: "12px", borderColor: "var(--nr-line-2)" }),
      r({ component: "chart", part: "line" }, { strokeWidth: 1.5 }),
    ],
    guide: {
      feel: "A black photo studio: pure black from top to bottom, a high-contrast serif for the page title, grotesk headlines at weight 400 that fade diagonally from white to half white, and calm grey Inter text. Buttons are dark glass with 16px corners that turn white only on hover; frames are hairlines that dissolve downward with light on their top edges. The accent is light, never a fill. Inside the product it is a flat console with outlined cards and one white main button.",
      product: "",
      packs: [],
      rules: [
        { id: "nr-black", kind: "do", text: "Keep the page pure black from top to bottom: no section backgrounds, no light or grey bands." },
        { id: "nr-serif", kind: "do", text: "Use the serif only for the page title and at most one closing statement; section headlines use the grotesk at weight 400." },
        { id: "nr-fade", kind: "do", text: "Every title, headline and large figure fades diagonally from full ink to half ink." },
        { id: "nr-buttons", kind: "dont", text: "No solid coloured buttons and never two glass buttons side by side: one glass button plus one quiet text action." },
        { id: "nr-accent", kind: "do", text: "The accent is light only: an edge, a glow, chart data, one active icon, one tag." },
        { id: "nr-bold", kind: "dont", text: "No bold or uppercase headings, no pill badge above the hero title, no drop shadows or glows around cards." },
        { id: "nr-plans", kind: "dont", text: "Do not highlight a most popular plan; all plan buttons look the same and pricing stays almost monochrome." },
        { id: "nr-space", kind: "do", text: "Leave the large gaps between sections empty: about 96px above and below each section." },
        { id: "nr-console", kind: "do", text: "In the app: 14px Inter, 12px-radius pill tabs and controls, outlined (never filled) cards, one white main button and tinted status badges." },
      ],
      lessons: "",
      language: "English and Persian (RTL)",
    },
  },
);
