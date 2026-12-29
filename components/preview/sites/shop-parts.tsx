"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Badge, Box, Button, Card, Heading, Icon, IconButton, Row, Stack, Text } from "@/components/normy";
import { faDigits, useSiteLang, useT } from "@/components/preview/site-lang";
import type { BanObj, ShopProduct } from "./shop-data";

/* ------------------------------------------------------------------ *
 * Building blocks of the shop sample site. Only Normy components;
 * the inline styles and the <style> block below are layout only
 * (position, size, grid, scroll). Colours that appear here are
 * content data: product swatches, brand marks and the ink that
 * belongs to each drawn banner scene.
 * ------------------------------------------------------------------ */

export const SHOP_LAYOUT_CSS = `
.sh-desk{display:none!important}
@media (min-width:768px){.sh-desk{display:flex!important}.sh-mob{display:none!important}}
.sh-hd{position:sticky;top:0;z-index:40}
.sh-scroll{overflow-x:auto;scrollbar-width:none}.sh-scroll::-webkit-scrollbar{display:none}
.sh-ban{position:relative;display:flex;overflow:hidden;isolation:isolate}
.sh-ban>.sh-scene{position:absolute;inset:0;width:100%;height:100%;z-index:-2;object-fit:cover;object-position:50% 100%}
[dir="ltr"] .sh-ban>.sh-scene{transform:scaleX(-1)}
.sh-objs{position:absolute;z-index:1;inset-block:0;inset-inline-end:0;width:60%;pointer-events:none}
.sh-obj{position:absolute;bottom:var(--b,6%);inset-inline-end:var(--x,20%);width:var(--w,30%);transform:rotate(var(--rot,0deg));transform-origin:50% 100%}
.sh-obj img{display:block;width:100%;height:auto}
.sh-tx{position:relative;z-index:2;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;max-width:52%;padding:20px}
.sh-bl{position:absolute;z-index:2;top:8px;inset-inline-end:10px}
.sh-hero{position:relative;margin:8px 16px 0;aspect-ratio:354/190;overflow:hidden}
.sh-hero [data-n-part="carousel.viewport"],.sh-hero [data-n-part="carousel.track"],.sh-hero [data-n-part="carousel.slide"]{height:100%}
.sh-hero [data-n="carousel"]{height:100%}
.sh-hero .sh-ban{height:100%}
.sh-hero .sh-tx{width:100%;max-width:none;padding-inline:20px}.sh-hero .sh-tx>*{max-width:50%}
.sh-hero .sh-objs{inset-inline:auto 0;width:58%}
.sh-side{display:none}
.sh-tiles .sh-ban{height:116px}.sh-tiles .sh-tx{justify-content:flex-end;padding:10px 12px;max-width:66%}.sh-tiles .sh-objs{width:62%}
.sh-pair .sh-ban{height:142px}.sh-pair .sh-tx{padding:14px 20px}
.sh-tiles .sh-obj,.sh-pair .sh-obj{scale:1.12}
.sh-tiles .sh-cta{display:none}
@media (min-width:768px){
  .sh-hero{margin:0;height:400px;aspect-ratio:auto}
  .sh-hero .sh-tx{width:min(1304px,100%);margin-inline:auto;padding-inline:92px}.sh-hero .sh-tx>*{max-width:360px}
  .sh-hero .sh-objs{inset-inline:30% 11%;width:auto}
  .sh-hero .sh-has-side .sh-objs{inset-inline-end:22%}
  .sh-side{display:block;position:absolute;z-index:2;inset-inline-end:max(40px,calc(50% - 560px));top:44px;max-width:190px}
  .sh-bl{top:18px;inset-inline-end:22px}
  .sh-tiles .sh-ban{height:236px}.sh-tiles .sh-tx{padding:22px;max-width:62%}
  .sh-pair .sh-ban{height:257px}.sh-pair .sh-tx{padding:26px 38px}
  .sh-tiles .sh-obj,.sh-pair .sh-obj{scale:1}
}
.sh-rail{display:flex;gap:12px;padding:10px 16px 12px;scroll-snap-type:x proximity}
.sh-rail>*{flex:none;scroll-snap-align:start;scroll-margin-inline:16px}
@media (min-width:768px){.sh-rail{padding:16px 24px 24px}.sh-rail>*{scroll-margin-inline:24px}}
.sh-card{width:140px}@media (min-width:768px){.sh-card{width:160px}}
.sh-dcard{width:130px}@media (min-width:768px){.sh-dcard{width:164px}}
.sh-pills{position:absolute;inset-inline:8px;top:-11px;display:flex;gap:4px}
.sh-pr{display:flex;flex-direction:column;justify-content:flex-end;gap:4px;min-height:50px;margin-top:20px}
@media (min-width:768px){.sh-pr{margin-top:25px}}
.sh-dpr{display:flex;flex-direction:column;justify-content:flex-end;min-height:42px;margin-top:8px}
.sh-arr{position:absolute;top:50%;margin-top:-20px;inset-inline-end:8px;z-index:3}
.sh-deal{display:flex;flex-wrap:wrap;padding-bottom:16px;margin-inline:-16px}
.sh-deal-h{flex:1 0 100%;display:flex;align-items:center;gap:12px;height:56px;padding:0 16px}
.sh-deal-h .sh-pct{width:24px;height:24px}
.sh-deal-rail{flex:1 0 100%;min-width:0;padding-inline:16px}
.sh-deal-rail .sh-rail{gap:2px;padding:0}
@media (min-width:768px){
  .sh-deal{flex-wrap:nowrap;padding-bottom:0;margin-inline:0}
  .sh-deal-h{flex:0 0 166px;flex-direction:column;justify-content:center;gap:16px;height:auto;padding:12px 16px 20px}
  .sh-deal-h .sh-pct{width:60px;height:60px}
  .sh-deal-rail{flex:1;padding-inline:0}
  .sh-deal-rail .sh-rail{gap:4px;padding:20px 0}
}
.sh-deal-h .sh-all{margin-inline-start:auto}@media (min-width:768px){.sh-deal-h .sh-all{margin-inline-start:0}.sh-deal-h .sh-br{display:block}}
.sh-br{display:none}
.sh-bleed{margin-inline:-16px}@media (min-width:768px){.sh-bleed{margin-inline:0}}
.sh-ph{display:flex;align-items:flex-start;gap:8px;padding:8px 16px 0}@media (min-width:768px){.sh-ph{padding:16px 24px 0}}
.sh-ph>.sh-all{margin-inline-start:auto}
.sh-svc{display:flex;gap:12px;padding-top:16px;margin-inline:-16px;padding-inline:16px}
.sh-svc>*{flex:none;width:64px;display:flex;flex-direction:column;align-items:center;gap:4px}
@media (min-width:768px){.sh-svc{justify-content:space-between;gap:8px;padding-top:24px;margin-inline:0;padding-inline:0}.sh-svc>*{width:96px}}
.sh-svc-dot{position:relative;width:52px;height:52px;display:grid;place-items:center}
.sh-svc-dot .sh-svc-tag{position:absolute;bottom:-4px}
.sh-cats{display:grid;grid-auto-flow:column;grid-template-rows:auto auto;grid-auto-columns:80px;gap:16px 8px;margin-inline:-16px;padding-inline:16px}
@media (min-width:768px){.sh-cats{grid-auto-flow:row;grid-template-columns:repeat(9,1fr);grid-template-rows:none;grid-auto-columns:auto;gap:18px 0;margin-inline:0;padding-inline:0;overflow:visible}}
.sh-cat{display:flex;flex-direction:column;align-items:center;gap:10px}
.sh-cat-pic{position:relative;display:block;width:72px;height:66px}
.sh-cat-pic .sh-disc{position:absolute;inset:0 4px}
.sh-cat-pic img{position:absolute;width:58px;height:58px;bottom:-2px;inset-inline-start:0}
.sh-cat-pic img+img{width:42px;height:42px;inset-inline-start:auto;inset-inline-end:0}
.sh-cat-pic img:only-of-type{inset-inline-start:7px}
@media (min-width:768px){.sh-cat-pic{width:100px;height:92px}.sh-cat-pic img{width:80px;height:80px}.sh-cat-pic img+img{width:56px;height:56px}.sh-cat-pic img:only-of-type{inset-inline-start:10px}}
.sh-rank{display:grid;grid-auto-flow:column;grid-template-rows:repeat(3,76px);grid-auto-columns:270px;gap:16px;padding:12px 16px}
@media (min-width:768px){.sh-rank{grid-template-rows:repeat(3,88px);grid-auto-columns:302px;padding:16px 24px 24px}}
.sh-rank>*{display:flex;align-items:center;gap:12px}
.sh-rank-pic{flex:none;width:76px;aspect-ratio:1;display:grid;place-items:center}@media (min-width:768px){.sh-rank-pic{width:88px}}
.sh-pic{position:relative;aspect-ratio:1;display:grid;place-items:center;overflow:hidden}
.sh-pic img{width:90%;height:90%;object-fit:contain}
.sh-brands{display:flex;gap:12px;padding:10px 16px 12px}@media (min-width:768px){.sh-brands{padding:16px 24px 24px}}
.sh-brands>*{flex:none;width:92px;padding:8px 4px 6px;text-align:center}
.sh-brand-mark{display:grid;place-items:center;height:84px}
.sh-sw{display:inline-block;width:12px;height:12px;margin-inline-start:-8px}.sh-sw:first-child{margin-inline-start:0}
.sh-tabbar{position:fixed;z-index:50;bottom:12px;inset-inline:16px;display:flex;justify-content:space-between;height:56px;padding:4px}
.sh-help{position:fixed;z-index:30;inset-inline-end:24px;bottom:24px;width:48px;height:48px;display:grid;place-items:center}
.sh-trust{display:grid;grid-auto-flow:column;grid-auto-columns:104px;padding-block:20px 8px}
@media (min-width:768px){.sh-trust{grid-auto-columns:1fr;padding-block:32px 12px}}
.sh-trust>*{display:flex;flex-direction:column;align-items:center;gap:6px}
.sh-ftc{display:grid;grid-template-columns:1fr 1fr;gap:20px 16px;padding-block:20px 24px}.sh-ftc>:last-child{grid-column:1/-1}
@media (min-width:768px){.sh-ftc{grid-template-columns:repeat(4,1fr);gap:0}.sh-ftc>:last-child{grid-column:auto}}
.sh-app{display:flex;flex-wrap:wrap;align-items:center;gap:16px;min-height:76px;padding:12px 20px}
.sh-app-dl{display:flex;gap:8px;width:100%}.sh-app-dl>*{flex:1}
@media (min-width:768px){.sh-app{flex-wrap:nowrap}.sh-app-dl{margin-inline-start:auto;width:auto;gap:16px}.sh-app-dl>*{flex:none}}
.sh-about{display:grid;grid-template-columns:minmax(0,1fr);gap:20px;margin-top:28px;padding-block:32px}
@media (min-width:768px){.sh-about{grid-template-columns:1fr auto;gap:72px}}
.sh-seals{display:flex;gap:8px}.sh-seals>*{flex:0 0 92px;height:92px;display:grid;place-items:center;align-content:center;gap:6px}
@media (min-width:768px){.sh-seals>*{flex-basis:108px;height:108px}}
.sh-sis{display:flex;overflow-x:auto;scrollbar-width:none}.sh-sis>*{flex:0 0 116px;height:56px}
@media (min-width:768px){.sh-sis{display:grid;grid-template-columns:repeat(9,1fr)}.sh-sis>*{height:80px}.sh-sis>:nth-child(9n)>*{border-inline-end:0!important}}
.sh-more{position:relative;max-height:112px;overflow:hidden}
.sh-page-pad{padding-bottom:88px}@media (min-width:768px){.sh-page-pad{padding-bottom:0}}
`;

/* ---------------- money ---------------- */

export function useMoney() {
  const lang = useSiteLang();
  return (n: number) => (lang === "fa" ? faDigits(n.toLocaleString("en-US")).replace(/,/g, "٬") : `${n.toLocaleString("en-US")}`);
}

/** The price line on a card: plain strong text, so every style keeps it card-sized. */
export function CardPrice({ amount, deal }: { amount: number; deal?: boolean }) {
  const lang = useSiteLang();
  const money = useMoney();
  return (
    <Text as="span" variant="strong" nid={deal ? "deal-price" : "card-price"}>
      {lang === "fa" ? (
        <>
          {money(amount)}{" "}
          <Text as="span" variant="caption" nid="toman">
            تومان
          </Text>
        </>
      ) : (
        `$${money(amount)}`
      )}
    </Text>
  );
}

export function Pct({ price, was }: { price: number; was: number }) {
  const lang = useSiteLang();
  const p = Math.round((1 - price / was) * 100);
  return (
    <Badge variant="accent" size="sm">
      {lang === "fa" ? `${faDigits(p)}٪` : `−${p}%`}
    </Badge>
  );
}

/* ---------------- product pieces ---------------- */

export function Pic({ p, className = "sh-pic", size }: { p: ShopProduct; className?: string; size?: string }) {
  const lang = useSiteLang();
  return (
    <Box nid={p.tone ? "pic-tone" : "pic"} className={className} style={size ? { width: size } : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={p.img} alt={p[lang].name} loading="lazy" />
    </Box>
  );
}

function Swatches({ colors }: { colors: string[] }) {
  if (!colors.length) return null;
  return (
    <Badge variant="neutral" size="sm" nid="sw-pill">
      <span style={{ display: "inline-flex", paddingInlineStart: 0 }}>
        {colors.slice(0, 3).map((c) => (
          <Box key={c} nid="swatch" className="sh-sw" style={{ background: c }} />
        ))}
      </span>
      {colors.length > 3 ? <Text as="span" variant="caption" nid="sw-more">+{colors.length - 3}</Text> : null}
    </Badge>
  );
}

function OldPrice({ n }: { n: number }) {
  const money = useMoney();
  const lang = useSiteLang();
  return (
    <Text as="s" variant="caption" nid="old">
      {lang === "fa" ? money(n) : `$${money(n)}`}
    </Text>
  );
}

/** Rail card: 160px, hairline, square picture, pills straddling the picture edge, two-line name, price at the bottom. */
export function ProductCard({ p }: { p: ShopProduct }) {
  const lang = useSiteLang();
  const d = p[lang];
  const start = lang === "en";
  return (
    <Card variant="outline" as="article" className="sh-card" nid="rail-card">
      <Pic p={p} />
      <Box style={{ position: "relative", padding: "12px 8px 8px" }}>
        <div className="sh-pills">
          <Badge variant="neutral" size="sm" nid="rate">
            <Icon name="star" />
            {lang === "fa" ? faDigits(p.rate) : p.rate}
          </Badge>
          <Swatches colors={p.colors} />
        </div>
        <Text nid="card-nm">{d.name}</Text>
        <div className="sh-pr" style={{ alignItems: start ? "flex-start" : "flex-end" }}>
          {d.was ? (
            <Row gap={2}>
              <OldPrice n={d.was} />
              <Pct price={d.price} was={d.was} />
            </Row>
          ) : null}
          <CardPrice amount={d.price} />
        </div>
      </Box>
    </Card>
  );
}

export function DealCard({ p }: { p: ShopProduct }) {
  const lang = useSiteLang();
  const d = p[lang];
  return (
    <Card variant="outline" as="article" className="sh-dcard" nid="deal-card">
      <Pic p={{ ...p, tone: false }} />
      <Box style={{ padding: 8 }}>
        <Text nid="deal-nm">{d.name}</Text>
        <div className="sh-dpr" style={{ alignItems: lang === "en" ? "flex-start" : "flex-end" }}>
          {d.was ? (
            <Row gap={1}>
              <OldPrice n={d.was} />
              <Pct price={d.price} was={d.was} />
            </Row>
          ) : null}
          <CardPrice amount={d.price} deal />
        </div>
      </Box>
    </Card>
  );
}

/* ---------------- rails and panels ---------------- */

export function Rail({ children, className = "sh-rail", arrows = true }: { children: ReactNode; className?: string; arrows?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const lang = useSiteLang();
  const t = useT();
  const [end, setEnd] = useState(false);
  const onScroll = () => {
    const el = ref.current;
    if (el) setEnd(Math.abs(el.scrollLeft) + el.clientWidth >= el.scrollWidth - 4);
  };
  return (
    <div style={{ position: "relative" }}>
      <div ref={ref} className={`sh-scroll ${className}`} onScroll={onScroll}>
        {children}
      </div>
      {arrows && !end ? (
        <span className="sh-arr sh-desk">
          <IconButton
            icon={lang === "fa" ? "chevron-left" : "chevron-right"}
            label={t({ en: "Next", fa: "بعدی" })}
            variant="outline"
            onClick={() => {
              const el = ref.current;
              if (el) el.scrollBy({ left: (lang === "fa" ? -1 : 1) * el.clientWidth * 0.8, behavior: "smooth" });
            }}
          />
        </span>
      ) : null}
    </div>
  );
}

export function SeeAll({ className = "sh-all", nid }: { className?: string; nid?: string }) {
  const t = useT();
  const lang = useSiteLang();
  return (
    <Button variant="soft" size="sm" nid={nid} className={className} iconEnd={lang === "fa" ? "chevron-left" : "chevron-right"} href="/preview/shop">
      {t({ en: "See all", fa: "مشاهدهٔ همه" })}
    </Button>
  );
}

export function Panel({ title, sub, icon, all = true, children, nid = "shop-panel", variant = "surface", lead }: { title: ReactNode; sub?: ReactNode; icon?: ReactNode; all?: boolean; children: ReactNode; nid?: string; variant?: string; lead?: ReactNode }) {
  return (
    <Box as="section" variant={variant} nid={nid} className="sh-bleed">
      <div className="sh-ph">
        <Stack gap={0}>
          <Heading variant="h2">
            {icon}
            {title}
          </Heading>
          {sub ? <Text nid="ph-sub">{sub}</Text> : null}
        </Stack>
        {all ? <SeeAll /> : null}
      </div>
      {lead}
      {children}
    </Box>
  );
}

/* ---------------- banners ---------------- */

export interface BanText {
  bl?: string;
  k?: ReactNode;
  t: ReactNode;
  s?: ReactNode;
  cta?: string;
}

/** A drawn banner: scene + objects + two lines and a pill. `ink` is the colour that belongs to the scene. */
export function Banner({ scene, objs, ink, text, kind, side, href = "/preview/shop", heading = "h3" }: { scene: string; objs: BanObj[]; ink: "light" | "dark"; text: BanText; kind: "hero" | "tile" | "wide"; side?: ReactNode; href?: string; heading?: "h1" | "h2" | "h3" }) {
  const color = ink === "dark" ? "#22242e" : "#ffffff";
  const cta = ink === "dark" ? "ban-cta" : "ban-cta-w";
  return (
    <Box nid={kind === "hero" ? "ban-hero" : "ban"} className={`sh-ban${side ? " sh-has-side" : ""}`} style={{ color }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="sh-scene" src={scene} alt="" />
      {text.bl ? (
        <Text as="span" nid="ban-bl" className="sh-bl">
          {text.bl}
        </Text>
      ) : null}
      <div className="sh-tx">
        {text.k ? <Text nid={kind === "hero" ? "hero-k" : "ban-k"}>{text.k}</Text> : null}
        <Heading as={heading} variant={kind === "hero" ? "h3" : kind === "tile" ? "h5" : "h4"} nid={kind === "hero" ? "hero-t" : kind === "tile" ? "ban-t" : "ban-t2"}>
          {text.t}
        </Heading>
        {text.s ? <Text nid="hero-s">{text.s}</Text> : null}
        {text.cta ? (
          <span className="sh-cta" style={{ marginTop: 10 }}>
            <Button nid={cta} href={href}>
              {text.cta}
            </Button>
          </span>
        ) : null}
      </div>
      <div className="sh-objs" aria-hidden>
        {objs.map((o) => (
          <Box key={o.src} nid="ban-obj" className="sh-obj" style={{ "--x": o.x, "--w": o.w, "--b": o.b, ...(o.rot ? { "--rot": o.rot } : null) } as React.CSSProperties}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={o.src} alt="" />
          </Box>
        ))}
      </div>
      {side ? (
        <div className="sh-side">
          <Text nid="hero-side">{side}</Text>
        </div>
      ) : null}
    </Box>
  );
}

/* ---------------- countdown to midnight ---------------- */

export function Countdown() {
  const lang = useSiteLang();
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(24, 0, 0, 0);
      setLeft(Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000)));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const s = left ?? 9 * 3600 + 23 * 60 + 57;
  const two = (n: number) => String(n).padStart(2, "0");
  const txt = `${two(Math.floor(s / 3600))} : ${two(Math.floor((s % 3600) / 60))} : ${two(s % 60)}`;
  return (
    <Text as="span" nid="cd" role="timer" dir="ltr">
      {lang === "fa" ? faDigits(txt) : txt}
    </Text>
  );
}
