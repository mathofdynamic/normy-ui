import { createSystem, r } from "../../system";
import type { Props } from "../../types";

/* ------------------------------------------------------------------ *
 * Blueprint: made from the cloudflare-design-landing skill
 * (~/.claude/skills/cloudflare-design-landing). Style reference: Cloudflare.
 *
 * Two looks in one system, because the skill has two:
 *  - Marketing (every page outside the app shell): white page with a faint
 *    14px dot field, one 1200px white column with dashed rails drawn on each
 *    section, flush hairline cells with no radius or shadow, Archivo 450
 *    headlines at line-height 1, Geist text, mono uppercase tags, raised
 *    orange pills, and solid orange "panels" for the hero and the final CTA.
 *  - Dashboard (inside appShell): a quiet console in Inter, 8px radii,
 *    hairline cards with header strips on the canvas colour, 36px controls and
 *    a calm blue action colour (the skill keeps a warm brand colour in the
 *    logo only). Dark mode is the skill's own dark console; light mode is its
 *    html.light theme. The appShell root remaps the tokens, so every
 *    component inside the app reads as the console without page changes.
 * Component rules that must differ between the two read small `--bp-*`
 * variables, which the appShell, the hero and the accent bands set.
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
const sh = (...layers: Array<[number, number, number, number, string, boolean?]>) => ({
  kind: "shadow" as const,
  layers: layers.map(([x, y, blur, spread, color, inset]) => ({ x, y, blur, spread, color, inset })),
});
const bz = (p: [number, number, number, number]) => ({ kind: "easing" as const, type: "bezier" as const, p });

const ACCENT = "#ff5e1f";
const BLUE = "#1d63ed";

const c = colors({
  bg: ["#ffffff", "#030303"],
  surface: ["#ffffff", "#0f0f0f"],
  "surface-raised": ["#ffffff", "#0f0f0f"],
  "surface-sunken": ["#f9f7f6", "#161616"],
  "surface-inverse": ["#262626", "#f5f5f5"],
  overlay: ["rgb(38 38 38 / 0.4)", "rgb(0 0 0 / 0.7)"],
  text: ["#262626", "#f5f5f5"],
  "text-muted": ["#707070", "#a3a3a3"],
  "text-subtle": ["#737373", "#8a8a8a"],
  "text-inverse": ["#ffffff", "#0f0f0f"],
  "text-on-accent": ["#ffffff", "#ffffff"],
  border: ["#f0f0f0", "#262626"],
  "border-strong": ["#dedede", "#3a3a3a"],
  "border-subtle": ["#f0f0f0", "#1f1f1f"],
  accent: [ACCENT, ACCENT],
  "accent-hover": ["#ff7038", "#ff7038"],
  "accent-soft": ["color-mix(in oklab, #ff5e1f 7%, #f8f7f6)", "color-mix(in oklab, #ff5e1f 16%, #0f0f0f)"],
  "accent-text": ["#bf4c14", "#ff8a5c"],
  success: ["#00a86b", "#22c55e"],
  "success-soft": ["rgb(0 189 125 / 0.1)", "rgb(34 197 94 / 0.14)"],
  "success-text": ["#007a4f", "#4ade80"],
  danger: ["#ed1641", "#ef4444"],
  "danger-soft": ["#fde8ec", "rgb(239 68 68 / 0.14)"],
  "danger-text": ["#c0102f", "#f87171"],
  info: ["#0a95ff", "#5aa2ff"],
  "info-soft": ["rgb(10 149 255 / 0.1)", "#08112a"],
  "info-text": ["#0068c2", "#5aa2ff"],
  warning: ["#f5a524", "#f5a524"],
  focus: [ACCENT, "#ff7a45"],
  selection: ["rgb(255 94 31 / 0.18)", "rgb(255 94 31 / 0.3)"],
  link: ["#bf4c14", "#ff8a5c"],
  shadow: ["#262626", "#000000"],
  "chart-1": [ACCENT, ACCENT],
  "chart-2": ["#d4d4d4", "#525252"],
  "chart-3": ["#0a95ff", "#5aa2ff"],
  "chart-4": ["#9616ff", "#a197f0"],
  "chart-5": ["#00bd7d", "#22c55e"],
  "chart-6": ["#ee0ddb", "#f472b6"],
});

const DISPLAY = "var(--font-archivo), var(--font-vazirmatn), ui-sans-serif, sans-serif";
const SANS = "var(--font-geist), var(--font-vazirmatn), ui-sans-serif, sans-serif";
const MONO = "var(--font-dm-mono), var(--font-geist-mono), ui-monospace, monospace";
const INTER = "var(--font-inter), var(--font-vazirmatn), ui-sans-serif, system-ui, sans-serif";

/* Values captured at the root (and again inside the app shell) so cards that sit on an accent panel can restore them. */
const OUT: Props = {
  "--bp-out-text": "var(--n-color-text)",
  "--bp-out-muted": "var(--n-color-text-muted)",
  "--bp-out-subtle": "var(--n-color-text-subtle)",
  "--bp-out-border": "var(--n-color-border)",
  "--bp-out-accent-text": "var(--n-color-accent-text)",
  "--bp-out-accent-soft": "var(--n-color-accent-soft)",
};

/* Filled pill: a subtle top-to-bottom gradient of the accent, a light top edge, a darker border and a label shadow. */
const SOLID_IMG = "linear-gradient(180deg, color-mix(in oklab, var(--n-color-accent) 88%, white) 0%, var(--n-color-accent) 55%, color-mix(in oklab, var(--n-color-accent) 93%, black) 100%)";
const SOLID_IMG_HOVER = "linear-gradient(180deg, color-mix(in oklab, var(--n-color-accent) 82%, white) 0%, color-mix(in oklab, var(--n-color-accent) 94%, white) 55%, var(--n-color-accent) 100%)";
const GHOST_ACCENT_IMG = "linear-gradient(180deg, color-mix(in oklab, #ff5e1f 80%, white), color-mix(in oklab, #ff5e1f 86%, white) 60%, color-mix(in oklab, #ff5e1f 82%, black))";

/* What buttons, badges and text look like on a solid accent panel (hero and CTA band). */
const ON_PANEL: Props = {
  "--n-color-text": "#ffffff",
  "--n-color-text-muted": "rgb(255 255 255 / 0.88)",
  "--n-color-text-subtle": "rgb(255 255 255 / 0.78)",
  "--n-color-border": "rgb(255 255 255 / 0.22)",
  "--n-color-accent-text": "#ffffff",
  "--n-color-accent-soft": "rgb(255 255 255 / 0.12)",
  "--bp-sol-bg": "#ffffff",
  "--bp-sol-fg": "#1f1f1f",
  "--bp-sol-img": "none",
  "--bp-sol-img-h": "none",
  "--bp-sol-ts": "none",
  "--bp-sol-bd": "#ffffff",
  "--bp-sol-sh": "none",
  "--bp-sol-bg-h": "#f6f6f6",
  "--bp-sec-bg": "transparent",
  "--bp-sec-img": GHOST_ACCENT_IMG,
  "--bp-sec-fg": "#ffffff",
  "--bp-sec-bd": "rgb(255 255 255 / 0.14)",
  "--bp-sec-bg-h": "transparent",
  "--bp-ghost-h": "rgb(255 255 255 / 0.12)",
  "--bp-badge-bd": "rgb(255 255 255 / 0.55)",
  color: "#ffffff",
};
/* Cards inside a panel put the page colours back. */
const RESET_PANEL: Props = {
  "--n-color-text": "var(--bp-out-text)",
  "--n-color-text-muted": "var(--bp-out-muted)",
  "--n-color-text-subtle": "var(--bp-out-subtle)",
  "--n-color-border": "var(--bp-out-border)",
  "--n-color-accent-text": "var(--bp-out-accent-text)",
  "--n-color-accent-soft": "var(--bp-out-accent-soft)",
  "--bp-sol-bg": "initial",
  "--bp-sol-fg": "initial",
  "--bp-sol-img": "initial",
  "--bp-sol-img-h": "initial",
  "--bp-sol-ts": "initial",
  "--bp-sol-bd": "initial",
  "--bp-sol-sh": "initial",
  "--bp-sol-bg-h": "initial",
  "--bp-sec-bg": "initial",
  "--bp-sec-img": "initial",
  "--bp-sec-fg": "initial",
  "--bp-sec-bd": "initial",
  "--bp-sec-bg-h": "initial",
  "--bp-ghost-h": "initial",
  "--bp-badge-bd": "initial",
};

/* The accent panel: solid accent, top inner highlight, deep inner edge and a warm glow rising from the bottom centre. */
const PANEL: Props = {
  bg: "{color.accent}",
  backgroundImage: "radial-gradient(closest-side, #fffdf4 0%, color-mix(in oklab, color-mix(in oklab, #ff5e1f 18%, #fff4c2) 70%, white) 38%, color-mix(in oklab, #ff5e1f 18%, #fff4c2) 56%, color-mix(in oklab, color-mix(in oklab, #ff5e1f 18%, #fff4c2) 55%, transparent) 74%, transparent 100%)",
  backgroundSize: "min(700px, 140%) 290px",
  backgroundPosition: "50% calc(100% + 150px)",
  backgroundRepeat: "no-repeat",
  pattern: "dots",
  patternColor: "rgb(255 255 255 / 0.2)",
  patternSize: "5px",
  radius: "16px",
  marginX: "8px",
  overflow: "hidden",
  shadow: "inset 1px 6px 6px rgb(255 255 255 / 0.2), inset 0 0 90px color-mix(in oklab, #ff5e1f 60%, black 12%), 0 4px 12px rgb(0 0 0 / 0.02)",
  ...ON_PANEL,
};

/* The framed column: a 1200px column in the frame colour with dashed 1px rails, drawn as two background layers. */
const FRAME: Props = {
  backgroundImage:
    "repeating-linear-gradient(180deg, transparent 0 16px, var(--bp-frame) 16px 32px), linear-gradient(90deg, var(--bp-rail) 0 1px, var(--bp-frame) 1px calc(100% - 1px), var(--bp-rail) calc(100% - 1px))",
  backgroundSize: "min(1201px, calc(100% - 40px)) 100%",
  backgroundPosition: "50% 0",
  backgroundRepeat: "no-repeat",
};

/* The app shell: tokens of the skill's dashboard (Inter, 8px radii, 36px controls, blue actions). */
const CONSOLE_SHARED: Props = {
  "--n-font-heading": INTER,
  "--n-font-display": INTER,
  "--n-font-body": INTER,
  "--n-type-label-font": INTER,
  "--n-type-label-case": "none",
  "--n-tracking-caps": "0em",
  "--n-tracking-tight": "-0.015em",
  "--n-tracking-tighter": "-0.015em",
  "--n-weight-heading": "600",
  "--n-leading-normal": "1.43",
  "--n-leading-relaxed": "1.5",
  "--n-text-2xl": "1.375rem",
  "--n-text-3xl": "1.625rem",
  "--n-text-4xl": "1.75rem",
  "--n-text-lg": "1rem",
  "--n-radius-control": "8px",
  "--n-radius-input": "8px",
  "--n-radius-card": "8px",
  "--n-radius-badge": "9999px",
  "--n-radius-sm": "6px",
  "--n-radius-md": "8px",
  "--n-size-control-md": "36px",
  "--n-size-control-sm": "30px",
  "--n-size-control-xs": "24px",
  "--n-color-accent": BLUE,
  "--n-color-accent-hover": "color-mix(in oklab, #1d63ed 88%, white)",
  "--n-color-focus": BLUE,
  "--bp-btn-fs": "14px",
  "--bp-btn-fs-sm": "13px",
  "--bp-btn-px": "14px",
  "--bp-btn-px-sm": "10px",
  "--bp-sec-bg": "var(--n-color-surface)",
  "--bp-sec-bd": "var(--n-color-border-strong)",
  "--bp-sec-bg-h": "var(--n-color-surface-sunken)",
  "--bp-ghost-h": "var(--n-color-surface-sunken)",
  "--bp-card-head-bg": "var(--n-color-bg)",
  "--bp-card-head-bd": "1px",
  "--bp-card-head-py": "12px",
  "--bp-card-pad": "16px",
  "--bp-card-title-fs": "14px",
  "--bp-card-title-fw": "500",
  "--bp-stat-fs": "1.5rem",
  "--bp-stat-fw": "600",
  "--bp-stat-ls": "-0.015em",
  "--bp-th-fs": "13px",
  "--bp-td-fs": "14px",
  "--bp-th-bg": "var(--n-color-bg)",
  "--bp-th-divide": "1px",
  "--bp-input-h": "36px",
  "--bp-input-fs": "14px",
  "--bp-badge-font": INTER,
  "--bp-badge-fs": "11px",
  "--bp-badge-case": "none",
  "--bp-badge-ls": "0",
  "--bp-badge-h": "20px",
  "--bp-badge-style": "solid",
  "--bp-tab-fs": "14px",
  "--bp-label-fs": "13px",
  "--bp-label-fw": "500",
  fontFamily: INTER,
  fontSize: "14px",
};
const CONSOLE_DARK: Props = {
  "--n-color-bg": "#030303",
  "--n-color-surface": "#0f0f0f",
  "--n-color-surface-raised": "#0f0f0f",
  "--n-color-surface-sunken": "#161616",
  "--n-color-text": "#f5f5f5",
  "--n-color-text-muted": "#a3a3a3",
  "--n-color-text-subtle": "#858585",
  "--n-color-border": "#262626",
  "--n-color-border-strong": "#333333",
  "--n-color-border-subtle": "#262626",
  "--n-color-accent-soft": "rgb(29 99 237 / 0.18)",
  "--n-color-accent-text": "#6ea2ff",
  "--n-color-link": "#6ea2ff",
  "--n-color-chart-1": "color-mix(in oklab, #1d63ed 82%, white)",
  "--n-color-chart-2": "#a197f0",
  "--n-color-chart-3": "#22c55e",
  "--n-color-chart-4": "#f5a524",
  "--n-color-chart-5": "#ef4444",
  "--n-color-info-soft": "#08112a",
  "--n-color-info-text": "#5aa2ff",
  ...OUT,
};
const CONSOLE_LIGHT: Props = {
  "--n-color-bg": "#fafafa",
  "--n-color-surface": "#ffffff",
  "--n-color-surface-raised": "#ffffff",
  "--n-color-surface-sunken": "#f5f5f5",
  "--n-color-text": "#171717",
  "--n-color-text-muted": "#5f5f5f",
  "--n-color-text-subtle": "#737373",
  "--n-color-border": "#e8e8e8",
  "--n-color-border-strong": "#dcdcdc",
  "--n-color-border-subtle": "#e8e8e8",
  "--n-color-accent-soft": "rgb(29 99 237 / 0.1)",
  "--n-color-accent-text": "color-mix(in oklab, #1d63ed 80%, black)",
  "--n-color-link": "color-mix(in oklab, #1d63ed 80%, black)",
  "--n-color-chart-1": BLUE,
  "--n-color-chart-2": "#a197f0",
  "--n-color-chart-3": "#00bd7d",
  "--n-color-chart-4": "#f5a524",
  "--n-color-chart-5": "#ed1641",
  "--n-color-info-soft": "#eef4ff",
  "--n-color-info-text": "#1d4ed8",
  ...OUT,
};

export const blueprint = createSystem(
  {
    id: "blueprint",
    name: "Blueprint",
    description: "An engineered blueprint look: white page with a dot field, a framed column with dashed rails, flush hairline cells, light grotesk headlines, raised orange pills and bold orange panels, with a quiet console for the app.",
    tags: ["preset", "saas", "technical", "landing", "dashboard"],
  },
  {
    tokens: {
      ...c.tokens,
      "font.display": DISPLAY,
      "font.heading": DISPLAY,
      "font.body": SANS,
      "font.mono": MONO,
      "type.label-font": MONO,
      "type.label-case": "uppercase",
      "type.heading-stretch": 100,
      "type.measure": "46rem",
      "weight.heading": 450,
      "weight.medium": 500,
      "weight.semibold": 500,
      "weight.bold": 600,
      "text.xs": "0.8125rem",
      "text.sm": "0.875rem",
      "text.base": "1rem",
      "text.lg": "1.2rem",
      "text.xl": "1.5rem",
      "text.2xl": "clamp(1.75rem, 1.6rem + 0.5vw, 2rem)",
      "text.3xl": "clamp(2.25rem, 1.75rem + 1.6vw, 3rem)",
      "text.4xl": "clamp(2.5rem, 1.9rem + 2vw, 3.5rem)",
      "text.5xl": "clamp(2.5rem, 1.9rem + 2vw, 3.5rem)",
      "text.display": "clamp(2.5rem, 1.9rem + 2vw, 3.5rem)",
      "leading.tight": 1,
      "leading.snug": 1.2,
      "leading.normal": 1.3,
      "leading.relaxed": 1.45,
      "tracking.tighter": "-0.025em",
      "tracking.tight": "-0.025em",
      "tracking.normal": "-0.01em",
      "tracking.wide": "0.02em",
      "tracking.caps": "0.02em",
      "radius.base": "6px",
      "radius.control": "9999px",
      "radius.input": "6px",
      "radius.card": "0px",
      "radius.overlay": "8px",
      "radius.badge": "4px",
      "border.hairline": "1px",
      "border.thin": "1px",
      "size.container": "75rem",
      "size.container-narrow": "47.5rem",
      "size.gutter": "clamp(1.5rem, 3vw, 2rem)",
      "size.section": "clamp(4.5rem, 8vw, 7.5rem)",
      "size.control-xs": "30px",
      "size.control-sm": "38px",
      "size.control-md": "42px",
      "size.control-lg": "50px",
      "size.sidebar": "16rem",
      "shadow.1": "none",
      "shadow.2": "none",
      "shadow.3": sh([0, 4, 12, 0, "rgb(0 0 0 / 0.04)"], [0, 0, 0, 1, "rgb(0 0 0 / 0.02)"]),
      "shadow.4": sh([0, 12, 32, -8, "rgb(0 0 0 / 0.12)"], [0, 0, 0, 1, "rgb(0 0 0 / 0.04)"]),
      "shadow.5": sh([0, 24, 64, -16, "rgb(0 0 0 / 0.2)"]),
      "shadow.press": sh([0, 1, 0, 0, "rgb(255 255 255 / 0.25)", true], [0, 1, 2, 0, "rgb(0 0 0 / 0.14)"]),
      "shadow.halo": sh([0, 0, 0, 3, "color-mix(in oklab, var(--n-color-accent) 14%, transparent)"]),
      "duration.instant": 60,
      "duration.fast": 150,
      "duration.base": 150,
      "duration.slow": 300,
      "duration.slower": 500,
      "easing.standard": bz([0.25, 0.1, 0.25, 1]),
      "easing.enter": bz([0.25, 0.1, 0.25, 1]),
      "motion.page-effect": "fade",
      "motion.page-duration": 200,
      "focus.width": "2px",
      "focus.offset": "2px",
    },
    dark: {
      ...c.dark,
    },
    rules: [
      /* ---------- page: dot field outside the framed column ---------- */
      r({}, { pattern: "dots", patternColor: "var(--bp-dots)", patternSize: "14px", "--bp-dots": "#ececec", "--bp-rail": "#e8e8e8", "--bp-frame": "var(--n-color-surface)", ...OUT, fontFamily: SANS, letterSpacing: "-0.01em" }),
      r({ mode: "dark" }, { "--bp-dots": "#1a1a1a", "--bp-rail": "#2a2a2a" }),

      /* ---------- sections: the framed column with dashed rails ---------- */
      r({ component: "section" }, { ...FRAME }),
      r({ component: "section", variant: "muted" }, { bg: "transparent", "--bp-frame": "color-mix(in oklab, #ff5e1f 2%, var(--n-color-surface))" }),
      r({ component: "section", variant: "bordered" }, { borderTopWidth: "1px", borderStyle: "dashed", borderColor: "var(--bp-rail)" }),
      r({ component: "section", variant: "accent" }, { bg: "transparent", "--bp-frame": "color-mix(in oklab, #ff5e1f 7%, var(--n-color-surface))" }),
      r({ component: "section", variant: "inverse" }, { ...PANEL, marginBottom: "12px" }, "Final CTA becomes the accent panel"),
      r({ component: "section", variant: "inverse", bp: "lg" }, { paddingY: "120px" }),
      r({ component: "container" }, {}),

      /* ---------- type ---------- */
      r({ component: "heading" }, { fontWeight: "{weight.heading}", lineHeight: 1, letterSpacing: "-0.025em" }),
      r({ component: "heading", variant: "h1" }, { lineHeight: 1 }),
      r({ component: "heading", variant: "display" }, { lineHeight: 1 }),
      r({ component: "heading", variant: "h4" }, { fontFamily: "{font.body}", fontWeight: 500, fontSize: "1.125rem", lineHeight: 1.2, letterSpacing: "-0.012em" }),
      r({ component: "heading", variant: "h5" }, { fontFamily: "{font.body}", fontWeight: 500, fontSize: "1rem", lineHeight: 1.2, letterSpacing: "-0.01em" }),
      r({ component: "heading", variant: "eyebrow" }, { fontSize: "0.8125rem", fontWeight: 400, letterSpacing: "0.02em", color: "{color.text-muted}" }),
      r({ component: "text", variant: "lead" }, { fontSize: "{text.lg}", lineHeight: 1.2, letterSpacing: "-0.025em", color: "color-mix(in oklab, var(--n-color-text) 70%, transparent)" }),
      r({ component: "text", variant: "label" }, { fontSize: "0.8125rem", color: "{color.text-muted}" }),
      r({ component: "link" }, { textDecorationLine: "none" }),
      r({ component: "link", state: "hover" }, { color: "{color.accent}" }),

      /* ---------- header: 72px, white glass, centred nav, dashed line beneath ---------- */
      r({ component: "navbar" }, { bg: "color-mix(in oklab, var(--n-color-bg) 92%, transparent)", backdropBlur: "12px", borderBottomWidth: "1px", borderStyle: "dashed", borderColor: "var(--bp-rail)" }),
      r({ component: "navbar", part: "inner" }, { height: "72px", maxWidth: "none", paddingX: "20px" }),
      r({ component: "navbar", part: "brand" }, { fontFamily: "{font.body}", fontWeight: 800, fontSize: "17px", letterSpacing: "0.14em", textTransform: "uppercase", color: "#1f1f1f", gap: "10px" }),
      r({ component: "navbar", part: "brand", mode: "dark" }, { color: "{color.text}" }),
      r({ component: "navbar", part: "nav", bp: "md" }, { marginLeft: "auto", marginRight: "auto", gap: "6px" }),
      r({ component: "navbar", part: "link" }, { fontSize: "1rem", fontWeight: 500, color: "{color.text}", paddingX: "12px", height: "38px", radius: "6px" }),
      r({ component: "navbar", part: "link", state: "hover" }, { bg: "color-mix(in srgb, var(--n-color-text) 5%, transparent)", color: "{color.text}" }),
      r({ component: "navbar", part: "link", state: "current" }, { fontWeight: 500, color: "{color.accent-text}" }),
      r({ component: "navbar", part: "actions" }, { gap: "4px" }),

      /* ---------- buttons: pills; filled ones slightly raised ---------- */
      r({ component: "button" }, { fontSize: "var(--bp-btn-fs, 1rem)", fontWeight: 500, letterSpacing: "0", paddingX: "var(--bp-btn-px, 20px)", transitionProperty: "background-color, border-color, color, box-shadow", transitionDuration: 150 }),
      r({ component: "button", state: "active" }, { translateY: 0 }),
      r({ component: "button", size: "lg" }, { fontSize: "var(--bp-btn-fs, 1rem)", paddingX: "var(--bp-btn-px, 24px)" }),
      r({ component: "button", size: "sm" }, { fontSize: "var(--bp-btn-fs-sm, 1rem)", paddingX: "var(--bp-btn-px-sm, 12px)" }),
      r({ component: "button", size: "xs" }, { fontSize: "var(--bp-btn-fs-sm, 0.875rem)", paddingX: "var(--bp-btn-px-sm, 10px)", radius: "{radius.control}" }),
      r({ component: "button", variant: "solid" }, {
        bg: "var(--bp-sol-bg, var(--n-color-accent))",
        color: "var(--bp-sol-fg, #ffffff)",
        backgroundImage: `var(--bp-sol-img, ${SOLID_IMG})`,
        backgroundSize: "100% 100%",
        borderColor: "var(--bp-sol-bd, color-mix(in oklab, var(--n-color-accent) 85%, black))",
        shadow: "var(--bp-sol-sh, inset 0 1px 0 rgb(255 255 255 / 0.25), 0 1px 2px rgb(0 0 0 / 0.14))",
        textShadow: "var(--bp-sol-ts, 0 1px 1px rgb(0 0 0 / 0.22))",
      }),
      r({ component: "button", variant: "solid", state: "hover" }, { bg: "var(--bp-sol-bg-h, var(--n-color-accent))", backgroundImage: `var(--bp-sol-img-h, ${SOLID_IMG_HOVER})` }),
      r({ component: "button", variant: "solid", state: "active" }, { backgroundImage: "none", bg: "var(--bp-sol-bg-h, color-mix(in oklab, var(--n-color-accent) 92%, black))", shadow: "inset 0 1px 2px rgb(0 0 0 / 0.25)" }),
      r({ component: "button", variant: "danger" }, {
        backgroundImage: "linear-gradient(180deg, color-mix(in oklab, var(--n-color-danger) 88%, white) 0%, var(--n-color-danger) 55%, color-mix(in oklab, var(--n-color-danger) 93%, black) 100%)",
        backgroundSize: "100% 100%",
        borderColor: "color-mix(in oklab, var(--n-color-danger) 82%, black)",
        textShadow: "0 1px 1px rgb(0 0 0 / 0.28)",
        color: "#ffffff",
      }),
      r({ component: "button", variant: "outline" }, {
        bg: "var(--bp-sec-bg, var(--n-color-surface))",
        backgroundImage: "var(--bp-sec-img, none)",
        backgroundSize: "100% 100%",
        color: "var(--bp-sec-fg, var(--n-color-text))",
        borderColor: "var(--bp-sec-bd, var(--n-color-border))",
        shadow: "none",
      }),
      r({ component: "button", variant: "outline", state: "hover" }, { borderColor: "var(--bp-sec-bd, #e0e0e0)", bg: "var(--bp-sec-bg-h, var(--n-color-accent-soft))" }),
      r({ component: "button", variant: "ghost" }, {
        backgroundImage: "var(--bp-sec-img, none)",
        backgroundSize: "100% 100%",
        color: "var(--bp-sec-fg, var(--n-color-text))",
        borderColor: "var(--bp-sec-bd, transparent)",
      }),
      r({ component: "button", variant: "ghost", state: "hover" }, { bg: "var(--bp-ghost-h, color-mix(in srgb, var(--n-color-text) 5%, transparent))" }),
      r({ component: "button", variant: "soft" }, { bg: "{color.accent-soft}", color: "{color.accent-text}" }),
      r({ component: "button", variant: "link" }, { color: "{color.text}", textDecorationColor: "color-mix(in oklch, currentColor 30%, transparent)" }),
      r({ component: "button", variant: "link", state: "hover" }, { color: "{color.accent-text}" }),
      r({ component: "iconButton" }, { radius: "{radius.control}" }),
      r({ component: "iconButton", variant: "outline" }, { borderColor: "{color.border}", bg: "{color.surface}", shadow: "none" }),

      /* ---------- hero: the accent panel ---------- */
      r({ component: "hero" }, { ...PANEL, marginTop: "8px", paddingY: "clamp(4.5rem, 8vw, 7.5rem)", "--n-radius-card": "8px" }, "Homepage hero is the solid accent panel"),
      r({ component: "hero", bp: "lg" }, { minHeight: "640px", display: "flex", alignItems: "center" }),
      r({ component: "hero", part: "inner" }, { maxWidth: "75rem" }),
      r({ component: "hero", part: "title" }, { fontWeight: 450, lineHeight: 1, letterSpacing: "-0.025em", color: "#ffffff" }),
      r({ component: "hero", part: "lead" }, { color: "#ffffff", fontSize: "{text.lg}", lineHeight: 1.2, letterSpacing: "-0.025em" }),
      r({ component: "hero", part: "copy" }, { gap: "{space.8}" }),
      r({ component: "hero", part: "meta" }, { color: "rgb(255 255 255 / 0.85)" }),

      /* ---------- cards: flush hairline cells, no radius, no shadow ---------- */
      r({ component: "card" }, {
        ...RESET_PANEL,
        shadow: "none",
        bg: "{color.surface}",
        borderColor: "{color.border}",
        "--n-card-pad": "var(--bp-card-pad, var(--n-space-8))",
      }),
      r({ component: "card", variant: "raised" }, { shadow: "var(--bp-card-sh, none)" }),
      r({ component: "card", state: "selected" }, { borderColor: "{color.accent}", shadow: "inset 0 3px 0 var(--n-color-accent)" }),
      r({ component: "card", variant: "interactive", state: "hover" }, { translateY: 0, shadow: "none", bg: "{color.surface-sunken}", borderColor: "{color.border}" }),
      r({ component: "card", part: "header" }, { bg: "var(--bp-card-head-bg, transparent)", borderBottomWidth: "var(--bp-card-head-bd, 0px)", "border-bottom-style": "solid", borderColor: "{color.border}", paddingBottom: "var(--bp-card-head-py, 0px)", paddingTop: "var(--bp-card-head-py, var(--n-card-pad))", alignItems: "center", radiusTopLeft: "inherit", radiusTopRight: "inherit" }),
      r({ component: "card", part: "eyebrow" }, { fontSize: "var(--bp-label-fs, 0.75rem)", color: "{color.text-muted}", letterSpacing: "0.02em" }),
      r({ component: "card", part: "title" }, { fontFamily: "{font.body}", fontSize: "var(--bp-card-title-fs, 1.125rem)", fontWeight: "var(--bp-card-title-fw, 500)", letterSpacing: "-0.012em", lineHeight: 1.2 }),
      r({ component: "card", part: "description" }, { fontSize: "var(--bp-td-fs, 1rem)", color: "{color.text-muted}", lineHeight: 1.2 }),
      r({ component: "card", part: "body" }, { fontSize: "var(--bp-td-fs, 1rem)", lineHeight: 1.25 }),
      r({ component: "card", part: "footer" }, { bg: "var(--bp-card-head-bg, transparent)", radiusBottomLeft: "inherit", radiusBottomRight: "inherit", borderColor: "{color.border}", fontSize: "13px" }),

      r({ component: "feature", variant: "card" }, { radius: 0, padding: "32px", bg: "{color.surface}", borderColor: "{color.border}", gap: "6px" }),
      r({ component: "feature", variant: "card", state: "hover" }, { translateY: 0, borderColor: "{color.border}", bg: "color-mix(in oklab, #ff5e1f 3%, var(--n-color-surface))" }),
      r({ component: "feature", part: "icon" }, { bg: "transparent", color: "{color.text}", size: "22px", iconSize: "22px", iconStroke: 1.6, radius: 0, justifyContent: "flex-start", marginBottom: "8px" }),
      r({ component: "feature", part: "title" }, { fontFamily: "{font.body}", fontSize: "1.125rem", fontWeight: 500, letterSpacing: "-0.012em", lineHeight: 1.2 }),
      r({ component: "feature", part: "text" }, { fontSize: "1rem", lineHeight: 1.2, color: "color-mix(in oklab, var(--n-color-text) 70%, transparent)" }),

      r({ component: "box", variant: "surface" }, { radius: 0, shadow: "none", borderColor: "{color.border}" }),
      r({ component: "box", variant: "raised" }, { radius: 0, shadow: "none", borderColor: "{color.border}" }),

      /* ---------- stats and prices: display numbers at 32-56, weight 450 ---------- */
      r({ component: "stat", part: "value" }, { fontWeight: "var(--bp-stat-fw, 450)", letterSpacing: "var(--bp-stat-ls, -0.025em)", fontSize: "var(--bp-stat-fs, 2rem)" }),
      r({ component: "stat", size: "lg", part: "value" }, { fontSize: "var(--bp-stat-fs, {text.3xl})" }),
      r({ component: "stat", part: "label" }, { fontSize: "var(--bp-label-fs, 0.8125rem)", color: "{color.text-muted}" }),
      r({ component: "stat", variant: "card" }, { radius: "{radius.card}", shadow: "none", bg: "{color.surface}", padding: "var(--bp-card-pad, 32px)" }),
      r({ component: "price", part: "amount" }, { fontWeight: 450, letterSpacing: "-0.025em" }),
      r({ component: "price", variant: "large", part: "amount" }, { fontSize: "2rem" }),
      r({ component: "price", part: "period" }, { fontSize: "0.875rem" }),

      /* ---------- badges: mono tags with a dashed accent edge, status chips ---------- */
      r({ component: "badge" }, {
        fontFamily: "var(--bp-badge-font, var(--n-font-mono))",
        fontSize: "var(--bp-badge-fs, 0.75rem)",
        textTransform: "var(--bp-badge-case, uppercase)",
        letterSpacing: "var(--bp-badge-ls, 0.02em)",
        height: "var(--bp-badge-h, 26px)",
        paddingX: "8px",
        fontWeight: "var(--bp-label-fw, 400)",
        bg: "{color.surface}",
        borderColor: "{color.border-strong}",
        color: "{color.text-muted}",
      }),
      r({ component: "badge", variant: "accent" }, { borderStyle: "var(--bp-badge-style, dashed)", borderColor: "var(--bp-badge-bd, var(--n-color-accent))", bg: "{color.accent-soft}", color: "{color.accent-text}" }),
      r({ component: "badge", variant: "success" }, { bg: "{color.success-soft}", borderColor: "transparent", color: "{color.success-text}" }),
      r({ component: "badge", variant: "danger" }, { bg: "{color.danger-soft}", borderColor: "transparent", color: "{color.danger-text}" }),
      r({ component: "badge", variant: "info" }, { bg: "{color.info-soft}", borderColor: "transparent", color: "{color.info-text}" }),
      r({ component: "badge", variant: "warning" }, { borderColor: "transparent" }),
      r({ component: "badge", size: "sm" }, { height: "18px", fontSize: "0.625rem" }),

      /* ---------- tabs and segmented: hairline pill, active segment in the accent ---------- */
      r({ component: "tabs", variant: "pill", part: "list" }, { bg: "{color.surface}", borderWidth: "1px", borderStyle: "solid", borderColor: "{color.border}", padding: "4px", gap: "4px" }),
      r({ component: "tabs", variant: "pill", part: "trigger" }, { height: "38px", paddingX: "14px", fontSize: "var(--bp-tab-fs, 15px)", color: "{color.text}" }),
      r({ component: "tabs", variant: "pill", part: "trigger", state: "selected" }, { color: "#ffffff" }),
      r({ component: "tabs", variant: "pill", part: "indicator" }, { bg: "{color.accent}", shadow: "none" }),
      r({ component: "tabs", variant: "line", part: "trigger" }, { fontSize: "var(--bp-tab-fs, 15px)", color: "{color.text-muted}", paddingX: "2px", marginRight: "20px" }),
      r({ component: "tabs", variant: "line", part: "trigger", state: "selected" }, { color: "{color.text}" }),
      r({ component: "segmented" }, { bg: "{color.surface}", borderColor: "{color.border}", padding: "4px", gap: "4px", height: "48px" }),
      r({ component: "segmented", part: "item" }, { paddingX: "14px", fontSize: "var(--bp-tab-fs, 15px)", color: "{color.text}" }),
      r({ component: "segmented", variant: "pill", part: "thumb" }, { bg: "{color.accent}", top: "4px", bottom: "4px", shadow: "none" }),
      r({ component: "segmented", variant: "pill", part: "item", state: "selected" }, { color: "#ffffff" }),

      /* ---------- inputs: 40px, 6px radius, light hairline, accent focus halo ---------- */
      r({ component: "input", part: "control" }, { height: "var(--bp-input-h, 40px)", fontSize: "var(--bp-input-fs, 15px)", bg: "{color.surface}", borderColor: "{color.border-strong}", shadow: "none" }),
      r({ component: "input", part: "control", state: "hover" }, { borderColor: "color-mix(in oklab, var(--n-color-border-strong) 70%, var(--n-color-text-subtle))" }),
      r({ component: "input", part: "control", state: "focus" }, { borderColor: "{color.accent}", shadow: "{shadow.halo}" }),
      r({ component: "input", size: "sm", part: "control" }, { height: "34px", fontSize: "13px" }),
      r({ component: "input", part: "label" }, { fontWeight: 400, fontSize: "var(--bp-input-fs, 14px)" }),
      r({ component: "textarea", part: "control" }, { bg: "{color.surface}", borderColor: "{color.border-strong}", fontSize: "var(--bp-input-fs, 15px)" }),
      r({ component: "textarea", part: "label" }, { fontWeight: 400 }),
      r({ component: "select", part: "trigger" }, { height: "var(--bp-input-h, 40px)", bg: "{color.surface}", borderColor: "{color.border-strong}", fontSize: "var(--bp-input-fs, 15px)", shadow: "none" }),
      r({ component: "select", part: "label" }, { fontWeight: 400 }),
      r({ component: "switch", part: "track" }, { width: "36px", height: "20px", bg: "{color.surface-sunken}", borderColor: "{color.border-strong}" }),
      r({ component: "switch", part: "thumb" }, { size: "14px", shadow: "none", bg: "#8a8a8a", borderColor: "transparent" }),
      r({ component: "switch", state: "selected", part: "thumb" }, { translateX: "16px", bg: "#ffffff" }),

      /* ---------- accordion, quote, media ---------- */
      r({ component: "accordion" }, { borderColor: "{color.border}" }),
      r({ component: "accordion", part: "item" }, { borderColor: "{color.border}" }),
      r({ component: "accordion", part: "trigger" }, { fontSize: "1.125rem", fontWeight: 500, paddingY: "24px", letterSpacing: "-0.012em" }),
      r({ component: "accordion", part: "content" }, { fontSize: "1rem", lineHeight: 1.35 }),
      r({ component: "accordion", variant: "separated" }, { gap: 0 }),
      r({ component: "accordion", variant: "separated", part: "item" }, { radius: 0, marginTop: "-1px", paddingX: "32px", bg: "{color.surface}" }),
      r({ component: "quote", variant: "card" }, { borderWidth: 0, borderLeftWidth: 0, bg: "transparent", padding: "8px 0" }),
      r({ component: "quote", part: "text" }, { fontFamily: "{font.display}", fontSize: "clamp(1.625rem, 1.4rem + 0.8vw, 2rem)", fontWeight: 450, lineHeight: 1, letterSpacing: "-0.025em" }),
      r({ component: "quote", variant: "card", part: "text" }, { fontSize: "clamp(1.625rem, 1.4rem + 0.8vw, 2rem)" }),
      r({ component: "quote", part: "cite" }, { fontSize: "0.875rem", color: "{color.text-muted}" }),
      r({ component: "quote" }, { borderColor: "{color.accent}" }),
      r({ component: "media" }, { radius: 0, borderWidth: "1px", borderStyle: "solid", borderColor: "{color.border}" }),
      r({ component: "media", part: "caption" }, { fontFamily: "{font.mono}", radius: "4px" }),
      r({ component: "avatar" }, { radius: "4px" }),
      r({ component: "avatar", variant: "circle" }, { radius: "var(--bp-avatar-r, 4px)" }),

      /* ---------- table: hairline rows in an 8px card with a faint outer ring ---------- */
      r({ component: "table", variant: "boxed" }, { radius: "8px", bg: "{color.surface}", borderColor: "{color.border}", shadow: "0 0 0 4px color-mix(in oklab, var(--n-color-text) 2%, transparent)" }),
      r({ component: "table", part: "head" }, { bg: "var(--bp-th-bg, transparent)" }),
      r({ component: "table", part: "th" }, {
        fontFamily: "{font.body}",
        fontSize: "var(--bp-th-fs, 1rem)",
        textTransform: "none",
        letterSpacing: "0",
        fontWeight: 400,
        color: "{color.text-muted}",
        paddingY: "var(--bp-th-py, 20px)",
        paddingX: "var(--bp-th-px, 24px)",
        borderColor: "{color.border}",
        borderRightWidth: "var(--bp-th-divide, 0px)",
        "border-right-style": "solid",
      }),
      r({ component: "table", part: "td" }, { fontSize: "var(--bp-td-fs, 1rem)", paddingY: "var(--bp-td-py, 22px)", paddingX: "var(--bp-th-px, 24px)", borderColor: "{color.border}" }),
      r({ component: "table", part: "row", state: "hover" }, { bg: "color-mix(in oklab, #ff5e1f 3%, var(--n-color-surface))" }),

      /* ---------- footer: white, outside the frame, dashed rule above the legal bar ---------- */
      r({ component: "footer" }, { bg: "{color.surface}", borderTopWidth: "1px", borderStyle: "dashed", borderColor: "var(--bp-rail)", paddingTop: "40px", paddingBottom: 0 }),
      r({ component: "footer", part: "title" }, { fontFamily: "{font.body}", fontSize: "13px", fontWeight: 500, textTransform: "none", letterSpacing: 0, color: "{color.text-muted}", marginBottom: "8px" }),
      r({ component: "footer", part: "column" }, { gap: "14px" }),
      r({ component: "footer", part: "link" }, { fontSize: "1rem", color: "{color.text}" }),
      r({ component: "footer", part: "link", state: "hover" }, { color: "{color.accent}" }),
      r({ component: "footer", part: "bottom" }, { marginTop: "clamp(3rem, 8vw, 7.5rem)", paddingY: "22px", borderStyle: "dashed", borderColor: "var(--bp-rail)", fontSize: "14px", color: "{color.text-muted}" }),

      /* ---------- dashboard: the console (appShell remaps the tokens) ---------- */
      r({ component: "appShell" }, { ...CONSOLE_SHARED, "--bp-avatar-r": "9999px", "--bp-th-py": "12px", "--bp-th-px": "16px", "--bp-td-py": "12px", "--bp-card-sh": "none", "--bp-badge-bd": "var(--n-color-border-strong)", letterSpacing: "0", bg: "{color.bg}" }, "Dashboard mode: Inter console with blue actions"),
      r({ component: "appShell", mode: "light" }, CONSOLE_LIGHT),
      r({ component: "appShell", mode: "dark" }, CONSOLE_DARK),
      r({ component: "appShell", part: "bar" }, { height: "56px", paddingY: 0, bg: "{color.bg}", backdropBlur: "0px", borderColor: "{color.border}" }),
      r({ component: "appShell", part: "content" }, { paddingTop: "32px", paddingX: "clamp(1rem, 3vw, 2rem)", width: "100%", maxWidth: "76rem", marginX: "auto" }),
      r({ component: "sidebar", variant: "sunken" }, { bg: "{color.bg}" }),
      r({ component: "sidebar" }, { bg: "{color.bg}", padding: "12px", gap: "2px", borderColor: "{color.border}" }),
      r({ component: "sidebar", part: "header" }, { height: "44px", paddingX: "6px", marginBottom: "8px", fontWeight: 500, fontSize: "14px" }),
      r({ component: "sidebar", part: "sectionLabel" }, { fontSize: "13px", color: "{color.text-muted}", textTransform: "none", letterSpacing: 0, fontFamily: INTER, paddingX: "10px", paddingTop: "14px", marginBottom: "2px" }),
      r({ component: "sidebar", part: "section" }, { gap: "2px" }),
      r({ component: "sidebar", part: "item" }, { height: "33px", paddingX: "12px", radius: "8px", fontSize: "14px", fontWeight: 500, color: "{color.text}", gap: "10px" }),
      r({ component: "sidebar", part: "item", state: "hover" }, { bg: "{color.surface-sunken}" }),
      r({ component: "sidebar", part: "item", state: "current" }, { bg: "{color.surface-sunken}", shadow: "none", fontWeight: 500 }),
      r({ component: "sidebar", part: "itemIcon" }, { iconSize: "15px", color: "{color.text-subtle}" }),
      r({ component: "sidebar", part: "count" }, { fontFamily: INTER, fontSize: "11px" }),
      r({ component: "sidebar", part: "footer" }, { borderWidth: 0, borderTopWidth: "1px", borderStyle: "solid", borderColor: "{color.border}", paddingTop: "12px" }),
      r({ component: "pageHeader" }, { marginBottom: "28px", alignItems: "flex-start" }),
      r({ component: "pageHeader", part: "title" }, { fontSize: "22px", fontWeight: 600, letterSpacing: "-0.015em", lineHeight: 1.2 }),
      r({ component: "pageHeader", part: "description" }, { fontSize: "15px", color: "{color.text-muted}" }),
      r({ component: "pageHeader", part: "eyebrow" }, { fontSize: "13px" }),
      r({ component: "chart", part: "line" }, { strokeWidth: 1.5 }),
      r({ component: "progress", part: "track" }, { bg: "{color.surface-sunken}" }),
      r({ component: "dialog", part: "panel" }, { radius: "8px", fontFamily: SANS }),
    ],
    guide: {
      feel: "Engineered calm: a white page with a faint dot field, one framed 1200px column with dashed rails, flush hairline cells with no radius or shadow, and one loud accent used in big confident blocks (the hero panel, the final call to action, primary pills). Headlines are light grotesk at line-height 1, never bold; text is a calm sans with mono only for tags and code. Inside the product it becomes a quiet console: Inter, 8px radii, hairline cards with header strips and a calm blue action colour.",
      product: "",
      packs: [],
      rules: [
        { id: "bp-accent", kind: "do", text: "Use one accent only, boldly but rarely: the hero panel, the final CTA panel, primary pills and at most one accent cell per grid." },
        { id: "bp-cells", kind: "do", text: "Lay out cards as flush cells sharing 1px hairlines, with 32px padding, no radius and no shadow." },
        { id: "bp-headings", kind: "dont", text: "Do not make headlines bold or widely tracked; keep them at the heading weight, -0.025em and line-height 1." },
        { id: "bp-pills", kind: "do", text: "Every marketing button is a pill: raised accent for the primary action, white with a hairline for the secondary, white on accent panels." },
        { id: "bp-sections", kind: "dont", text: "No dark or grey section bands and no gradients across sections; bands are white, the faint brand tint, or the solid accent panel." },
        { id: "bp-mono", kind: "do", text: "Use mono uppercase only for tags, eyebrows, code and status strings; everything else is sentence case." },
        { id: "bp-heads", kind: "do", text: "Centre section heads: H2 with a grey lead 24px below and 64px of space above the grid." },
        { id: "bp-console", kind: "do", text: "In the app keep the console quiet: 14px Inter, 22px/600 page titles, 36px controls, status as dots, no shadows on the chrome." },
        { id: "bp-visuals", kind: "dont", text: "No stock photo heroes, 3D blobs, emoji or illustrated people; explain the product with diagrams, tables, code and status chips." },
      ],
      lessons: "",
      language: "English and Persian (RTL)",
    },
  },
);
