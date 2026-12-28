"use client";

import { useEffect, useRef, useState } from "react";
import { Badge, Button, Price, SegmentedControl } from "@/components/normy";
import { Icon } from "@/components/normy/icon";

const AGENTS = ["Claude Code", "Codex", "Cursor"] as const;
const PROMPT = "Add a pricing card for the Team plan.";
const CYCLE_MS = 5200;

type Mode = "without" | "with";

/** The card each agent invents when nobody told it how the product looks. */
function GuessCard({ n }: { n: number }) {
  return (
    <div className={`lp-guess lp-guess-${n}`}>
      <span className="lp-guess-tag">{["Popular", "TEAM", "Best value"][n]}</span>
      <p className="lp-guess-title">Team</p>
      <p className="lp-guess-price">
        $49<small>/month</small>
      </p>
      <ul>
        <li>10 seats</li>
        <li>Shared library</li>
      </ul>
      <span className="lp-guess-btn">{["Get started →", "BUY NOW", "Choose plan"][n]}</span>
    </div>
  );
}

/** The card every agent builds when it has the kit: real components, your tokens. */
function KitCard() {
  return (
    <div className="lp-kit-card">
      <Badge variant="accent">Popular</Badge>
      <p className="lp-kit-title">Team</p>
      <Price amount="49" period="month" />
      <ul>
        <li>
          <Icon name="check" variant="accent" /> 10 seats
        </li>
        <li>
          <Icon name="check" variant="accent" /> Shared library
        </li>
      </ul>
      <Button size="sm" tabIndex={-1}>
        Choose Team
      </Button>
    </div>
  );
}

const CHECKS = ["Uses kit components", "Only your tokens", "Contrast passes, light and dark"];

/**
 * Three agents get the same request. Without the kit each one guesses a different
 * card; with it, all three build the same one. Loops on its own until touched.
 */
export function AgentsScene() {
  const [mode, setMode] = useState<Mode>("without");
  const [auto, setAuto] = useState(true);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || !inView) return;
    const t = setTimeout(() => setMode((m) => (m === "with" ? "without" : "with")), CYCLE_MS);
    return () => clearTimeout(t);
  }, [auto, inView, mode]);

  return (
    <div className="lp-agents" ref={ref} data-mode={mode} data-live={inView || undefined}>
      <div className="lp-agents-top">
        <div className="lp-prompt">
          <Icon name="terminal" />
          <span key={inView ? "on" : "off"} className="lp-type">
            {PROMPT}
          </span>
        </div>
        <SegmentedControl<Mode>
          label="Compare"
          value={mode}
          onValueChange={(v) => {
            setAuto(false);
            setMode(v);
          }}
          options={[
            { value: "without", label: "Without a kit" },
            { value: "with", label: "With the Normy kit" },
          ]}
        />
      </div>
      <div className="lp-agents-panes">
        {AGENTS.map((a, n) => (
          <div key={a} className="lp-pane" style={{ ["--i" as string]: n }}>
            <div className="lp-pane-head">
              <span className="lp-pane-name">{a}</span>
              <span className="lp-pane-state">{mode === "with" ? "Followed the kit" : "Guessed"}</span>
            </div>
            <div className="lp-pane-stage">
              <div className="lp-pane-layer lp-pane-guess" aria-hidden={mode === "with"}>
                <GuessCard n={n} />
              </div>
              <div className="lp-pane-layer lp-pane-kit" aria-hidden={mode === "without"}>
                <KitCard />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="lp-checks" aria-live="polite">
        {mode === "with" ? (
          CHECKS.map((c, n) => (
            <span key={c} className="lp-check" style={{ ["--i" as string]: n }}>
              <Icon name="check" /> {c}
            </span>
          ))
        ) : (
          <span className="lp-check lp-check-warn">
            <Icon name="info" /> Three agents, three different products. Someone has to fix it by hand.
          </span>
        )}
      </div>
    </div>
  );
}
