"use client";

import NextLink from "next/link";
import { useEffect, useState } from "react";
import { Button, Footer, Navbar, Toaster, useToast } from "@/components/normy";
import { Icon } from "@/components/normy/icon";
import { PREVIEW_PAGES } from "@/components/preview/pages";
import { LibraryCover } from "@/components/studio/system-thumb";
import { COMPONENTS } from "@/engine/components";
import { registryStats } from "@/engine/registry";
import { applyMode, applySystem, currentSystem, onApply, resolveMode, storedMode } from "@/engine/runtime/apply";
import { READY_STYLES, STARTERS } from "@/engine/systems";
import { AgentsScene } from "./agents-scene";
import { HeroStage } from "./hero-stage";
import { DepthPanel, Reveal, Steps } from "./parts";
import "./landing.css";

function Logo() {
  return (
    <span className="lp-logo">
      <svg viewBox="0 0 20 20" width="22" height="22" aria-hidden fill="none">
        <rect x="1" y="1" width="18" height="18" rx="5" fill="currentColor" />
        <circle cx="10" cy="10" r="3.4" fill="var(--n-color-accent)" />
      </svg>
      normy
    </span>
  );
}

function ModeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  return (
    <button
      className="lp-mode"
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => {
        const next = resolveMode(storedMode()) === "dark" ? "light" : "dark";
        applyMode(next);
        setDark(next === "dark");
      }}
    >
      <Icon name="sun" className="lp-mode-sun" />
      <Icon name="moon" className="lp-mode-moon" />
    </button>
  );
}

/** Section heading: eyebrow, title, optional lead. One pattern for the whole page. */
function Head({ eyebrow, title, lead, center }: { eyebrow: string; title: string; lead?: string; center?: boolean }) {
  return (
    <Reveal className={`lp-head${center ? " lp-head-center" : ""}`}>
      <span className="lp-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {lead ? <p>{lead}</p> : null}
    </Reveal>
  );
}

function Gallery() {
  const toast = useToast();
  const [active, setActive] = useState("normy");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActive(currentSystem()?.meta.id ?? "normy");
    return onApply((_r, s) => setActive(s.meta.id));
  }, []);
  return (
    <div className="lp-gallery">
      {STARTERS.map((s, n) => {
        const on = active === s.meta.id;
        return (
          <Reveal key={s.meta.id} className="lp-look-card" style={{ ["--i" as string]: n % 3 }}>
            <article data-on={on || undefined} data-n-id={`system-${s.meta.id}`}>
              <div className="lp-look-cover">
                <LibraryCover system={s} />
              </div>
              <div className="lp-look-body">
                <div>
                  <h3>
                    {s.meta.name}
                    {on ? <span className="lp-on">In use</span> : null}
                  </h3>
                  <p>{s.meta.description}</p>
                </div>
                <div className="lp-look-actions">
                  <Button
                    size="sm"
                    variant={on ? "soft" : "outline"}
                    onClick={() => {
                      applySystem(s, { persist: true });
                      toast({ title: `${s.meta.name} applied`, description: "This site and every preview page now use it.", variant: "success" });
                    }}
                  >
                    {on ? "Applied" : "Try it here"}
                  </Button>
                  <Button size="sm" variant="ghost" href="/studio/new" iconEnd="arrow-right">
                    Make it yours
                  </Button>
                </div>
              </div>
            </article>
          </Reveal>
        );
      })}
    </div>
  );
}

const PAGES = [...PREVIEW_PAGES.filter((p) => p.group !== "Labs"), ...PREVIEW_PAGES.filter((p) => p.path === "/preview/analyzer")];

export function Hub() {
  const st = registryStats();
  return (
    <Toaster>
      <div className="lp">
        <Navbar
          nid="hub-nav"
          variant="blurred"
          brand={<Logo />}
          links={[
            { label: "How it works", href: "#how" },
            { label: "Looks", href: "#systems" },
            { label: "Pages", href: "#previews" },
            { label: "Components", href: "/preview/components" },
          ]}
          actions={
            <span className="lp-nav-actions">
              <ModeToggle />
              <Button size="sm" href="/studio" nid="hub-studio">
                Open Studio
              </Button>
            </span>
          }
        />

        {/* ---------- hero ---------- */}
        <section className="lp-hero" data-n-id="hub-hero">
          <div className="lp-hero-bg" aria-hidden>
            <span className="lp-hero-light" />
            <span className="lp-hero-dots" />
          </div>
          <div className="lp-frame">
            <div className="lp-hero-copy">
              <span className="lp-pill lp-in" style={{ ["--d" as string]: "0ms" }}>
                <span className="lp-pill-dot" /> Design systems for AI-built products
              </span>
              <h1 className="lp-in" style={{ ["--d" as string]: "90ms" }}>
                Design it once.
                <br />
                <span>Every agent builds it your way.</span>
              </h1>
              <p className="lp-lead lp-in" style={{ ["--d" as string]: "180ms" }}>
                Shape your look on real pages, write down your taste, and hand both to your AI agents as one kit. Every page they build comes out like you designed it.
              </p>
              <div className="lp-cta lp-in" style={{ ["--d" as string]: "270ms" }}>
                <Button size="lg" href="/studio/new" iconEnd="arrow-right" nid="hub-cta">
                  Start a library
                </Button>
                <Button size="lg" variant="outline" href="#how">
                  See how it works
                </Button>
              </div>
            </div>
            <div className="lp-in lp-in-stage" style={{ ["--d" as string]: "360ms" }}>
              <HeroStage />
            </div>
          </div>
        </section>

        {/* ---------- facts strip ---------- */}
        <div className="lp-facts">
          <div className="lp-frame lp-facts-row">
            {[
              [String(COMPONENTS.length), "components"],
              [String(READY_STYLES.length), "ready-made styles"],
              [String(st.total), "properties to tune"],
              ["2", "modes, light and dark"],
            ].map(([v, l], n) => (
              <Reveal key={l} className="lp-fact" style={{ ["--i" as string]: n }}>
                <b>{v}</b>
                <span>{l}</span>
              </Reveal>
            ))}
          </div>
        </div>

        {/* ---------- agents ---------- */}
        <section className="lp-section" id="kit">
          <div className="lp-frame">
            <Head eyebrow="The problem it solves" title="Your agents stop guessing." lead="Ask three AI agents for the same card and you get three different products. Give them the kit and they build the same one, in your style, checked." center />
            <Reveal>
              <AgentsScene />
            </Reveal>
          </div>
        </section>

        {/* ---------- how ---------- */}
        <section className="lp-section lp-section-muted" id="how">
          <div className="lp-frame">
            <Head eyebrow="How it works" title="From a starting look to a kit, in three steps." />
            <Steps />
          </div>
        </section>

        {/* ---------- depth ---------- */}
        <section className="lp-section" id="depth">
          <div className="lp-frame lp-split">
            <Reveal className="lp-split-copy">
              <span className="lp-eyebrow">Simple first, deep when you need it</span>
              <h2>Four choices up front. Every pixel behind them.</h2>
              <p>Each component opens with its essentials. Try them here: the preview is a real Normy button. When you want the last detail, Advanced has the rest.</p>
              <ul className="lp-points">
                <li>
                  <Icon name="sun" /> Every colour is set for light and dark
                </li>
                <li>
                  <Icon name="zap" /> Entrances, hovers and page changes, from none to bouncy
                </li>
                <li>
                  <Icon name="clock" /> Full history, saved versions, undo anything
                </li>
                <li>
                  <Icon name="eye" /> Contrast checked live in both modes
                </li>
              </ul>
            </Reveal>
            <Reveal className="lp-split-demo">
              <DepthPanel total={st.total} />
            </Reveal>
          </div>
        </section>

        {/* ---------- looks ---------- */}
        <section className="lp-section lp-section-muted" id="systems">
          <div className="lp-frame">
            <Head eyebrow="Starter looks" title="Same components. Nine different products." lead="Try one on this page: the whole site switches. Or open it in the Studio and make it yours." />
            <Gallery />
          </div>
        </section>

        {/* ---------- pages ---------- */}
        <section className="lp-section" id="previews">
          <div className="lp-frame">
            <Head eyebrow="Real pages to test on" title={`Check your look on ${PAGES.length} real screens.`} lead="Marketing pages and app screens, all built from the same components. Whatever look you apply shows up on every one." />
            <div className="lp-pages">
              {PAGES.map((p, n) => (
                <Reveal key={p.path} className="lp-page" style={{ ["--i" as string]: n % 4 }}>
                  <NextLink href={p.path}>
                    <span className="lp-page-icon">
                      <Icon name={p.icon} />
                    </span>
                    <span className="lp-page-text">
                      <b>{p.title}</b>
                      <span>{p.description}</span>
                    </span>
                    <Icon name="arrow-right" className="lp-page-go" />
                  </NextLink>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- ending ---------- */}
        <section className="lp-end">
          <div className="lp-end-bg" aria-hidden>
            <span className="lp-hero-dots" />
          </div>
          <Reveal className="lp-frame lp-end-inner">
            <span className="lp-eyebrow">Ready when you are</span>
            <h2>Write your taste down once.</h2>
            <p>Every page after that comes out right, whoever builds it.</p>
            <div className="lp-cta">
              <Button size="lg" href="/studio/new" iconEnd="arrow-right">
                Start a library
              </Button>
              <Button size="lg" variant="outline" href="/preview/atlas">
                See all components
              </Button>
            </div>
          </Reveal>
        </section>

        <Footer
              nid="hub-footer"
              brand={
                <div className="lp-foot-brand">
                  <Logo />
                  <p>A visual studio for design systems, and the AI agents that build with them.</p>
                  <a href="#top" className="lp-top" onClick={(e) => (e.preventDefault(), window.scrollTo({ top: 0, behavior: "smooth" }))}>
                    <Icon name="arrow-right" /> Back to top
                  </a>
                </div>
              }
              columns={[
                { title: "Make", links: [{ label: "Studio", href: "/studio" }, { label: "New library", href: "/studio/new" }, { label: "Components", href: "/preview/components" }, { label: "Motion Lab", href: "/preview/motion" }] },
                { title: "Check", links: [{ label: "Analyzer", href: "/preview/analyzer" }, { label: "Every component", href: "/preview/atlas" }, { label: "SaaS page", href: "/preview/saas" }, { label: "Dashboard", href: "/preview/app" }] },
              ]}
              bottom="Normy · 2026"
            />
      </div>
    </Toaster>
  );
}
