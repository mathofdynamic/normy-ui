"use client";

import { useEffect, useState } from "react";
import { Avatar, Badge, Button, Chart, Price, Stat, Switch } from "@/components/normy";
import { Icon } from "@/components/normy/icon";
import { tokenOf } from "@/components/studio/system-thumb";
import { applySystem, currentSystem, onApply } from "@/engine/runtime/apply";
import { STARTERS } from "@/engine/systems";
import type { DesignSystem } from "@/engine/types";

/** "var(--font-space-grotesk), sans-serif" → "Space Grotesk". */
export function fontName(v: string): string {
  const m = v.match(/--font-([a-z-]+)/);
  if (m?.[1] === "jetbrains") return "JetBrains Mono";
  if (m) return m[1].split("-").map((w) => (w === "plex" ? "IBM Plex" : w[0].toUpperCase() + w.slice(1))).join(" ");
  return (v.split(",")[0] ?? "").replace(/["']/g, "").trim() || "System";
}

export function readout(s: DesignSystem, dark = false) {
  return {
    accent: ((v) => (v.startsWith("#") ? v.toUpperCase() : v))(tokenOf(s, "color.accent", dark)),
    radius: tokenOf(s, "radius.base") || "0px",
    font: fontName(tokenOf(s, "font.display") || tokenOf(s, "font.body")),
  };
}

const REVENUE = [{ name: "Revenue", data: [32, 38, 35, 44, 41, 52, 49, 58, 63, 61, 70, 76], color: 1 }];

/** One product screen, built only from Normy components, wearing the look `id`. */
function Screen({ id }: { id: string }) {
  return (
    <div className="lp-look lp-screen" data-look={id} aria-hidden>
      <div className="lp-screen-bar">
        <span className="lp-screen-brand">
          <i />
          Northwind
        </span>
        <span className="lp-screen-tabs">
          <b data-on>Overview</b>
          <b>Orders</b>
          <b>Customers</b>
        </span>
        <Avatar name="Sara Kim" size="sm" />
      </div>
      <div className="lp-screen-body">
        <div className="lp-screen-main">
          <div className="lp-screen-head">
            <div>
              <p className="lp-screen-kicker">Tuesday, 14 May</p>
              <p className="lp-screen-title">Good morning, Sara</p>
            </div>
            <Button size="sm" icon="plus" tabIndex={-1}>
              New order
            </Button>
          </div>
          <div className="lp-screen-stats">
            <Stat label="Revenue" value="$48.2k" delta="+12%" trend="up" />
            <Stat label="Orders" value="1,284" delta="+4%" trend="up" />
          </div>
          <div className="lp-screen-chart">
            <Chart kind="area" series={REVENUE} labels={["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"]} height={150} legend={false} label="Revenue by month" />
          </div>
        </div>
        <div className="lp-screen-side">
          <div className="lp-screen-card">
            <Badge variant="accent">Pro</Badge>
            <p className="lp-screen-card-title">Grow with Pro</p>
            <Price amount="24" period="mo" />
            <Button size="sm" tabIndex={-1}>
              Upgrade
            </Button>
            <Button size="sm" variant="outline" tabIndex={-1}>
              Compare plans
            </Button>
          </div>
          <div className="lp-screen-card lp-screen-toggles">
            <Switch label="Weekly report" defaultChecked />
            <Switch label="Low-stock alerts" />
          </div>
        </div>
      </div>
    </div>
  );
}

const STEP_MS = 4200;

/**
 * The hero performs the product: the same screen re-skins itself through every
 * starter look. Hover pauses, a chip picks one, "Use on this site" applies it.
 */
export function HeroStage() {
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [pinned, setPinned] = useState(false);
  const [applied, setApplied] = useState("normy");
  const [visible, setVisible] = useState(true);
  const [dark, setDark] = useState(false);

  /* The readout shows the token for the mode you are looking at. */
  useEffect(() => {
    const html = document.documentElement;
    const read = () => setDark(html.classList.contains("dark"));
    read();
    const mo = new MutationObserver(read);
    mo.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPinned(true);
    setApplied(currentSystem()?.meta.id ?? "normy");
    return onApply((_r, s) => setApplied(s.meta.id));
  }, []);

  /* Stop the loop while the stage is off screen or the tab is hidden. */
  useEffect(() => {
    const el = document.getElementById("lp-stage");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (n: number) => {
    if (n === i) return;
    setPrev(i);
    setI(n);
  };
  const next = () => go((i + 1) % STARTERS.length);

  const sys = STARTERS[i];
  const r = readout(sys, dark);
  const running = !pinned && visible;

  return (
    <div className="lp-stage" id="lp-stage">
      <div className="lp-stage-frame">
        <div className="lp-stage-chrome" aria-hidden>
          <span />
          <span />
          <span />
          <em>{sys.meta.name} look</em>
        </div>
        <div className="lp-stage-view">
          {prev !== null ? <Screen key={`p${prev}`} id={STARTERS[prev].meta.id} /> : null}
          <div key={`c${i}`} className={prev !== null ? "lp-wipe" : undefined} onAnimationEnd={(e) => e.target === e.currentTarget && setPrev(null)}>
            <Screen id={sys.meta.id} />
          </div>
        </div>
      </div>

      <div className="lp-rail">
        <div className="lp-rail-chips" role="tablist" aria-label="Starter looks">
          {STARTERS.map((s, n) => (
            <button
              key={s.meta.id}
              role="tab"
              aria-selected={n === i}
              className="lp-chip"
              onClick={() => {
                setPinned(true);
                go(n);
              }}
            >
              <span className="lp-chip-dot" style={{ background: tokenOf(s, "color.accent", dark) }} />
              {s.meta.name}
              {n === i && running ? <span key={i} className="lp-chip-bar" style={{ animationDuration: `${STEP_MS}ms` }} onAnimationEnd={next} /> : null}
            </button>
          ))}
        </div>
        <div className="lp-rail-meta">
          <span className="lp-readout" aria-live="polite">
            <span>
              <i style={{ background: r.accent }} /> {r.accent}
            </span>
            <span>radius {r.radius}</span>
            <span>{r.font}</span>
          </span>
          <span className="lp-rail-actions">
            {pinned ? (
              <Button size="sm" variant="ghost" icon="play" onClick={() => setPinned(false)}>
                Play
              </Button>
            ) : null}
            <Button size="sm" variant={applied === sys.meta.id ? "soft" : "outline"} icon={applied === sys.meta.id ? "check" : "wand"} onClick={() => applySystem(sys, { persist: true })}>
              {applied === sys.meta.id ? "On this site" : "Use on this site"}
            </Button>
          </span>
        </div>
      </div>
      <p className="lp-stage-note">
        <Icon name="layers" /> One screen, the same components, nine looks. Each look is just data.
      </p>
    </div>
  );
}
