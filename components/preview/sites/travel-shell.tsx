"use client";

import type { ReactNode } from "react";
import { Box, Button, Divider, Icon, Link, Media, Row, Stack, Text, type IconName } from "@/components/normy";
import { useSiteLang, useT } from "@/components/preview/site-lang";

/* ------------------------------------------------------------------ *
 * Shell of the travel sample site: a slim icon rail on wide screens,
 * a floating pill tab bar on phones, a notice line, a header with three
 * pills and a quiet centred footer. Layout only here; every colour,
 * radius and type value comes from the active design system.
 * ------------------------------------------------------------------ */

export const TRAVEL_LAYOUT = `
[data-tr-root]{--tr-rail:72px}
[data-tr=rail]{position:fixed;inset-block:0;inset-inline-start:0;width:var(--tr-rail);z-index:60;display:flex;flex-direction:column;align-items:center;gap:12px;padding:18px 0 8px}
[data-tr=rail-item]{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:64px;height:48px;text-align:center}
[data-tr=rail-item] svg{width:24px;height:24px}
[data-tr=rail-push]{margin-top:auto}
[data-tr=page]{margin-inline-start:var(--tr-rail);min-height:100vh}
[data-tr=notice]{height:36px;display:flex;align-items:center;justify-content:center;gap:6px;width:100%}
[data-tr=notice] svg{width:16px;height:16px}
[data-tr=top]{height:88px;padding:20px 24px;display:flex;align-items:center;justify-content:space-between;gap:8px}
[data-tr=brand]{display:flex;align-items:center;gap:8px}
[data-tr=mark]{width:32px;height:32px;flex:none;display:block}
[data-tr=foot]{padding:48px 24px 56px;display:flex;flex-direction:column;align-items:center;gap:24px}
[data-tr=foot-links]{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:0 8px}
[data-tr=seal]{width:92px;height:92px;display:grid;place-items:center;text-align:center;padding:8px}
[data-tr=tabbar]{display:none}
[data-tr=phone]{display:none}
@media (max-width:860px){
  [data-tr-root]{--tr-rail:0px}
  [data-tr=rail],[data-tr=desk]{display:none}
  [data-tr=phone]{display:flex}
  [data-tr=top]{height:76px;padding:16px}
  [data-tr=foot]{padding-bottom:128px}
  [data-tr=tabbar]{display:flex;position:fixed;z-index:70;inset-block-end:20px;inset-inline:0;margin-inline:auto;width:min(332px,100vw - 32px);height:74px;justify-content:space-around;align-items:center;padding-inline:14px}
  [data-tr=tab]{display:grid;justify-items:center;gap:4px;min-width:52px;padding-block:6px}
  [data-tr=tab] svg{width:24px;height:24px}
}
`;

/** The brand mark: a rounded square in the accent with a wave in the on-accent colour. */
export function Mark() {
  return (
    <svg data-tr="mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--n-color-accent)" />
      <path d="M7 10.5c4 0 4 11 9 11s5-11 9-11" fill="none" stroke="var(--n-color-text-on-accent)" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

interface NavItem {
  icon: IconName;
  en: string;
  fa: string;
  current?: boolean;
}

const RAIL: NavItem[] = [
  { icon: "globe", en: "Explore", fa: "گردش", current: true },
  { icon: "heart", en: "Saved", fa: "ذخیره‌ها" },
  { icon: "calendar", en: "Trips", fa: "سفرها" },
  { icon: "tag", en: "Tickets", fa: "بلیط" },
  { icon: "map-pin", en: "Near me", fa: "نزدیک من" },
];
const RAIL_END: NavItem[] = [
  { icon: "message", en: "Support", fa: "پشتیبانی" },
  { icon: "menu", en: "More", fa: "بیشتر" },
];
const TABS: NavItem[] = [
  { icon: "globe", en: "Explore", fa: "گردش", current: true },
  { icon: "heart", en: "Saved", fa: "ذخیره‌ها" },
  { icon: "calendar", en: "Trips", fa: "سفرها" },
  { icon: "tag", en: "Tickets", fa: "بلیط" },
  { icon: "user", en: "Log in", fa: "ورود" },
];

export const BRAND = { en: "Caravan", fa: "کاروان" };

function RailItem({ item, push }: { item: NavItem; push?: boolean }) {
  const t = useT();
  const fa = useSiteLang() === "fa";
  return (
    <span data-tr={push ? "rail-push" : undefined}>
      <Link href="#" variant="subtle" nid={fa ? "travel-rail-item-fa" : "travel-rail-item"} current={item.current} data-tr="rail-item">
        <Box nid={item.current ? "travel-rail-icon-on" : "travel-rail-icon"} style={{ display: "flex" }}>
          <Icon name={item.icon} />
        </Box>
        {t(item)}
      </Link>
    </span>
  );
}

export function TravelShell({ children }: { children: ReactNode }) {
  const t = useT();
  const lang = useSiteLang();
  return (
    <div data-tr-root="">
      <style>{TRAVEL_LAYOUT}</style>
      <Box as="nav" nid="travel-rail" data-tr="rail" aria-label={t({ en: "Main", fa: "اصلی" })}>
        <Link href="/preview/sites/travel" variant="subtle" nid={lang === "fa" ? "travel-rail-item-fa" : "travel-rail-item"} data-tr="rail-item">
          <Mark />
          {t(BRAND)}
        </Link>
        {RAIL.map((it) => (
          <RailItem key={it.en} item={it} />
        ))}
        <RailItem item={RAIL_END[0]} push />
        <RailItem item={RAIL_END[1]} />
      </Box>

      <div data-tr="page">
        <Link href="#" variant="subtle" nid="travel-notice" data-tr="notice">
          <Media src="/sites/travel/sticker-suitcase.svg" alt="" nid="travel-sticker" ratio="1" style={{ width: 20, height: 20 }} />
          {t({ en: "Free changes up to 48 hours before you go", fa: "تغییر رایگان تا ۴۸ ساعت پیش از سفر" })}
          <Icon name={lang === "fa" ? "chevron-left" : "chevron-right"} />
        </Link>
        <Divider />
        <header data-tr="top">
          <Link href="/preview/sites/travel" variant="subtle" nid="travel-brand" data-tr="phone">
            <span data-tr="brand">
              <Mark />
              {t(BRAND)}
            </span>
          </Link>
          <span data-tr="desk" />
          <Row gap={2} data-tr="desk">
            <Button variant="ghost" size="sm" href="#">
              {t({ en: "List your place", fa: "میزبان شوید" })}
            </Button>
            <Button variant="soft" size="sm" href="#">
              {t({ en: "Log in", fa: "ورود" })}
            </Button>
            <Button variant="ink" size="sm" href="#">
              {t({ en: "Sign up", fa: "ثبت‌نام" })}
            </Button>
          </Row>
          <span data-tr="phone">
            <Button variant="outline" size="sm" icon="phone" nid="travel-call" href="#">
              {t({ en: "Call us", fa: "تماس" })}
            </Button>
          </span>
        </header>

        <main>{children}</main>

        <Box as="footer" data-tr="foot">
          {lang === "fa" ? (
            <Row gap={3} justify="center">
              <Box nid="travel-seal" data-tr="seal">
                نماد اعتماد
                <br />
                الکترونیکی
              </Box>
              <Box nid="travel-seal" data-tr="seal">
                مجوز دفتر
                <br />
                خدمات سفر
              </Box>
            </Row>
          ) : null}
          <Stack gap={2} align="center">
            <div data-tr="foot-links">
              {[
                { en: "About", fa: "دربارهٔ ما" },
                { en: "Help", fa: "راهنما" },
                { en: "Journal", fa: "مجله" },
                { en: "Terms", fa: "قوانین" },
                { en: "Privacy", fa: "حریم خصوصی" },
                { en: "Refunds", fa: "استرداد" },
              ].map((l, i) => (
                <Row key={l.en} gap={2}>
                  {i > 0 ? (
                    <Text as="span" variant="small" aria-hidden>
                      ·
                    </Text>
                  ) : null}
                  <Link href="#" variant="nav">
                    {t(l)}
                  </Link>
                </Row>
              ))}
            </div>
            <Text as="span" variant="small">
              {t({ en: "© 2026 Caravan Travel", fa: "© ۱۴۰۵ کاروان" })}
            </Text>
          </Stack>
        </Box>
      </div>

      <Box as="nav" nid="travel-tabbar" variant="raised" data-tr="tabbar" aria-label={t({ en: "Quick", fa: "دسترسی سریع" })}>
        {TABS.map((it) => (
          <Link key={it.en} href="#" variant="subtle" nid="travel-tab" current={it.current} data-tr="tab">
            <Icon name={it.icon} />
            {t(it)}
          </Link>
        ))}
      </Box>
    </div>
  );
}
