"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Button, Footer, IconButton, Link, Navbar, Row, Stack, Text } from "@/components/normy";
import { Icon } from "@/components/normy/icon";
import { useSiteLang, useT } from "@/components/preview/site-lang";

/* Header, footer and small shared pieces of the fintech sample site. */

export function Logo() {
  const t = useT();
  return (
    <Row gap={2} as="span">
      <svg viewBox="0 0 30 30" width="28" height="28" aria-hidden fill="currentColor">
        <path d="M3 4h7v9.2L18.6 4H27L17.4 14.2 27.4 26H18.8L10 15.6V26H3z" />
      </svg>
      <span>{t({ en: "Kavan", fa: "کاوان" })}</span>
    </Row>
  );
}

/** Same page, other language; keeps ?style= and ?mode=. */
function useLangHref() {
  const lang = useSiteLang();
  const path = usePathname();
  const sp = new URLSearchParams(useSearchParams().toString());
  if (lang === "fa") sp.delete("lang");
  else sp.set("lang", "fa");
  const qs = sp.toString();
  return `${path}${qs ? `?${qs}` : ""}`;
}

export function SiteHeader() {
  const t = useT();
  const lang = useSiteLang();
  const other = useLangHref();
  return (
    <Navbar
      nid="fin-nav"
      brand={<Logo />}
      links={[
        { label: t({ en: "Personal", fa: "شخصی" }), href: "#top", current: true },
        { label: t({ en: "Transfers", fa: "انتقال پول" }), href: "#calc" },
        { label: t({ en: "Rates", fa: "نرخ‌ها" }), href: "#rates" },
        { label: t({ en: "Fees", fa: "کارمزدها" }), href: "#plans" },
        { label: t({ en: "Security", fa: "امنیت" }), href: "#safety" },
        { label: lang === "fa" ? "English" : "فارسی", href: other },
        { label: t({ en: "Log in", fa: "ورود" }), href: "#app" },
      ]}
      actions={
        <Row gap={2}>
          <Button size="sm" href="#app">
            {t({ en: "Sign up", fa: "باز کردن حساب" })}
          </Button>
        </Row>
      }
    />
  );
}

/** A rail of cards that runs off the end edge, with arrows. */
export function Rail({ children, label, width = 400, controls }: { children: ReactNode; label: string; width?: number; controls?: (prev: () => void, next: () => void) => ReactNode }) {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const lang = useSiteLang();
  const by = (d: number) => el?.scrollBy({ left: d * (width + 28) * (lang === "fa" ? -1 : 1), behavior: "smooth" });
  return (
    <Stack gap={8}>
      {controls ? controls(() => by(-1), () => by(1)) : null}
      <div
        ref={setEl}
        role="region"
        aria-label={label}
        tabIndex={0}
        style={{ display: "grid", gridAutoFlow: "column", gridAutoColumns: `min(${width}px, 82vw)`, gap: 28, overflowX: "auto", scrollSnapType: "x mandatory", scrollbarWidth: "none", paddingInline: "var(--n-size-gutter)", scrollPaddingInline: "var(--n-size-gutter)" }}
      >
        {children}
      </div>
    </Stack>
  );
}

export function RailArrows({ prev, next, size = "md" }: { prev: () => void; next: () => void; size?: "md" | "lg" }) {
  const t = useT();
  const lang = useSiteLang();
  return (
    <Row gap={3}>
      <IconButton variant="outline" size={size} icon={lang === "fa" ? "arrow-right" : "arrow-left"} label={t({ en: "Previous", fa: "قبلی" })} onClick={prev} />
      <IconButton variant="solid" size={size} icon={lang === "fa" ? "arrow-left" : "arrow-right"} label={t({ en: "Next", fa: "بعدی" })} onClick={next} />
    </Row>
  );
}

/** A plain QR-like code (a dummy: the owner pastes the real one). */
export function QrMark({ label }: { label: string }) {
  const cells: string[] = [];
  let h = 9;
  for (let y = 0; y < 21; y++)
    for (let x = 0; x < 21; x++) {
      const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
      let on: boolean;
      if (finder) {
        const fx = x > 13 ? x - 14 : x;
        const fy = y > 13 ? y - 14 : y;
        on = fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx > 1 && fx < 5 && fy > 1 && fy < 5);
      } else {
        h = (h * 1103515245 + 12345) >>> 0;
        on = (h >>> 16) % 2 === 0;
      }
      if (on) cells.push(`M${x} ${y}h1v1h-1z`);
    }
  return (
    <svg viewBox="0 0 21 21" width="100" height="100" fill="currentColor" shapeRendering="crispEdges" role="img" aria-label={label}>
      <path d={cells.join("")} />
    </svg>
  );
}

export function SiteFooter() {
  const t = useT();
  return (
    <Footer
      nid="fin-foot"
      brand={
        <Stack gap={5}>
          <Row gap={6} justify="space-between" wrap>
            <Text as="span" variant="strong">
              <Link href="#top" variant="subtle">
                <Logo />
              </Link>
            </Text>
            <Row gap={4} wrap aria-label={t({ en: "Trust seals", fa: "نمادهای اعتماد" })}>
              <Text variant="small" as="span">
                <Icon name="shield" /> {t({ en: "[Trust seal]", fa: "[نماد اعتماد]" })}
              </Text>
              <Text variant="small" as="span">
                <Icon name="file" /> {t({ en: "[Licence mark]", fa: "[نشان مجوز]" })}
              </Text>
            </Row>
            <Row gap={3}>
              {(["send", "image", "play", "message"] as const).map((i) => (
                <IconButton key={i} variant="soft" size="sm" icon={i} label={i} />
              ))}
            </Row>
          </Row>
          <Text variant="small">
            {t({
              en: "Kavan is [licence type], licence no. [number], supervised by [authority]. Customer funds are held at [bank]. [Protection and risk notice.]",
              fa: "کاوان [نوع مجوز] به شمارهٔ [شماره] زیر نظارت [نهاد ناظر] است. پول مشتریان نزد [بانک] نگهداری می‌شود. [متن حمایت و هشدار ریسک]",
            })}
          </Text>
          <Text variant="small">
            {t({ en: "Support, every day 8 to 22: ", fa: "پشتیبانی، هر روز ۸ تا ۲۲: " })}
            <Link href="tel:+982100000000">
              <bdi dir="ltr">{t({ en: "+98 21 0000 0000", fa: "۰۲۱-۰۰۰۰۰۰۰۰" })}</bdi>
            </Link>
          </Text>
        </Stack>
      }
      columns={[
        { title: t({ en: "Products", fa: "محصولات" }), links: [{ label: t({ en: "Account", fa: "حساب" }), href: "#top" }, { label: t({ en: "Transfers", fa: "انتقال پول" }), href: "#calc" }, { label: t({ en: "Cards", fa: "کارت‌ها" }), href: "#calc" }, { label: t({ en: "Savings", fa: "پس‌انداز" }), href: "#calc" }] },
        { title: t({ en: "Tools", fa: "ابزارها" }), links: [{ label: t({ en: "Live rates", fa: "نرخ لحظه‌ای" }), href: "#rates" }, { label: t({ en: "Converter", fa: "مبدل ارز" }), href: "#calc" }, { label: t({ en: "Price chart", fa: "نمودار قیمت" }), href: "#chart" }, { label: t({ en: "Fees", fa: "کارمزدها" }), href: "#plans" }] },
        { title: t({ en: "Company", fa: "شرکت" }), links: [{ label: t({ en: "About us", fa: "دربارهٔ ما" }), href: "#top" }, { label: t({ en: "Security", fa: "امنیت" }), href: "#safety" }, { label: t({ en: "Careers", fa: "فرصت‌های شغلی" }), href: "#top" }, { label: t({ en: "Help centre", fa: "مرکز راهنما" }), href: "#notes" }] },
      ]}
      bottom={t({ en: "© 2026 Kavan. An invented brand: every rate, fee, limit and licence on this page is a sample.", fa: "© ۱۴۰۵ کاوان. نام تجاری ساختگی است و همهٔ نرخ‌ها، کارمزدها، سقف‌ها و مجوزهای این صفحه نمونه‌اند." })}
    />
  );
}

