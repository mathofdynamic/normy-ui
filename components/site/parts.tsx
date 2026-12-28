"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Badge, Button, SegmentedControl, Slider, Switch } from "@/components/normy";
import { Icon } from "@/components/normy/icon";
import { SystemThumb } from "@/components/studio/system-thumb";
import { STARTERS } from "@/engine/systems";

/** Adds `data-in` once the element is on screen; CSS does the entrance (and its stagger). */
export function Reveal({ children, className = "", as: Tag = "div", style }: { children: ReactNode; className?: string; as?: "div" | "section" | "li"; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.setAttribute("data-in", "");
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref as never} className={`lp-reveal ${className}`} style={style}>
      {children}
    </Tag>
  );
}

/* ---------------- how it works: three looping cells ---------------- */

function LooksStrip() {
  const row = [...STARTERS, ...STARTERS];
  return (
    <div className="lp-strip" aria-hidden>
      <div className="lp-strip-track">
        {row.map((s, n) => (
          <span key={n} className="lp-strip-item">
            <SystemThumb system={s} />
            <em>{s.meta.name}</em>
          </span>
        ))}
      </div>
    </div>
  );
}

function ClickDemo() {
  return (
    <div className="lp-click" aria-hidden>
      <div className="lp-click-page">
        <span className="lp-click-line" style={{ width: "62%" }} />
        <span className="lp-click-line lp-click-line-sub" style={{ width: "44%" }} />
        <span className="lp-click-btn">Get started</span>
      </div>
      <div className="lp-click-pop">
        <span className="lp-click-pop-title">Button · Corners</span>
        <span className="lp-click-track">
          <i />
        </span>
        <span className="lp-click-scope">
          <b>Every button</b>
          <b>Just this one</b>
        </span>
      </div>
      <span className="lp-cursor">
        <svg viewBox="0 0 16 16" width="18" height="18">
          <path d="M2 1.5 13.5 8 8.2 9.3 5.6 14.2Z" fill="currentColor" stroke="var(--n-color-bg)" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      </span>
    </div>
  );
}

const FILES: Array<[string, string]> = [
  ["file", "SKILL.md"],
  ["folder", "components/normy/"],
  ["palette", "styles/tokens.css"],
  ["shield", "scripts/check.mjs"],
];

function KitDemo() {
  return (
    <div className="lp-files" aria-hidden>
      {FILES.map(([icon, name], n) => (
        <span key={name} className="lp-file" style={{ ["--i" as string]: n }}>
          <Icon name={icon as "file"} /> {name}
          <Icon name="check" className="lp-file-ok" />
        </span>
      ))}
      <span className="lp-zip">
        <Icon name="download" /> normy-kit.zip
      </span>
    </div>
  );
}

const STEPS = [
  { n: "01", title: "Start from a look", text: "Pick one of nine starters, or answer five questions. You begin with a finished product, not a blank page.", demo: <LooksStrip /> },
  { n: "02", title: "Click anything to change it", text: "Select an element on a real page and say how far the change goes: every button, one style, or just that one.", demo: <ClickDemo /> },
  { n: "03", title: "Hand the kit to your agents", text: "Export components, a design skill and checks. Claude Code, Codex or Cursor follow it on every page.", demo: <KitDemo /> },
] as const;

export function Steps() {
  return (
    <div className="lp-steps">
      {STEPS.map((s, n) => (
        <Reveal key={s.n} className="lp-step" style={{ ["--i" as string]: n }}>
          <div className="lp-step-demo">{s.demo}</div>
          <div className="lp-step-copy">
            <span className="lp-step-n">{s.n}</span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/* ---------------- depth: essentials you can drag, advanced behind them ---------------- */

const ADVANCED = [
  "Hover lift",
  "Press scale",
  "Focus ring width",
  "Icon gap",
  "Label tracking",
  "Shadow on hover",
  "Disabled opacity",
  "Loading spinner",
  "Ripple colour",
  "Min touch target",
  "Text transform",
  "Border style",
  "Glow on focus",
  "Transition curve",
];

export function DepthPanel({ total }: { total: number }) {
  const [variant, setVariant] = useState<"solid" | "soft" | "outline">("solid");
  const [size, setSize] = useState<"sm" | "md" | "lg">("md");
  const [radius, setRadius] = useState(10);
  const [icon, setIcon] = useState(true);
  const list = [...ADVANCED, ...ADVANCED];
  return (
    <div className="lp-depth">
      <div className="lp-depth-preview" style={{ ["--n-radius-control" as string]: `${radius}px` }}>
        <span className="lp-depth-label">Live preview</span>
        <Button variant={variant} size={size} iconEnd={icon ? "arrow-right" : undefined} tabIndex={-1}>
          Start free trial
        </Button>
      </div>
      <div className="lp-depth-panel">
        <div className="lp-depth-head">
          <span>
            <Icon name="cursor" /> Button
          </span>
          <Badge variant="neutral">Essentials</Badge>
        </div>
        <div className="lp-depth-row">
          <span>Style</span>
          <SegmentedControl<typeof variant>
            size="sm"
            label="Style"
            value={variant}
            onValueChange={setVariant}
            options={[
              { value: "solid", label: "Solid" },
              { value: "soft", label: "Soft" },
              { value: "outline", label: "Outline" },
            ]}
          />
        </div>
        <div className="lp-depth-row">
          <span>Size</span>
          <SegmentedControl<typeof size>
            size="sm"
            label="Size"
            value={size}
            onValueChange={setSize}
            options={[
              { value: "sm", label: "S" },
              { value: "md", label: "M" },
              { value: "lg", label: "L" },
            ]}
          />
        </div>
        <div className="lp-depth-row lp-depth-slider">
          <Slider label="Corners" value={radius} min={0} max={24} onValueChange={setRadius} format={(v) => `${v}px`} />
        </div>
        <div className="lp-depth-row">
          <Switch label="Arrow icon" checked={icon} onCheckedChange={setIcon} />
        </div>
        <div className="lp-depth-adv">
          <span className="lp-depth-adv-head">
            Advanced <Badge variant="accent">{total} properties</Badge>
          </span>
          <div className="lp-depth-adv-list" aria-hidden>
            <div className="lp-depth-adv-track">
              {list.map((p, n) => (
                <span key={n}>
                  {p}
                  <i />
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
