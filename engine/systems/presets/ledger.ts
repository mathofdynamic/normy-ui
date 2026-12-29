import { createSystem, r } from "../../system";
import type { Props } from "../../types";

/* ------------------------------------------------------------------ *
 * Ledger: made from the fintech-design skill (~/.claude/skills/fintech-design).
 * Style reference: Wise. Measured from the skill's assets/fin.css and its
 * home, rates and pricing templates at 1440 and 390 px.
 *
 * The look: very heavy, tight, uppercase display headlines; one light,
 * saturated accent used as whole floors and sheets with a near-black
 * relative of the same hue as its ink; huge soft panels (28 / 37.5 px)
 * almost touching the screen edge; flat 48 px pills; small calm Inter.
 *
 * Grounds. The skill's floors map onto the stock variants so every page
 * stays portable:
 *   white  = section/box plain        neutral = section muted, box sunken
 *   accent = section/box accent       deep    = section/box inverse
 *   tool card (white, 37.5, soft 40px shadow) = card raised, box raised
 *   pop (soft second colour) and ink (near-black panel) = instance "pop" /
 *   "ink" on a box or section (the page picks a fallback variant for
 *   other styles).
 * Persian: an element with instance "site-fa" (the root of a Persian page)
 * switches display line height and tracking the way the skill's
 * :lang(fa) rules do (Vazirmatn 900, line height 1.22 to 1.27, no tracking).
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

/* Raw palette (fixed hex from the skill's OKLCH formulas with accent #c3b1ff). */
const ACCENT = "#c3b1ff";
const DEEP = "#2f2051"; // oklch(.29 .085 h)
const PALE = "#efebff"; // oklch(.95 .033 h)
const NEUTRAL = "#eeedf1"; // 8% deep in white
const POP = "#f8c9a9"; // oklch(.868 .068 55), the soft second colour
const INK = "#0e0f0c";
const BODY = "#454745";
const INKPANEL = "#21231d";
const ONDEEP = "#e9ebe7";

const pal = colors({
  bg: ["#ffffff", "#120f19"],
  surface: ["#ffffff", "#1b1724"],
  "surface-raised": ["#ffffff", "#221d2d"],
  "surface-sunken": [NEUTRAL, "#1d1927"],
  "surface-inverse": [DEEP, DEEP],
  overlay: ["rgb(14 15 12 / 0.5)", "rgb(0 0 0 / 0.66)"],
  text: [INK, "#f3f1f7"],
  "text-muted": [BODY, "#c9c5d1"],
  "text-subtle": ["#6a6c6a", "#9d99a6"],
  "text-inverse": [ONDEEP, ONDEEP],
  "text-on-accent": [DEEP, DEEP],
  border: ["rgb(14 15 12 / 0.12)", "rgb(255 255 255 / 0.14)"],
  "border-strong": ["#868685", "#8c8796"],
  "border-subtle": ["rgb(14 15 12 / 0.08)", "rgb(255 255 255 / 0.08)"],
  accent: [ACCENT, ACCENT],
  "accent-hover": ["#b19fec", "#d2c4ff"],
  "accent-soft": [PALE, "rgb(195 177 255 / 0.16)"],
  "accent-text": [DEEP, ACCENT],
  success: ["#0a6b2d", "#5fd38a"],
  "success-soft": ["rgb(10 107 45 / 0.1)", "rgb(95 211 138 / 0.16)"],
  "success-text": ["#0a6b2d", "#7fe0a3"],
  warning: ["#b86e00", "#f4ca84"],
  "warning-soft": ["rgb(244 202 132 / 0.35)", "rgb(244 202 132 / 0.16)"],
  "warning-text": ["#7a4a00", "#f4ca84"],
  danger: ["#c62424", "#ff7a7a"],
  "danger-soft": ["rgb(198 36 36 / 0.08)", "rgb(255 122 122 / 0.16)"],
  "danger-text": ["#c62424", "#ff9a9a"],
  info: [DEEP, ACCENT],
  "info-soft": [PALE, "rgb(195 177 255 / 0.16)"],
  "info-text": [DEEP, ACCENT],
  focus: [DEEP, ACCENT],
  selection: ["rgb(195 177 255 / 0.5)", "rgb(195 177 255 / 0.35)"],
  link: [DEEP, ACCENT],
  shadow: ["#454745", "#000000"],
  "chart-1": [DEEP, ACCENT],
  "chart-2": [ACCENT, "#8f7bd9"],
  "chart-3": [POP, POP],
  "chart-4": ["#0a6b2d", "#5fd38a"],
  "chart-5": ["#c62424", "#ff7a7a"],
  "chart-6": ["#b7b3c2", "#4e4a5c"],
});

/* Raw vars that grounds use to remap Normy's roles locally (light / dark). */
const RAW_LIGHT: Props = {
  "--fin-accent": ACCENT,
  "--fin-deep": DEEP,
  "--fin-pale": PALE,
  "--fin-neutral": NEUTRAL,
  "--fin-pop": POP,
  "--fin-ink": INK,
  "--fin-inkpanel": INKPANEL,
  "--fin-white": "#ffffff",
  "--fin-text": INK,
  "--fin-body": BODY,
  "--fin-subtle": "#6a6c6a",
  "--fin-line": "rgb(14 15 12 / 0.12)",
  "--fin-link": DEEP,
  "--fin-soft": PALE,
  "--fin-soft-text": DEEP,
};
const RAW_DARK: Props = {
  "--fin-white": "#221d2d",
  "--fin-neutral": "#1d1927",
  "--fin-text": "#f3f1f7",
  "--fin-body": "#c9c5d1",
  "--fin-subtle": "#9d99a6",
  "--fin-line": "rgb(255 255 255 / 0.14)",
  "--fin-link": ACCENT,
  "--fin-soft": "rgb(195 177 255 / 0.16)",
  "--fin-soft-text": ACCENT,
};

/* A white tool card resets every role to the page defaults (it may sit on deep, ink or accent). */
const RESET: Props = {
  "--n-color-text": "var(--fin-text)",
  "--n-color-text-muted": "var(--fin-body)",
  "--n-color-text-subtle": "var(--fin-subtle)",
  "--n-color-link": "var(--fin-link)",
  "--n-color-accent": "var(--fin-accent)",
  "--n-color-accent-hover": "color-mix(in srgb, var(--fin-deep) 12%, var(--fin-accent))",
  "--n-color-accent-text": "var(--fin-link)",
  "--n-color-accent-soft": "var(--fin-soft)",
  "--n-color-text-on-accent": "var(--fin-deep)",
  "--n-color-border": "var(--fin-line)",
  "--n-color-surface-sunken": "var(--fin-neutral)",
  "--n-color-chart-1": "var(--fin-link)",
  "--fin-on-ink": "var(--fin-pale)",
  color: "var(--fin-text)",
};

/* Accent ground: everything in deep, buttons deep with accent text. */
const ON_ACCENT: Props = {
  bg: "var(--fin-accent)",
  color: "var(--fin-deep)",
  "--n-color-text": "var(--fin-deep)",
  "--n-color-text-muted": "var(--fin-deep)",
  "--n-color-text-subtle": "color-mix(in srgb, var(--fin-deep) 78%, transparent)",
  "--n-color-link": "var(--fin-deep)",
  "--n-color-accent-text": "var(--fin-deep)",
  "--n-color-accent": "var(--fin-deep)",
  "--n-color-accent-hover": "color-mix(in srgb, var(--fin-accent) 12%, var(--fin-deep))",
  "--n-color-text-on-accent": "var(--fin-accent)",
  "--n-color-accent-soft": "color-mix(in srgb, #fff 32%, var(--fin-accent))",
  "--n-color-border": "color-mix(in srgb, var(--fin-deep) 18%, transparent)",
  "--n-color-border-strong": "var(--fin-deep)",
  "--n-color-surface-sunken": "color-mix(in srgb, #fff 32%, var(--fin-accent))",
  "--n-color-surface-inverse": "var(--fin-deep)",
  "--n-color-chart-1": "var(--fin-deep)",
  "--n-color-focus": "var(--fin-deep)",
  "--fin-on-ink": "var(--fin-accent)",
};

/* Deep ground: heads and links in accent, text in a pale grey, buttons accent. */
const ON_DEEP: Props = {
  bg: "var(--fin-deep)",
  color: ONDEEP,
  "--n-color-text": "var(--fin-accent)",
  "--n-color-text-muted": ONDEEP,
  "--n-color-text-subtle": "color-mix(in srgb, #e9ebe7 70%, transparent)",
  "--n-color-link": "var(--fin-accent)",
  "--n-color-accent-text": "var(--fin-accent)",
  "--n-color-accent": "var(--fin-accent)",
  "--n-color-accent-hover": "color-mix(in srgb, var(--fin-deep) 12%, var(--fin-accent))",
  "--n-color-text-on-accent": "var(--fin-deep)",
  "--n-color-accent-soft": "color-mix(in srgb, var(--fin-accent) 22%, var(--fin-deep))",
  "--n-color-border": "rgb(255 255 255 / 0.18)",
  "--n-color-border-strong": "rgb(255 255 255 / 0.4)",
  "--n-color-surface-sunken": "color-mix(in srgb, var(--fin-accent) 16%, var(--fin-deep))",
  "--n-color-surface-inverse": "var(--fin-accent)",
  "--n-color-chart-1": "var(--fin-accent)",
  "--n-color-focus": "var(--fin-accent)",
  "--fin-on-ink": "var(--fin-deep)",
};

/* Ink ground: the near-black panel with the soft second colour as its ink. */
const ON_INK: Props = {
  ...ON_DEEP,
  bg: "var(--fin-inkpanel)",
  "--n-color-text": "var(--fin-pop)",
  "--n-color-link": "var(--fin-pop)",
  "--n-color-accent-text": "var(--fin-pop)",
  "--n-color-accent": "var(--fin-pop)",
  "--n-color-accent-hover": "color-mix(in srgb, #000 12%, var(--fin-pop))",
  "--n-color-text-on-accent": "var(--fin-ink)",
  "--n-color-accent-soft": "#33362e",
  "--n-color-surface-sunken": "#33362e",
  "--n-color-chart-1": "var(--fin-pop)",
  "--n-color-focus": "var(--fin-pop)",
};

/* Pop ground: the soft second colour with ink text. */
const ON_POP: Props = {
  ...ON_ACCENT,
  bg: "var(--fin-pop)",
  color: "var(--fin-ink)",
  "--n-color-text": "var(--fin-ink)",
  "--n-color-text-muted": "var(--fin-ink)",
  "--n-color-text-subtle": "color-mix(in srgb, var(--fin-ink) 70%, transparent)",
  "--n-color-link": "var(--fin-ink)",
  "--n-color-accent-text": "var(--fin-ink)",
  "--n-color-accent": "var(--fin-ink)",
  "--n-color-accent-hover": "#2a2c26",
  "--n-color-text-on-accent": "var(--fin-pop)",
  "--n-color-accent-soft": "color-mix(in srgb, #fff 35%, var(--fin-pop))",
  "--n-color-border": "rgb(14 15 12 / 0.2)",
  "--n-color-border-strong": "var(--fin-ink)",
  "--n-color-surface-sunken": "color-mix(in srgb, #000 12%, var(--fin-pop))",
  "--n-color-surface-inverse": "var(--fin-inkpanel)",
  "--n-color-chart-1": "var(--fin-inkpanel)",
  "--n-color-focus": "var(--fin-ink)",
  "--fin-on-ink": "var(--fin-pop)",
};

/* Display type (Tally Display in the skill; Archivo Black-weight, condensed here). */
const DISPLAY: Props = {
  fontFamily: "{font.display}",
  fontWeight: 900,
  textTransform: "uppercase",
  fontStretch: "{type.heading-stretch}",
  letterSpacing: "var(--fin-ls-d, -0.028em)",
  textWrap: "balance",
};
/* Inter titles in sentence case (.t1 to .t4). */
const TITLE: Props = {
  fontFamily: "{font.body}",
  fontWeight: 600,
  textTransform: "none",
  fontStretch: "100%",
  textWrap: "balance",
};
/* A ground's flat pill (header links, chips). */
const pill: Props = { radius: "999px", borderWidth: 0, shadow: "none" };

const FONT_DISPLAY = "var(--font-archivo), var(--font-vazirmatn), ui-sans-serif, sans-serif";
const FONT_BODY = "var(--font-inter), var(--font-vazirmatn), ui-sans-serif, sans-serif";

export const ledger = createSystem(
  {
    id: "ledger",
    name: "Ledger",
    description: "Very heavy, tight uppercase headlines over calm small sans text, one light saturated accent laid as whole floors and soft oversized panels with a near-black ink of the same hue, flat pill buttons and white tool cards.",
    tags: ["preset", "fintech", "finance", "bold", "bilingual"],
  },
  {
    tokens: {
      ...pal.tokens,
      "font.display": FONT_DISPLAY,
      "font.heading": FONT_DISPLAY,
      "font.body": FONT_BODY,
      "font.mono": "var(--font-dm-mono), ui-monospace, monospace",
      "type.heading-case": "uppercase",
      "type.heading-stretch": 80,
      "type.label-case": "none",
      "type.label-font": FONT_BODY,
      "type.measure": "620px",
      "weight.heading": 900,
      "weight.medium": 600,
      "weight.semibold": 600,
      "weight.bold": 700,
      /* 14 / 16 / 18 / 20 / 24.5 / 28.5, then t1 44.75, d2 58, d1b 88.5, d1 103.5 (phones 32 / 36 / 46 / 50). */
      "text.xs": "14px",
      "text.sm": "16px",
      "text.base": "18px",
      "text.lg": "20px",
      "text.xl": "24.5px",
      "text.2xl": "clamp(24px, 22.3px + 0.43vw, 28.5px)",
      "text.3xl": "clamp(32px, 27.26px + 1.214vw, 44.75px)",
      "text.4xl": "clamp(36px, 27.83px + 2.095vw, 58px)",
      "text.5xl": "clamp(46px, 30.2px + 4.048vw, 88.5px)",
      "text.display": "clamp(50px, 30.13px + 5.095vw, 103.5px)",
      "leading.tight": 0.875,
      "leading.snug": 1.23,
      "leading.normal": 1.444,
      "leading.relaxed": 1.55,
      "tracking.tighter": "-0.036em",
      "tracking.tight": "-0.03em",
      "tracking.normal": "0.01em",
      "tracking.wide": "0.01em",
      "tracking.caps": "-0.006em",
      "space.unit": "4px",
      "size.control-xs": "28px",
      "size.control-sm": "32px",
      "size.control-md": "48px",
      "size.control-lg": "48px",
      "size.container": "1440px",
      "size.container-narrow": "740px",
      "size.gutter": "clamp(16px, 7.43vw - 12.97px, 94px)",
      "size.section": "clamp(40px, 33.3px + 1.71vw, 56px)",
      "radius.base": "10px",
      "radius.control": "999px",
      "radius.card": "37.5px",
      "radius.overlay": "28.2px",
      "radius.badge": "999px",
      "radius.input": "10px",
      "border.hairline": "1px",
      "border.thin": "1px",
      "border.thick": "2px",
      "shadow.1": sh([0, 6, 20, 0, "rgb(0 0 0 / 0.08)"]),
      "shadow.2": sh([0, 0, 40, 0, "rgb(69 71 69 / 0.2)"]),
      "shadow.3": sh([0, 6, 24, 0, "rgb(0 0 0 / 0.12)"]),
      "shadow.4": sh([0, 16, 48, 0, "rgb(14 15 12 / 0.18)"]),
      "shadow.5": sh([0, 24, 64, 0, "rgb(14 15 12 / 0.22)"]),
      "shadow.press": "none",
      "shadow.halo": sh([0, 0, 0, 2, "var(--n-color-focus)", true]),
      "duration.instant": 60,
      "duration.fast": 150,
      "duration.base": 150,
      "duration.slow": 500,
      "duration.slower": 600,
      "easing.standard": bz([0.25, 0.1, 0.25, 1]),
      "easing.enter": bz([0.25, 0.1, 0.25, 1]),
      "easing.spring": bz([0.25, 0.1, 0.25, 1]),
      "motion.page-effect": "none",
      "focus.width": "2px",
      "focus.offset": "2px",
      "target.min": "24px",
    },
    dark: pal.dark,
    /* Persian (the skill's :lang(fa) rules): no tracking anywhere, display line height 1.22 to 1.27, looser text. */
    fa: { "--fin-ls-body": "0em", "--fin-ls-d": "0em", "--fin-ls-t": "0em", "--fin-lh-d1": 1.22, "--fin-lh-d1b": 1.23, "--fin-lh-d2": 1.27, "--fin-lh-d3": 1.35, "--fin-lh-text": 1.75, "leading.normal": 1.75, "leading.snug": 1.45, "leading.tight": 1.25, "tracking.tighter": "0em", "tracking.tight": "0em", "tracking.normal": "0em", "tracking.caps": "0em" },
    rules: [
      /* ---------- page ---------- */
      r({}, { ...RAW_LIGHT, fontSize: "{text.base}", letterSpacing: "var(--fin-ls-body, 0.01em)", lineHeight: 1.444 }),
      r({ mode: "dark" }, RAW_DARK),

      /* ---------- grounds ---------- */
      r({ component: "section" }, { paddingY: "{size.section}", color: "{color.text}" }),
      r({ component: "section", size: "lg" }, { paddingY: "calc({size.section} * 2)" }),
      r({ component: "section", size: "sm" }, { paddingY: "calc({size.section} * 0.68)" }),
      r({ component: "section", variant: "muted" }, { bg: "{color.surface-sunken}" }),
      r({ component: "section", variant: "accent" }, ON_ACCENT),
      r({ component: "section", variant: "inverse" }, ON_DEEP),
      r({ component: "section", variant: "bordered" }, { borderColor: "{color.border}" }),
      r({ component: "section", instance: "pop" }, ON_POP),
      r({ component: "section", instance: "ink" }, ON_INK),

      /* Sheets and panels. Sizes: sm 16, md 28 (panel), lg 56, xl 75 x 56 (sheet). */
      r({ component: "box", variant: "surface" }, { ...RESET, bg: "var(--fin-white)", borderWidth: 0, radius: "28.2px" }),
      r({ component: "box", variant: "raised" }, { ...RESET, bg: "var(--fin-white)", borderWidth: 0, radius: "37.5px", shadow: "{shadow.2}" }),
      r({ component: "box", variant: "sunken" }, { bg: "{color.surface-sunken}", radius: "28.2px" }),
      r({ component: "box", variant: "inverse" }, { ...ON_DEEP, radius: "28.2px" }),
      r({ component: "box", variant: "accent" }, { ...ON_ACCENT, radius: "28.2px" }),
      r({ component: "box", variant: "outline" }, { borderWidth: "1px", borderStyle: "solid", borderColor: "{color.border-strong}", radius: "10px" }),
      r({ component: "box", instance: "pop" }, { ...ON_POP, radius: "28.2px" }),
      r({ component: "box", instance: "deep" }, { ...ON_DEEP, radius: "28.2px" }),
      r({ component: "box", instance: "ink" }, { ...ON_INK, radius: "28.2px" }),
      r({ component: "box", size: "sm" }, { padding: "16px" }),
      r({ component: "box", size: "md" }, { padding: "24px" }),
      r({ component: "box", size: "md", bp: "md" }, { padding: "28px" }),
      r({ component: "box", size: "lg" }, { padding: "28px" }),
      r({ component: "box", size: "lg", bp: "md" }, { padding: "56px" }),
      r({ component: "box", size: "xl" }, { paddingY: "48px", paddingX: "20px", radius: "24px" }),
      r({ component: "box", size: "xl", bp: "md" }, { paddingY: "75px", paddingX: "56px", radius: "37.5px" }),
      r({ component: "container" }, { maxWidth: "{size.container}", paddingX: "{size.gutter}" }),
      r({ component: "container", variant: "wide" }, { maxWidth: "1440px", paddingX: 0 }),
      r({ component: "container", variant: "wide", bp: "md" }, { paddingX: "8px" }),
      r({ component: "container", variant: "wide", bp: "lg" }, { paddingX: "19px" }),
      r({ component: "divider" }, { borderColor: "{color.border}" }),

      /* ---------- type ---------- */
      r({ component: "heading" }, { color: "{color.text}", fontFamily: "{font.heading}", fontWeight: 900, textTransform: "uppercase" }),
      r({ component: "heading", variant: "display" }, { ...DISPLAY, fontSize: "{text.display}", lineHeight: "var(--fin-lh-d1, 0.873)" }),
      r({ component: "heading", variant: "h1" }, { ...DISPLAY, fontSize: "{text.5xl}", lineHeight: "var(--fin-lh-d1b, 0.875)" }),
      r({ component: "heading", variant: "h2" }, { ...DISPLAY, fontSize: "{text.4xl}", lineHeight: "var(--fin-lh-d2, 0.938)", letterSpacing: "var(--fin-ls-d, -0.032em)" }),
      r({ component: "heading", variant: "h3" }, { ...TITLE, fontSize: "{text.3xl}", lineHeight: 1.075, letterSpacing: "var(--fin-ls-t, -0.03em)" }),
      r({ component: "heading", variant: "h4" }, { ...TITLE, fontSize: "{text.2xl}", lineHeight: 1.133, letterSpacing: "var(--fin-ls-t, -0.025em)" }),
      r({ component: "heading", variant: "h5" }, { ...TITLE, fontSize: "{text.xl}", lineHeight: 1.23, letterSpacing: "var(--fin-ls-t, -0.015em)" }),
      r({ component: "heading", variant: "eyebrow" }, { ...TITLE, fontSize: "{text.sm}", color: "{color.text}", letterSpacing: 0, lineHeight: 1.45 }),
      r({ component: "heading", part: "accent" }, { color: "{color.accent-text}" }),

      r({ component: "text" }, { fontSize: "{text.base}", lineHeight: "{leading.normal}", color: "{color.text}" }),
      r({ component: "text", variant: "lead" }, { fontSize: "{text.lg}", lineHeight: "var(--fin-lh-text, 1.4)", letterSpacing: "var(--fin-ls-t, -0.005em)", color: "{color.text-muted}", maxWidth: "620px" }),
      r({ component: "text", variant: "muted" }, { color: "{color.text-muted}" }),
      r({ component: "text", variant: "small" }, { fontSize: "{text.sm}", lineHeight: 1.5, color: "{color.text-muted}" }),
      r({ component: "text", variant: "caption" }, { fontSize: "{text.xs}", lineHeight: 1.55, color: "{color.text-subtle}" }),
      r({ component: "text", variant: "label" }, { fontSize: "{text.xs}", lineHeight: 1.55, letterSpacing: "var(--fin-ls-t, -0.006em)", color: "{color.text}", textTransform: "none", fontFamily: "{font.body}" }),
      r({ component: "text", variant: "strong" }, { fontWeight: 600 }),
      r({ component: "text", variant: "accent" }, { color: "{color.accent-text}", fontWeight: 600 }),
      r({ component: "text", variant: "mono" }, { fontFamily: "{font.mono}", fontSize: "{text.xs}" }),

      r({ component: "link" }, { color: "{color.link}", fontWeight: 600, textDecorationColor: "currentColor", textDecorationThickness: "1px", textUnderlineOffset: "0.32em" }),
      r({ component: "link", state: "hover" }, { textDecorationThickness: "2px" }),
      r({ component: "link", variant: "subtle" }, { fontWeight: 400, textDecorationLine: "none" }),
      r({ component: "link", variant: "subtle", state: "hover" }, { textDecorationLine: "underline", textDecorationThickness: "1px" }),
      r({ component: "link", variant: "nav" }, { color: "{color.link}", fontWeight: 400, fontSize: "{text.base}", textDecorationLine: "none" }),
      r({ component: "link", variant: "nav", state: "hover" }, { color: "{color.link}", textDecorationLine: "underline" }),
      r({ component: "link", part: "icon", state: "hover" }, { translateX: 0 }),

      r({ component: "quote" }, { borderLeftWidth: 0, paddingLeft: 0, gap: "28px" }),
      r({ component: "quote", part: "text" }, { fontFamily: "{font.body}", fontSize: "{text.lg}", fontWeight: 600, lineHeight: "var(--fin-lh-text, 1.4)", letterSpacing: "var(--fin-ls-t, -0.005em)", color: "{color.text}" }),
      r({ component: "quote", part: "cite" }, { color: "{color.text}", fontSize: "{text.sm}", fontWeight: 600 }),
      r({ component: "quote", variant: "card" }, { ...ON_ACCENT, borderWidth: 0, radius: "28.2px", padding: "28px", minHeight: "460px", justifyContent: "space-between" }),
      r({ component: "code" }, { radius: "8px", bg: "{color.surface-sunken}", borderWidth: 0 }),

      /* ---------- actions: flat pills, colour change 0.15 s, press 0.98 ---------- */
      r({ component: "button" }, { height: "auto", minHeight: "{size.control-md}", paddingX: "16px", paddingY: "11px", radius: "999px", fontSize: "{text.sm}", fontWeight: 600, letterSpacing: "var(--fin-ls-t, -0.011em)", lineHeight: "24px", borderWidth: 0, shadow: "none", transitionProperty: "background-color, color, scale, box-shadow", transitionDuration: "150ms" }),
      r({ component: "button", state: "active" }, { translateY: 0, scale: 0.98 }),
      r({ component: "button", state: "disabled" }, { bg: "#e6e7e5", color: "#8a8c89", opacity: 1 }),
      r({ component: "button", variant: "solid" }, { bg: "{color.accent}", color: "{color.text-on-accent}", shadow: "none" }),
      r({ component: "button", variant: "solid", state: "hover" }, { bg: "{color.accent-hover}" }),
      r({ component: "button", variant: "soft" }, { bg: "{color.accent-soft}", color: "{color.accent-text}" }),
      r({ component: "button", variant: "soft", state: "hover" }, { bg: "color-mix(in srgb, var(--n-color-text-on-accent) 12%, var(--n-color-accent-soft))" }),
      r({ component: "button", variant: "outline" }, { bg: "transparent", color: "{color.link}", shadow: "inset 0 0 0 1px currentColor" }),
      r({ component: "button", variant: "outline", state: "hover" }, { bg: "color-mix(in srgb, currentColor 8%, transparent)" }),
      r({ component: "button", variant: "ghost" }, { color: "{color.link}" }),
      r({ component: "button", variant: "ghost", state: "hover" }, { bg: "color-mix(in srgb, var(--n-color-link) 10%, transparent)" }),
      r({ component: "button", variant: "ink" }, { bg: "{color.surface-inverse}", color: "var(--fin-on-ink, var(--fin-pale))", shadow: "none", paddingX: "25px" }),
      r({ component: "button", variant: "ink", state: "hover" }, { opacity: 1, bg: "color-mix(in srgb, var(--fin-on-ink, #fff) 12%, var(--n-color-surface-inverse))" }),
      r({ component: "button", variant: "link" }, { color: "{color.link}", minHeight: 0, paddingX: 0, paddingY: 0, fontSize: "{text.base}", textDecorationColor: "currentColor", textUnderlineOffset: "0.32em", textDecorationThickness: "1px" }),
      r({ component: "button", variant: "link", state: "hover" }, { textDecorationThickness: "2px", bg: "transparent" }),
      r({ component: "button", variant: "danger" }, { bg: "{color.danger}", color: "#fff", shadow: "none" }),
      r({ component: "button", variant: "list" }, { radius: "16px", minHeight: "72px", bg: "{color.surface-sunken}", paddingX: "12px" }),
      r({ component: "button", size: "xs" }, { minHeight: "28px", paddingY: "2px", paddingX: "10px", fontSize: "{text.xs}", radius: "999px" }),
      r({ component: "button", size: "sm" }, { minHeight: "32px", paddingY: "4px", paddingX: "12px", fontSize: "{text.sm}" }),
      r({ component: "button", size: "lg" }, { minHeight: "48px", paddingX: "25px", fontSize: "{text.sm}" }),

      r({ component: "iconButton" }, { radius: "50%", borderWidth: 0, color: "{color.text-on-accent}", transitionProperty: "background-color, scale", transitionDuration: "150ms" }),
      r({ component: "iconButton", state: "active" }, { scale: 0.98 }),
      r({ component: "iconButton", state: "disabled" }, { bg: "rgb(120 122 118 / 0.18)", color: "rgb(69 71 69 / 0.45)", opacity: 1 }),
      r({ component: "iconButton", variant: "ghost" }, { color: "{color.link}" }),
      r({ component: "iconButton", variant: "ghost", state: "hover" }, { bg: "color-mix(in srgb, var(--n-color-link) 10%, transparent)", color: "{color.link}" }),
      r({ component: "iconButton", variant: "solid" }, { bg: "{color.accent}", color: "{color.text-on-accent}" }),
      r({ component: "iconButton", variant: "solid", state: "hover" }, { bg: "{color.accent-hover}", color: "{color.text-on-accent}" }),
      r({ component: "iconButton", variant: "soft" }, { bg: "{color.accent-soft}", color: "{color.accent-text}" }),
      r({ component: "iconButton", variant: "outline" }, { bg: "transparent", color: "{color.text}", shadow: "inset 0 0 0 1px var(--n-color-border)" }),
      r({ component: "iconButton", variant: "outline", state: "hover" }, { bg: "{color.surface-sunken}" }),
      r({ component: "iconButton", size: "md" }, { width: "48px", height: "48px", iconSize: "22px" }),
      r({ component: "iconButton", size: "sm" }, { width: "40px", height: "40px", radius: "50%" }),
      r({ component: "iconButton", size: "lg" }, { width: "78px", height: "78px", iconSize: "40px" }),

      /* Badges are quiet labels ("Sample"); chips are 32 px pills. No small capitals anywhere. */
      r({ component: "badge" }, { ...pill, height: "auto", minHeight: "26px", paddingX: "10px", paddingY: "2px", fontFamily: "{font.body}", fontSize: "{text.xs}", fontWeight: 600, textTransform: "none", letterSpacing: 0, bg: "{color.surface-sunken}", color: "{color.text}" }),
      r({ component: "badge", variant: "accent" }, { bg: "{color.accent}", color: "{color.text-on-accent}" }),
      r({ component: "badge", variant: "outline" }, { bg: "transparent", shadow: "inset 0 0 0 1px currentColor" }),
      r({ component: "badge", variant: "inverse" }, { bg: "{color.surface-inverse}", color: "var(--fin-on-ink, var(--fin-pale))" }),
      r({ component: "badge", variant: "success" }, { bg: "transparent", color: "{color.success-text}", paddingX: 0 }),
      r({ component: "badge", variant: "danger" }, { bg: "transparent", color: "{color.danger-text}", paddingX: 0 }),
      r({ component: "badge", variant: "info" }, { bg: "{color.accent-soft}", color: "{color.accent-text}" }),
      r({ component: "badge", variant: "warning" }, { bg: "{color.warning-soft}", color: "{color.warning-text}" }),
      r({ component: "chip" }, { ...pill, height: "32px", paddingLeft: "16px", paddingRight: "16px", fontSize: "{text.xs}", fontWeight: 600, bg: "transparent", color: "{color.link}", shadow: "inset 0 0 0 1px color-mix(in srgb, var(--n-color-link) 55%, transparent)" }),
      r({ component: "chip", state: "hover" }, { bg: "color-mix(in srgb, var(--n-color-link) 8%, transparent)" }),
      r({ component: "chip", state: "selected" }, { bg: "{color.accent}", color: "{color.text-on-accent}", shadow: "none" }),
      r({ component: "chip", variant: "accent" }, { bg: "{color.accent}", color: "{color.text-on-accent}", shadow: "none" }),
      r({ component: "avatar" }, { borderWidth: 0, bg: "{color.accent-soft}", color: "{color.link}", fontFamily: "{font.display}", fontWeight: 900 }),
      r({ component: "avatar", part: "fallback" }, { bg: "transparent", color: "inherit", letterSpacing: 0 }),
      r({ component: "avatar", size: "lg" }, { size: "72px", fontSize: "30px" }),
      r({ component: "avatar", size: "md" }, { size: "48px", fontSize: "20px" }),

      /* ---------- cards and data ---------- */
      r({ component: "card" }, { ...RESET, bg: "var(--fin-white)", borderWidth: 0, radius: "37.5px", shadow: "{shadow.2}", "--n-card-pad": "28px" }),
      r({ component: "card", bp: "md" }, {}),
      r({ component: "card", part: "title" }, { ...TITLE, fontSize: "{text.xl}", lineHeight: 1.23, letterSpacing: "var(--fin-ls-t, -0.015em)" }),
      r({ component: "card", part: "eyebrow" }, { fontFamily: "{font.body}", textTransform: "none", letterSpacing: 0, fontSize: "{text.xs}", color: "{color.text}" }),
      r({ component: "card", part: "description" }, { fontSize: "{text.sm}", color: "{color.text-muted}", marginTop: "8px" }),
      r({ component: "card", part: "body" }, { fontSize: "{text.sm}", color: "{color.text}" }),
      r({ component: "card", part: "footer" }, { borderColor: "{color.border}", fontSize: "{text.xs}", justifyContent: "center", color: "{color.text-subtle}" }),
      r({ component: "card", variant: "outline" }, { shadow: "none", radius: "28.2px" }),
      r({ component: "card", variant: "sunk" }, { bg: "{color.surface-sunken}", shadow: "none", radius: "28.2px" }),
      r({ component: "card", variant: "ghost" }, { bg: "transparent", shadow: "none" }),
      r({ component: "card", variant: "inverse" }, { ...ON_DEEP, shadow: "none", radius: "28.2px" }),
      r({ component: "card", variant: "interactive" }, { shadow: "none", radius: "28.2px", bg: "{color.surface-sunken}" }),
      r({ component: "card", variant: "interactive", state: "hover" }, { translateY: 0, shadow: "none", bg: "color-mix(in srgb, var(--fin-deep) 12%, var(--fin-neutral))" }),
      r({ component: "card", size: "sm" }, { "--n-card-pad": "20px" }),
      r({ component: "card", size: "lg" }, { "--n-card-pad": "40px", radius: "37.5px" }),

      r({ component: "media" }, { radius: "28.2px", bg: "#1f1c18", "background-image": "linear-gradient(150deg, color-mix(in oklab, var(--fin-accent) 35%, #2a2620), #171512)" }),
      r({ component: "media", part: "image", state: "hover" }, { scale: 1 }),
      r({ component: "media", part: "art", state: "hover" }, { scale: 1 }),
      r({ component: "media", part: "caption" }, { fontFamily: "{font.body}", textTransform: "none", letterSpacing: 0, fontSize: "{text.xs}", radius: "999px", paddingX: "12px", paddingY: "4px" }),
      r({ component: "media", variant: "rounded" }, { radius: "37.5px" }),
      r({ component: "media", variant: "bleed" }, { radius: 0 }),

      r({ component: "feature" }, { gap: "16px", enterEffect: "none" }),
      r({ component: "feature", part: "icon" }, { size: "100px", radius: "50%", bg: "var(--fin-pop)", color: "var(--fin-ink)", iconSize: "42px", iconStroke: 2 }),
      r({ component: "feature", part: "title" }, { ...TITLE, fontSize: "{text.base}", lineHeight: 1.444, letterSpacing: "var(--fin-ls-t, 0.01em)" }),
      r({ component: "feature", part: "text" }, { fontSize: "{text.base}", lineHeight: 1.444, color: "{color.text-muted}" }),
      r({ component: "feature", variant: "plain" }, { flexDirection: "row", alignItems: "center", gap: "18px" }),
      r({ component: "feature", variant: "plain", part: "icon" }, { flexShrink: 0 }),
      r({ component: "feature", variant: "card" }, { bg: "{color.surface-sunken}", borderWidth: 0, radius: "28.2px", padding: "28px" }),
      r({ component: "feature", variant: "card", state: "hover" }, { translateY: 0 }),
      r({ component: "feature", variant: "card", part: "icon" }, { size: "48px", iconSize: "24px", bg: "transparent", shadow: "inset 0 0 0 1px var(--n-color-border)", color: "{color.text}" }),
      r({ component: "feature", variant: "numbered", part: "icon" }, { size: "48px", fontFamily: "{font.display}", fontWeight: 900, fontSize: "22px", bg: "{color.accent}", color: "{color.text-on-accent}", justifyContent: "center" }),

      r({ component: "stat" }, { gap: "6px" }),
      r({ component: "stat", part: "label" }, { fontFamily: "{font.body}", textTransform: "none", letterSpacing: 0, fontSize: "{text.xs}", color: "{color.text}" }),
      r({ component: "stat", part: "value" }, { ...DISPLAY, fontSize: "clamp(38px, 33.5px + 0.95vw, 52px)", lineHeight: 1, letterSpacing: "var(--fin-ls-d, -0.035em)", color: "{color.link}" }),
      r({ component: "stat", part: "delta" }, { fontFamily: "{font.body}", fontSize: "{text.sm}", fontWeight: 600 }),
      r({ component: "stat", variant: "card" }, { ...RESET, bg: "var(--fin-white)", borderWidth: 0, radius: "28.2px", padding: "28px", shadow: "none" }),
      r({ component: "price", part: "amount" }, { ...DISPLAY, letterSpacing: "var(--fin-ls-d, -0.035em)" }),
      r({ component: "price", part: "currency" }, { fontWeight: 600 }),

      /* Tables: white, 37.5 radius, deep head row, 1 px lines, no vertical lines, numbers at the end edge. */
      r({ component: "table", variant: "boxed" }, { ...RESET, bg: "var(--fin-white)", borderWidth: "1px", borderColor: "{color.border}", radius: "37.5px", overflow: "hidden", "--n-cell-y": "20px", "--n-cell-x": "28px" }),
      r({ component: "table", part: "table" }, { fontSize: "17px", letterSpacing: "var(--fin-ls-t, -0.006em)" }),
      r({ component: "table", part: "head" }, { bg: "var(--fin-deep)" }),
      r({ component: "table", part: "th" }, { fontFamily: "{font.body}", textTransform: "none", letterSpacing: 0, fontSize: "{text.sm}", fontWeight: 600, color: "#ffffff", paddingY: "18px", borderBottomWidth: 0 }),
      r({ component: "table", part: "th", state: "current" }, { color: "var(--fin-accent)" }),
      r({ component: "table", part: "td" }, { borderColor: "{color.border}", color: "{color.text}" }),
      r({ component: "table", part: "row", state: "hover" }, { bg: "color-mix(in srgb, var(--fin-neutral) 60%, transparent)" }),
      r({ component: "table", part: "row", state: "selected" }, { bg: "var(--fin-soft)" }),
      r({ component: "table", part: "caption" }, { textAlign: "center", fontSize: "{text.xs}" }),
      r({ component: "table", variant: "plain", part: "head" }, { bg: "transparent" }),
      r({ component: "table", variant: "plain", part: "th" }, { color: "{color.text}", borderBottomWidth: "1px", borderColor: "{color.border}" }),
      r({ component: "table", size: "compact" }, { "--n-cell-y": "12px", "--n-cell-x": "16px" }),

      r({ component: "chart" }, { color: "{color.chart-1}" }),
      r({ component: "chart", part: "grid" }, { stroke: "{color.border}", strokeDasharray: "none" }),
      r({ component: "chart", part: "axis" }, { fontFamily: "{font.body}", fontSize: "13px", fill: "{color.text-muted}" }),
      r({ component: "chart", part: "line" }, { strokeWidth: 2, strokeLinecap: "butt", strokeLinejoin: "miter" }),
      r({ component: "chart", part: "area" }, { fillOpacity: 0 }),
      r({ component: "chart", part: "bar" }, { fillOpacity: 1 }),
      r({ component: "chart", part: "dot" }, { fill: "currentColor", strokeWidth: 0 }),
      r({ component: "chart", part: "legendItem" }, { fontSize: "{text.xs}", color: "{color.text}" }),
      r({ component: "chart", part: "swatch" }, { radius: "50%" }),
      r({ component: "chart", variant: "bold", part: "area" }, { fillOpacity: 0.12 }),

      r({ component: "progress" }, { "--n-progress-h": "12px" }),
      r({ component: "progress", part: "track" }, { radius: "999px", bg: "{color.surface-sunken}" }),
      r({ component: "progress", part: "fill" }, { radius: "999px", bg: "{color.accent}" }),
      r({ component: "alert" }, { radius: "16px", borderWidth: 0, padding: "20px 24px" }),
      r({ component: "alert", variant: "info" }, { bg: "{color.accent-soft}", color: "{color.text}" }),
      r({ component: "alert", variant: "info", part: "icon" }, { color: "{color.text}" }),
      r({ component: "alert", part: "description" }, { color: "{color.text}" }),
      r({ component: "alert", size: "sm" }, { padding: "4px 8px", radius: "10px", gap: "10px", alignItems: "center" }),
      r({ component: "alert", size: "sm", part: "description" }, { fontSize: "{text.xs}", lineHeight: 1.55 }),
      r({ component: "alert", size: "sm", part: "icon" }, { marginTop: 0, iconSize: "18px" }),

      /* Named pieces of the skill (instances): icon circle, cost bar, floating pill, halo rings, standing object. */
      r({ component: "box", instance: "ic" }, { display: "grid", placeItems: "center", flexShrink: 0, size: "48px", radius: "50%", shadow: "inset 0 0 0 1px var(--n-color-border)", iconSize: "22px", iconStroke: 2 }),
      r({ component: "box", instance: "dot" }, { display: "grid", placeItems: "center", flexShrink: 0, size: "64px", radius: "50%", bg: "var(--fin-accent)", color: "var(--fin-deep)", iconSize: "26px", iconStroke: 2 }),
      r({ component: "box", instance: "bar" }, { radius: "999px", minHeight: "72px", padding: "8px 16px 8px 8px", transitionProperty: "width", transitionDuration: "500ms", transitionEasing: "{easing.standard}" }),
      r({ component: "box", instance: "bar", bp: "md" }, { minHeight: "84px", padding: "10px 16px 10px 10px" }),
      r({ component: "box", instance: "pill" }, { ...RESET, bg: "var(--fin-white)", radius: "999px", padding: "7px 24px 7px 7px", shadow: "{shadow.3}", fontSize: "{text.lg}", fontWeight: 600 }),
      r({ component: "box", instance: "pill", bp: "md" }, { fontSize: "22px" }),
      r({ component: "box", instance: "halo" }, { ...ON_DEEP, radius: "28.2px", "background-image": "radial-gradient(circle, color-mix(in srgb, var(--fin-accent) 20%, var(--fin-deep)) 0 27.8%, color-mix(in srgb, var(--fin-accent) 11%, var(--fin-deep)) 28% 41.4%, color-mix(in srgb, var(--fin-accent) 5%, var(--fin-deep)) 41.6% 56%, var(--fin-deep) 56.2%)", iconSize: "88px", iconStroke: 1.6 }),
      r({ component: "box", instance: "capsule" }, { ...ON_INK, bg: "var(--fin-ink)", radius: "36px", padding: "24px 36px", iconSize: "44px", iconStroke: 2 }),
      r({ component: "box", instance: "col" }, { radius: "999px", overflow: "hidden" }),
      r({ component: "box", instance: "col-fill" }, { bg: "var(--fin-inkpanel)", color: "var(--fin-pop)", radius: "999px" }),
      r({ component: "badge", instance: "who" }, { minHeight: "48px", paddingX: "16px", fontSize: "{text.sm}" }),
      r({ component: "badge", instance: "cost" }, { bg: "transparent", paddingX: 0, minHeight: 0, paddingY: 0 }),
      r({ component: "emptyState" }, { borderWidth: 0 }),
      r({ component: "emptyState", part: "title" }, { ...TITLE, fontSize: "{text.xl}" }),
      r({ component: "emptyState", part: "icon" }, { size: "64px", bg: "var(--fin-pop)", color: "var(--fin-ink)", iconStroke: 2 }),
      r({ component: "media", instance: "obj" }, { bg: "transparent", "background-image": "none", radius: 0, overflow: "visible" }),
      r({ component: "quote", instance: "voice" }, { minHeight: "400px", justifyContent: "space-between" }),

      /* The amount field of the money tools: big display figures at the end edge, no box. */
      r({ component: "input", variant: "underline", part: "control" }, { height: "auto", borderWidth: 0, bg: "transparent", paddingX: 0, shadow: "none", radius: "8px" }),
      r({ component: "input", variant: "underline", part: "control", state: "focus" }, { shadow: "none", borderWidth: 0 }),
      r({ component: "input", variant: "underline", part: "input" }, { ...DISPLAY, fontSize: "clamp(38px, 33.5px + 0.95vw, 52px)", lineHeight: 1.2, letterSpacing: "var(--fin-ls-d, -0.035em)", color: "{color.link}", textAlign: "end" }),
      r({ component: "dataList" }, { borderColor: "{color.border}" }),

      /* ---------- forms: outlined 72 / 56 px boxes, 10 px radius, 2 px deep focus ---------- */
      r({ component: "input", part: "label" }, { fontSize: "{text.xs}", fontWeight: 400, color: "{color.text}", letterSpacing: "var(--fin-ls-t, -0.006em)" }),
      r({ component: "input", part: "control" }, { height: "56px", paddingX: "16px", radius: "10px", borderColor: "{color.border-strong}", bg: "var(--fin-white)", fontSize: "{text.base}" }),
      r({ component: "input", part: "control", state: "hover" }, { borderColor: "{color.text-subtle}" }),
      r({ component: "input", part: "control", state: "focus" }, { borderColor: "{color.link}", shadow: "inset 0 0 0 1px var(--n-color-link)" }),
      r({ component: "input", part: "control", state: "error" }, { borderColor: "{color.danger}", shadow: "inset 0 0 0 1px var(--n-color-danger)" }),
      r({ component: "input", size: "lg", part: "control" }, { height: "72px", fontSize: "22px" }),
      r({ component: "input", size: "sm", part: "control" }, { height: "40px", fontSize: "{text.sm}" }),
      r({ component: "input", variant: "filled", part: "control" }, { bg: "{color.surface-sunken}", borderColor: "transparent", radius: "999px" }),
      r({ component: "input", part: "hint" }, { fontSize: "{text.xs}" }),
      r({ component: "input", part: "error" }, { fontSize: "{text.xs}" }),
      r({ component: "textarea", part: "control" }, { radius: "10px", borderColor: "{color.border-strong}", fontSize: "{text.base}", padding: "16px" }),
      r({ component: "select", part: "label" }, { fontSize: "{text.xs}", fontWeight: 400, color: "{color.text}" }),
      r({ component: "select", part: "trigger" }, { height: "56px", radius: "10px", borderColor: "{color.border-strong}", bg: "var(--fin-white)", fontSize: "{text.base}", fontWeight: 600, paddingX: "16px" }),
      r({ component: "select", part: "trigger", state: "focus" }, { borderColor: "{color.link}", shadow: "inset 0 0 0 1px var(--n-color-link)" }),
      r({ component: "select", variant: "filled", part: "trigger" }, { bg: "{color.surface-sunken}", borderColor: "transparent", radius: "999px", height: "40px", paddingX: "12px", gap: "8px", fontSize: "{text.sm}" }),
      r({ component: "select", variant: "filled", size: "sm", part: "trigger" }, { height: "40px" }),
      r({ component: "select", part: "icon" }, { color: "{color.text}" }),
      r({ component: "select", part: "content" }, { radius: "16px", borderWidth: 0, shadow: "{shadow.4}" }),
      r({ component: "select", part: "item" }, { radius: "10px", height: "40px", fontSize: "{text.sm}" }),
      r({ component: "combobox", part: "control" }, { radius: "999px", height: "48px", borderColor: "{color.border-strong}" }),
      r({ component: "checkbox", part: "box" }, { radius: "6px" }),
      r({ component: "switch", part: "track" }, { bg: "{color.surface-sunken}" }),
      r({ component: "slider", part: "track" }, { height: "8px", bg: "{color.surface-sunken}" }),
      r({ component: "slider", part: "fill" }, { bg: "{color.link}" }),
      r({ component: "slider", part: "thumb" }, { size: "28px", bg: "{color.accent}", borderWidth: "3px", borderColor: "var(--fin-white)", shadow: "{shadow.1}" }),
      r({ component: "slider", part: "value" }, { fontFamily: "{font.body}", fontSize: "{text.sm}", fontWeight: 600, color: "{color.text}" }),

      /* Range pills (1D 1W 1M): outlined pills, the chosen one filled deep. */
      r({ component: "segmented" }, { bg: "transparent", borderWidth: 0, gap: "8px", padding: 0, height: "32px", fontSize: "{text.xs}" }),
      r({ component: "segmented", part: "item" }, { radius: "999px", paddingX: "16px", fontWeight: 600, color: "{color.link}", shadow: "inset 0 0 0 1px color-mix(in srgb, var(--n-color-link) 55%, transparent)", flex: "0 0 auto" }),
      r({ component: "segmented", part: "item", state: "selected" }, { color: "var(--fin-on-ink, var(--fin-pale))", shadow: "none" }),
      r({ component: "segmented", part: "thumb" }, { top: 0, bottom: 0, radius: "999px", bg: "{color.surface-inverse}", borderWidth: 0, shadow: "none", transitionDuration: "150ms" }),
      r({ component: "segmented", variant: "pill" }, { bg: "{color.surface-sunken}", padding: "4px", height: "48px", radius: "999px", gap: "4px" }),
      r({ component: "segmented", variant: "pill", part: "item" }, { shadow: "none", fontSize: "{text.sm}" }),
      r({ component: "segmented", variant: "pill", part: "thumb" }, { top: "4px", bottom: "4px", bg: "{color.accent}" }),
      r({ component: "segmented", variant: "pill", part: "item", state: "selected" }, { color: "{color.text-on-accent}" }),

      /* ---------- navigation ---------- */
      r({ component: "navbar" }, { position: "relative", bg: "transparent", borderBottomWidth: 0 }),
      r({ component: "navbar", part: "inner" }, { height: "66px", gap: "20px" }),
      r({ component: "navbar", part: "inner", bp: "lg" }, { height: "76px", gap: "40px" }),
      r({ component: "navbar", part: "brand" }, { fontFamily: "{font.display}", fontWeight: 900, fontStretch: "{type.heading-stretch}", fontSize: "30px", letterSpacing: "var(--fin-ls-d, -0.035em)", color: "{color.link}", lineHeight: 1 }),
      r({ component: "navbar", part: "nav" }, { marginLeft: 0, gap: "6px" }),
      r({ component: "navbar", part: "nav", bp: "md" }, { display: "none" }),
      r({ component: "navbar", part: "nav", bp: "lg" }, { display: "flex" }),
      r({ component: "navbar", part: "toggle", bp: "md" }, { display: "inline-flex" }),
      r({ component: "navbar", part: "toggle", bp: "lg" }, { display: "none" }),
      r({ component: "navbar", part: "link" }, { ...pill, height: "31px", paddingX: "8px", fontSize: "{text.sm}", fontWeight: 600, letterSpacing: "var(--fin-ls-t, -0.011em)", color: "{color.link}" }),
      r({ component: "navbar", part: "link", state: "hover" }, { bg: "color-mix(in srgb, var(--n-color-link) 10%, transparent)", color: "{color.link}" }),
      r({ component: "navbar", part: "link", state: "current" }, { bg: "color-mix(in srgb, var(--n-color-link) 10%, transparent)", fontWeight: 600 }),
      r({ component: "navbar", part: "actions" }, { marginLeft: 0, "margin-inline-start": "auto", gap: "8px" }),
      r({ component: "navbar", part: "actions", bp: "md" }, { marginLeft: 0, "margin-inline-start": "auto" }),
      r({ component: "navbar", part: "mobile" }, { borderColor: "{color.border}" }),
      r({ component: "navbar", variant: "inverse" }, { ...ON_DEEP }),

      r({ component: "tabs", part: "list" }, { borderBottomWidth: 0, gap: "8px" }),
      r({ component: "tabs", part: "trigger" }, { ...pill, height: "32px", paddingX: "16px", marginBottom: 0, fontSize: "{text.xs}", fontWeight: 600, color: "{color.link}", shadow: "inset 0 0 0 1px color-mix(in srgb, var(--n-color-link) 55%, transparent)" }),
      r({ component: "tabs", part: "trigger", state: "selected" }, { bg: "{color.accent}", color: "{color.text-on-accent}", shadow: "none" }),
      r({ component: "tabs", part: "indicator" }, { display: "none" }),
      r({ component: "tabs", part: "panel" }, { paddingTop: "28px" }),
      r({ component: "tabs", variant: "pill", part: "list" }, { bg: "transparent", padding: 0 }),
      r({ component: "tabs", variant: "pill", part: "trigger" }, { height: "44px", fontSize: "{text.base}", bg: "{color.surface-sunken}", shadow: "none", color: "{color.link}" }),
      r({ component: "tabs", variant: "pill", part: "trigger", state: "selected" }, { bg: "{color.surface-inverse}", color: "var(--fin-on-ink, var(--fin-pale))" }),

      /* Questions: 86 px hairline rows, the plus turns 45 degrees. */
      r({ component: "accordion" }, { borderColor: "{color.border}" }),
      r({ component: "accordion", part: "item" }, { borderColor: "{color.border}" }),
      r({ component: "accordion", part: "trigger" }, { minHeight: "86px", paddingY: "18px", fontSize: "{text.lg}", fontWeight: 600, color: "{color.text}" }),
      r({ component: "accordion", part: "trigger", state: "hover" }, { color: "{color.text}" }),
      r({ component: "accordion", part: "icon" }, { size: "48px", radius: "50%", bg: "{color.surface-sunken}", color: "{color.link}", padding: "13px" }),
      r({ component: "accordion", part: "content" }, { fontSize: "{text.base}", color: "{color.text-muted}", lineHeight: 1.444 }),
      r({ component: "accordion", part: "inner" }, { paddingBottom: "28px" }),

      r({ component: "breadcrumb", part: "link" }, { color: "{color.link}", fontWeight: 600 }),
      r({ component: "pagination", part: "page" }, { radius: "999px" }),
      r({ component: "pagination", part: "page", state: "current" }, { bg: "{color.accent}", color: "{color.text-on-accent}", borderColor: "transparent" }),
      r({ component: "stepper", part: "dot" }, { bg: "{color.accent}", color: "{color.text-on-accent}", fontWeight: 600 }),
      r({ component: "carousel", part: "viewport" }, { radius: "28.2px" }),
      r({ component: "carousel", part: "dot", state: "selected" }, { bg: "{color.link}" }),
      r({ component: "marquee" }, { maskImage: "none" }),

      /* Footer on the neutral floor: three columns, 18 px links 44.7 px apart, no underline. */
      r({ component: "footer" }, { bg: "{color.surface-sunken}", borderTopWidth: 0, paddingTop: "64px", paddingBottom: "56px", color: "{color.link}" }),
      r({ component: "footer", bp: "md" }, { paddingTop: "100px", paddingBottom: "80px" }),
      r({ component: "footer", part: "inner" }, { gap: "56px" }),
      r({ component: "footer", part: "inner", bp: "md" }, { gridTemplateColumns: "minmax(0, 1fr)" }),
      r({ component: "footer", part: "brand" }, { order: 2, maxWidth: "none", fontSize: "{text.sm}", color: "{color.text}", gap: "14px" }),
      r({ component: "footer", part: "columns" }, { gridTemplateColumns: "repeat(auto-fit, minmax(min(12rem, 100%), 1fr))", gap: "40px 36px" }),
      r({ component: "footer", part: "column" }, { gap: "19px" }),
      r({ component: "footer", part: "title" }, { fontFamily: "{font.body}", textTransform: "none", letterSpacing: 0, fontSize: "{text.base}", fontWeight: 600, color: "{color.text}", marginBottom: "7px" }),
      r({ component: "footer", part: "link" }, { fontSize: "{text.base}", color: "{color.link}", lineHeight: 1.444 }),
      r({ component: "footer", part: "link", state: "hover" }, { textDecorationLine: "underline" }),
      r({ component: "footer", part: "bottom" }, { order: 3, borderColor: "{color.border}", fontSize: "{text.sm}", color: "{color.text}", paddingTop: "32px" }),
      r({ component: "footer", variant: "inverse" }, { ...ON_DEEP }),

      /* Hero: centred, headline 56 px under the header, no entrance animation (the reference has none). */
      r({ component: "hero" }, { paddingTop: "40px", paddingBottom: "56px" }),
      r({ component: "hero", bp: "lg" }, { paddingTop: "56px" }),
      r({ component: "hero", part: "copy" }, { gap: "26px", enterEffect: "none" }),
      r({ component: "hero", part: "media" }, { enterEffect: "none" }),
      r({ component: "hero", part: "title" }, { ...DISPLAY, fontSize: "{text.5xl}", lineHeight: "var(--fin-lh-d1b, 0.875)" }),
      r({ component: "hero", variant: "centered", part: "title" }, { fontSize: "{text.display}", lineHeight: "var(--fin-lh-d1, 0.873)" }),
      r({ component: "hero", variant: "centered", part: "copy" }, { maxWidth: "1252px" }),
      r({ component: "hero", part: "lead" }, { fontSize: "{text.lg}", fontWeight: 600, lineHeight: "var(--fin-lh-text, 1.4)", letterSpacing: "var(--fin-ls-t, -0.005em)", color: "{color.text-muted}", maxWidth: "620px" }),
      r({ component: "hero", part: "actions" }, { gap: "14px" }),
      r({ component: "pageHeader", part: "title" }, { ...DISPLAY, fontSize: "{text.4xl}", lineHeight: "var(--fin-lh-d2, 0.938)" }),

      r({ component: "dialog", part: "content" }, { radius: "28.2px", borderWidth: 0 }),
      r({ component: "drawer", part: "content" }, { borderWidth: 0 }),
      r({ component: "popover", part: "content" }, { radius: "16px", borderWidth: 0, shadow: "{shadow.4}" }),
      r({ component: "tooltip", part: "content" }, { radius: "10px", bg: "var(--fin-deep)", color: "#ffffff" }),
      r({ component: "toast" }, { radius: "16px", borderWidth: 0, shadow: "{shadow.4}" }),
    ],
    guide: {
      feel: "Loud in the headlines and calm everywhere else. Very heavy, tight, uppercase display headlines on two balanced lines, over small plain sans text in sentence case. One light saturated accent laid as whole floors and soft oversized panels (28 to 37.5 px corners, about 19 px from the screen edge), with a near-black relative of the same hue as the ink on it; white tool cards with one soft shadow; flat 48 px pills for everything you can press.",
      product: "",
      packs: [],
      rules: [
        { id: "one-accent", kind: "do", text: "One light accent only. Use it as whole floors and sheets and on main buttons; text on it is the deep ink of the same hue, never black or grey." },
        { id: "ground-pairs", kind: "do", text: "Neighbouring sections differ in ground (white, accent, neutral, deep). On a coloured ground headings, text, links and icons all use that ground's own pair." },
        { id: "head-lines", kind: "do", text: "Hero headline on two lines holding 36 to 46 characters; section heads 24 to 40 characters on one line at desktop. No full stop at the end." },
        { id: "tool-early", kind: "do", text: "Show a working money tool or a real product view within the first two screens, inside a white tool card." },
        { id: "show-total", kind: "do", text: "Show the total: the fee as an amount, the yearly rate, the total repayment. Mark every invented rate, fee or review as a sample, once per section." },
        { id: "second-action", kind: "do", text: "One main action per section; the second action is an underlined link or a soft pill, not a second loud button." },
        { id: "no-effects", kind: "dont", text: "No gradient text, glass, glow, thin outlines around cards, or shadows on coloured panels. Shadows only on white tool cards." },
        { id: "no-labels", kind: "dont", text: "No small uppercase labels above headings, no third font, no display capitals longer than 46 characters or in paragraphs." },
        { id: "persian", kind: "do", text: "Persian: Vazirmatn 900 for heads with line height 1.22 to 1.27, no letter-spacing, Persian digits, toman and Jalali dates." },
      ],
      lessons: "",
      language: "English and Persian (RTL)",
    },
  },
);
