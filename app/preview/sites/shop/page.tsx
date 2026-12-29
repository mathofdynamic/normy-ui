"use client";

import type { CSSProperties, ReactNode } from "react";
import { Badge, Box, Button, Carousel, Container, Divider, Heading, Icon, IconButton, Input, Link, Row, Stack, Text, type IconName } from "@/components/normy";
import { faDigits, useSiteLang, useT } from "@/components/preview/site-lang";
import { BAN_OBJS, CATS, PRODUCTS } from "@/components/preview/sites/shop-data";
import { Banner, Countdown, DealCard, Panel, Pic, ProductCard, Rail, SeeAll, SHOP_LAYOUT_CSS } from "@/components/preview/sites/shop-parts";

/* ------------------------------------------------------------------ *
 * Shop sample site: a general-marketplace home, section by section as
 * in the shop-design skill's home template. Normy components only;
 * every visual value comes from the active design system.
 * ------------------------------------------------------------------ */

const S = "/sites/shop/";
const pick = (ids: string) => ids.split(" ").map((k) => PRODUCTS[k]);

type L = { en: string; fa: string };
const BRANDS: Array<{ name: L; what: L; c: string }> = [
  { name: { en: "Tanoor", fa: "تنور" }, what: { en: "Cookware", fa: "ظروف پخت" }, c: "#a63a3a" },
  { name: { en: "Voxel", fa: "وکسل" }, what: { en: "Tech", fa: "دیجیتال" }, c: "#23262f" },
  { name: { en: "Kooze", fa: "کوزه" }, what: { en: "Pottery", fa: "سفال" }, c: "#24507a" },
  { name: { en: "Chenar", fa: "چنار" }, what: { en: "Furniture", fa: "مبلمان" }, c: "#7a4d24" },
  { name: { en: "Golpar", fa: "گلپر" }, what: { en: "Pantry", fa: "خوراکی" }, c: "#4d7a34" },
  { name: { en: "Pooshan", fa: "پوشان" }, what: { en: "Clothing", fa: "پوشاک" }, c: "#5c3a7a" },
  { name: { en: "Tila", fa: "تیلا" }, what: { en: "Kids", fa: "کودک" }, c: "#c2255c" },
];

const SERVICES: Array<{ l: L; c?: string; icon?: IconName; big?: L; tag?: L }> = [
  { l: { en: "Gift ideas", fa: "ایده‌های هدیه" }, c: "#c2255c", icon: "box" },
  { l: { en: "3-hour delivery", fa: "ارسال ۳ ساعته" }, c: "#f0b400", big: { en: "3 hours", fa: "۳ ساعته" } },
  { l: { en: "Pay in 4", fa: "خرید قسطی" }, c: "#0b6b63", icon: "credit-card", tag: { en: "0%", fa: "بی‌بهره" } },
  { l: { en: "Local makers", fa: "تولید محلی" }, c: "#4d9a4a", icon: "heart" },
  { l: { en: "Offers", fa: "پیشنهادهای ویژه" }, c: "var(--n-color-accent)", icon: "tag" },
  { l: { en: "Room ideas", fa: "چیدمان خانه" }, c: "#e8590c", icon: "home", tag: { en: "New", fa: "تازه" } },
  { l: { en: "Second life", fa: "کالای دست‌دوم" }, c: "#1c7ed6", icon: "refresh" },
  { l: { en: "Our shops", fa: "فروشگاه حضوری" }, c: "#5f3dc4", icon: "bag" },
  { l: { en: "My coupons", fa: "کوپن‌های من" }, c: "#d6336c", icon: "wallet" },
  { l: { en: "More", fa: "بیشتر" }, icon: "more-horizontal" },
];

const NAV: Array<{ l: L; icon: IconName }> = [
  { l: { en: "Offers", fa: "پیشنهادهای ویژه" }, icon: "tag" },
  { l: { en: "Best sellers", fa: "پرفروش‌ها" }, icon: "star" },
  { l: { en: "3-hour delivery", fa: "ارسال ۳ ساعته" }, icon: "zap" },
  { l: { en: "Gifts", fa: "هدیه" }, icon: "box" },
  { l: { en: "Local makers", fa: "تولید محلی" }, icon: "heart" },
];

const SIS: L[] = [
  { en: "Journal", fa: "راستامگ" }, { en: "Rasta Club", fa: "باشگاه راستا" }, { en: "Couriers", fa: "پیک راستا" }, { en: "For business", fa: "راستا سازمانی" }, { en: "Gift cards", fa: "کارت هدیه" }, { en: "Repairs", fa: "تعمیرگاه" }, { en: "Rasta Pay", fa: "راستا پی" }, { en: "Second life", fa: "دست‌دوم" }, { en: "Makers", fa: "بازارچه" },
  { en: "Tanoor", fa: "تنور" }, { en: "Kooze", fa: "کوزه" }, { en: "Chenar", fa: "چنار" }, { en: "Golpar", fa: "گلپر" }, { en: "Pooshan", fa: "پوشان" }, { en: "Tila", fa: "تیلا" }, { en: "Voxel", fa: "وکسل" }, { en: "Mehr Home", fa: "خانهٔ مهر" }, { en: "Craft House", fa: "هنرکده" },
];

/** An original abstract mark: two offset leaves of a market awning. */
function Mark({ size = 32 }: { size?: number }) {
  return (
    <svg viewBox="0 0 40 36" width={(size * 40) / 36} height={size} aria-hidden="true">
      <path fill="currentColor" d="M4 14C4 7 10 2 20 2s16 5 16 12H4zM4 17h32v3c0 3-2 5-5 5s-5-2-5-5c0 3-2.700 5-6 5s-6-2-6-5c0 3-2 5-5 5s-5-2-5-5v-3zM9 27h22v7H9z" />
    </svg>
  );
}

function Logo({ word = true }: { word?: boolean }) {
  const t = useT();
  return (
    <Link href="/preview/sites/shop" variant="subtle" aria-label={t({ en: "Rasta", fa: "راستا" })}>
      <Heading as="span" variant="h2" nid="shop-logo">
        <Row gap={3} as="span">
          <Mark />
          {word ? <span className="sh-desk">{t({ en: "Rasta", fa: "راستا" })}</span> : null}
        </Row>
      </Heading>
    </Link>
  );
}

function VR() {
  return <Divider variant="vertical" style={{ height: 24, minHeight: 24, marginInline: 4, alignSelf: "center" } as CSSProperties} />;
}

function Header() {
  const t = useT();
  return (
    <Box as="header" variant="surface" nid="shop-header" className="sh-hd">
      <Row gap={5} style={{ height: 68, paddingInline: 16 }}>
        <Logo />
        <div style={{ flex: "0 1 500px", minWidth: 0 }} className="sh-grow">
          <Input nid="shop-search" type="search" label={t({ en: "Search", fa: "جستجو" })} hideLabel icon="search" placeholder={t({ en: "Search products, brands or sellers", fa: "جستجوی کالا، برند یا فروشنده" })} />
        </div>
        <Row gap={2} style={{ marginInlineStart: "auto" }}>
          <IconButton icon="bell" label={t({ en: "Notify me", fa: "خبرم کن" })} nid="hd-bell" />
          <span className="sh-desk">
            <Button variant="outline" icon="user">
              {t({ en: "Sign in | Join", fa: "ورود | ثبت‌نام" })}
            </Button>
          </span>
          <span className="sh-desk">
            <VR />
          </span>
          <span className="sh-desk" style={{ position: "relative" }}>
            <IconButton icon="cart" label={t({ en: "Cart", fa: "سبد خرید" })} />
            <span style={{ position: "absolute", insetInlineEnd: 0, top: 0 }}>
              <Badge nid="cart-n">{t({ en: "2", fa: "۲" })}</Badge>
            </span>
          </span>
        </Row>
      </Row>
      <Row className="sh-desk" gap={0} style={{ height: 40, paddingInline: 16 }}>
        <Button variant="ghost" nid="shop-allcat" icon="menu">
          {t({ en: "All categories", fa: "دسته‌بندی کالاها" })}
        </Button>
        <VR />
        {NAV.map((n) => (
          <Link key={n.l.en} nid="shop-nav" variant="nav" href="/preview/shop">
            <Icon name={n.icon} nid="nav-i" />
            {t(n.l)}
          </Link>
        ))}
        <VR />
        <Link nid="shop-nav" variant="nav" href="/preview/shop">
          {t({ en: "Sell with us", fa: "فروشنده شوید" })}
        </Link>
        <span style={{ marginInlineStart: "auto" }}>
          <Button nid="shop-loc" icon="map-pin">
            {t({ en: "Choose address", fa: "انتخاب نشانی" })}
          </Button>
        </span>
      </Row>
      <div className="sh-mob" style={{ paddingInline: 16, marginTop: -6, paddingBottom: 4 }}>
        <Button variant="link" nid="shop-mloc" icon="map-pin">
          {t({ en: "Choose address", fa: "انتخاب نشانی" })}
        </Button>
      </div>
    </Box>
  );
}

function Strip() {
  const t = useT();
  return (
    <a href="/preview/shop" className="sh-ban" style={{ height: "var(--sh-strip, 36px)", alignItems: "center", justifyContent: "center", textDecoration: "none" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="sh-scene" src={`${S}b-plaster.svg`} alt="" />
      <Box nid="shop-strip-cap" style={{ display: "flex", alignItems: "center", gap: 14, height: "var(--sh-cap, 24px)", paddingInline: "var(--sh-cap-pad, 12px)", whiteSpace: "nowrap" }}>
        <Text as="b" nid="strip-t">
          {t({ en: "The home refresh sale", fa: "جشنوارهٔ خانه‌تکانی" })}
        </Text>
        <Divider variant="vertical" style={{ height: 16, minHeight: 16 }} />
        <Text as="span" nid="strip-s">
          {t({ en: "Pay in 4", fa: "با خرید قسطی" })}
        </Text>
      </Box>
    </a>
  );
}

function Hero() {
  const t = useT();
  return (
    <div className="sh-hero" data-hero>
      <Carousel label={t({ en: "Featured", fa: "پیشنهادهای ویژه" })} nid="shop-hero" variant="bleed">
        <Banner
          kind="hero"
          heading="h1"
          scene={`${S}b-plaster.svg`}
          objs={BAN_OBJS.b1}
          ink="dark"
          text={{ k: t({ en: <>Up to <Text as="b" nid="hero-kb">40%</Text></>, fa: <>تا <Text as="b" nid="hero-kb">۴۰٪</Text></> }), t: t({ en: "The home refresh sale", fa: "جشنوارهٔ خانه‌تکانی" }), s: t({ en: "Everything that makes a room new", fa: "هر چه خانه را تازه می‌کند" }), cta: t({ en: "Shop", fa: "خرید" }) }}
          side={t({ en: <>Every order earns<Text as="b" nid="hero-sideb">10% credit</Text>for the next one</>, fa: <>با هر خرید<Text as="b" nid="hero-sideb">۱۰٪ اعتبار</Text>برای سفارش بعد</> })}
        />
        <Banner kind="hero" heading="h2" scene={`${S}b2.svg`} objs={BAN_OBJS.b2} ink="light" text={{ k: t({ en: <>Up to <Text as="b" nid="hero-kb">25%</Text></>, fa: <>تا <Text as="b" nid="hero-kb">۲۵٪</Text></> }), t: t({ en: "Better sound", fa: "صدای بهتر" }), s: t({ en: "For the way home", fa: "برای راه خانه" }), cta: t({ en: "Shop", fa: "خرید" }) }} />
        <Banner kind="hero" heading="h2" scene={`${S}b3.svg`} objs={BAN_OBJS.b3} ink="dark" text={{ t: t({ en: <>From the farm<br />to your table</>, fa: <>از باغ<br />تا سفرهٔ شما</> }), s: t({ en: "Honey, nuts and weaves from local makers", fa: "عسل، خشکبار و دستباف از تولیدکنندهٔ محلی" }), cta: t({ en: "Shop", fa: "خرید" }) }} />
      </Carousel>
    </div>
  );
}

function Services() {
  const t = useT();
  return (
    <nav className="sh-svc sh-scroll" aria-label={t({ en: "Services", fa: "خدمات" })}>
      {SERVICES.map((s) => (
        <a key={s.l.en} href="/preview/shop" style={{ textDecoration: "none" }}>
          <Box nid={s.c ? "svc-dot" : "svc-more"} className="sh-svc-dot" style={s.c ? { background: s.c } : undefined}>
            {s.big ? <Text as="strong" nid="svc-big">{t(s.big)}</Text> : <Icon name={s.icon!} nid="svc-i" />}
            {s.tag ? (
              <span className="sh-svc-tag">
                <Badge nid="svc-tag">{t(s.tag)}</Badge>
              </span>
            ) : null}
          </Box>
          <Text as="span" nid="svc-l">
            {t(s.l)}
          </Text>
        </a>
      ))}
    </nav>
  );
}

function Deal() {
  const t = useT();
  const deals = Object.values(PRODUCTS).filter((p) => p.deal);
  return (
    <Box as="section" variant="accent" nid="shop-deal" className="sh-deal">
      <div className="sh-deal-h">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="sh-pct" src={`${S}percent.svg`} alt="" />
        <Heading variant="h2" nid="deal-title">
          {t({ en: "Today’s", fa: "پیشنهاد" })}
          <br className="sh-br" /> {t({ en: "deals", fa: "امروز" })}
        </Heading>
        <Countdown />
        <SeeAll className="sh-all" nid="deal-all" />
      </div>
      <div className="sh-deal-rail">
        <Box nid="deal-rail">
          <Rail>
            {deals.map((p) => (
              <DealCard key={p.id} p={p} />
            ))}
          </Rail>
        </Box>
      </div>
    </Box>
  );
}

function Fast() {
  const t = useT();
  const lang = useSiteLang();
  return (
    <Panel
      nid="shop-fast"
      variant="sunken"
      all={false}
      title={
        <>
          <span style={{ marginInlineEnd: 10, verticalAlign: 3, display: "inline-block" }}>
            <Badge variant="warning" nid="fast-tag">{t({ en: "3 hours", fa: "۳ ساعته" })}</Badge>
          </span>
          {t({ en: "to your door", fa: "به دستتان می‌رسد" })}
        </>
      }
      lead={
        <div style={{ padding: "var(--sh-note-pad, 10px 16px 0)" }}>
          <Box nid="shop-note" style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 46, padding: "8px 12px" }}>
            <Icon name="info" nid="note-i" />
            <Text as="span" nid="fast-note">
              {t({ en: "Choose your address to see delivery times.", fa: "برای دیدن زمان ارسال، نشانی خود را انتخاب کنید." })}
            </Text>
            <span style={{ marginInlineStart: "auto" }} className="sh-desk">
              <Button variant="link" nid="note-go" iconEnd={lang === "fa" ? "chevron-left" : "chevron-right"}>
                {t({ en: "Choose address", fa: "انتخاب نشانی" })}
              </Button>
            </span>
          </Box>
        </div>
      }
    >
      <Rail>
        {pick("candle pot plant bear honey coffee mug serum cream").map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
      </Rail>
    </Panel>
  );
}

function RailPanel({ title, sub, ids, icon }: { title: string; sub?: string; ids: string; icon?: ReactNode }) {
  return (
    <Panel title={title} sub={sub} icon={icon}>
      <Rail>
        {pick(ids).map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
      </Rail>
    </Panel>
  );
}

function Tiles() {
  const t = useT();
  const tiles: Array<[string, "light" | "dark", L, L]> = [
    ["b4", "light", { en: "Tanoor", fa: "تنور" }, { en: "A kitchen\nyou will love", fa: "آشپزخانه‌ای که\nدوستش دارید" }],
    ["b5", "dark", { en: "Tila", fa: "تیلا" }, { en: "The kids’\ngift fair", fa: "جشنوارهٔ\nهدیه به بچه‌ها" }],
    ["b6", "light", { en: "Pooshan", fa: "پوشان" }, { en: "Coats and knits\nfor cold days", fa: "پالتو و بافت\nبرای روز سرد" }],
    ["b7", "light", { en: "Chenar", fa: "چنار" }, { en: "Warm light\nfor long nights", fa: "نور گرم\nبرای شب بلند" }],
  ];
  return (
    <section className="sh-tiles" style={{ display: "grid", gridTemplateColumns: "repeat(var(--sh-tile-cols, 2), minmax(0, 1fr))", gap: "var(--sh-gap, 8px)" }}>
      {tiles.map(([id, ink, bl, tt]) => (
        <Banner key={id} kind="tile" scene={`${S}${id}.svg`} objs={BAN_OBJS[id]} ink={ink} text={{ bl: t(bl), t: <Lines s={t(tt)} /> }} />
      ))}
    </section>
  );
}

function Lines({ s }: { s: string }) {
  const parts = s.split("\n");
  return (
    <>
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 ? <br /> : null}
        </span>
      ))}
    </>
  );
}

function Kick({ s }: { s: string }) {
  return (
    <>
      {s.split("*").map((x, i) =>
        i % 2 ? (
          <Text as="b" nid="ban-kb" key={i}>
            {x}
          </Text>
        ) : (
          <span key={i}>{x}</span>
        ),
      )}
    </>
  );
}

function Pair({ items }: { items: Array<[string, "light" | "dark", L, L, L]> }) {
  const t = useT();
  return (
    <section className="sh-pair" style={{ display: "grid", gridTemplateColumns: "repeat(var(--sh-pair-cols, 1), minmax(0, 1fr))", gap: "var(--sh-gap, 8px)" }}>
      {items.map(([id, ink, k, tt, cta]) => (
        <Banner key={id} kind="wide" scene={`${S}${id}.svg`} objs={BAN_OBJS[id]} ink={ink} text={{ k: <Kick s={t(k)} />, t: <Lines s={t(tt)} />, cta: t(cta) }} />
      ))}
    </section>
  );
}

function Cats() {
  const t = useT();
  return (
    <section className="sh-cats sh-scroll" aria-label={t({ en: "Categories", fa: "دسته‌ها" })} style={{ marginTop: 4 }}>
      {CATS.map((c) => (
        <a key={c.en} href="/preview/shop" className="sh-cat" style={{ textDecoration: "none" }}>
          <span className="sh-cat-pic">
            <Box nid="cat-disc" className="sh-disc" />
            {c.arts.map((a) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={a} src={a} alt="" style={{ zIndex: 1 }} />
            ))}
          </span>
          <Text as="span" nid="cat-l">
            {t({ en: c.en, fa: c.fa })}
          </Text>
        </a>
      ))}
    </section>
  );
}

function Brands() {
  const t = useT();
  return (
    <Panel all={false} title={t({ en: "Popular brands", fa: "برندهای محبوب" })} icon={<Icon name="star" nid="ph-i" />}>
      <Rail className="sh-brands" arrows={false}>
        {BRANDS.map((b) => (
          <Box key={b.name.en} nid="brand-tile">
            <div className="sh-brand-mark">
              <Heading as="span" variant="h3" nid="brand-name" style={{ color: b.c }}>
                {t(b.name)}
              </Heading>
            </div>
            <Text as="span" nid="brand-l">
              {t(b.what)}
            </Text>
          </Box>
        ))}
      </Rail>
    </Panel>
  );
}

function Rank() {
  const t = useT();
  const lang = useSiteLang();
  return (
    <Panel all={false} title={t({ en: "Best sellers today", fa: "پرفروش‌های امروز" })} icon={<Icon name="zap" nid="ph-i" />}>
      <div className="sh-rank sh-scroll">
        {pick("coffee mug buds pan honey hat bear cream back candle head shoe").map((p, i) => (
          <a key={p.id} href="/preview/shop/product" style={{ textDecoration: "none" }}>
            <Pic p={p} className="sh-pic sh-rank-pic" />
            <Text nid="rank-nm" style={{ flex: 1 }}>
              <span style={{ display: "inline-block", marginInlineEnd: 8, verticalAlign: 1 }}>
                <Badge nid="rank-n">{lang === "fa" ? faDigits(i + 1) : i + 1}</Badge>
              </span>
              {p[lang].name}
            </Text>
          </a>
        ))}
      </div>
    </Panel>
  );
}

function Footer() {
  const t = useT();
  const cols: Array<[L, L[]]> = [
    [{ en: "About Rasta", fa: "با راستا" }, [{ en: "Our story", fa: "دربارهٔ ما" }, { en: "Sell with us", fa: "فروش در راستا" }, { en: "Careers", fa: "فرصت‌های شغلی" }, { en: "Contact", fa: "تماس با ما" }]],
    [{ en: "Customer care", fa: "خدمات مشتریان" }, [{ en: "Help centre", fa: "پرسش‌های پرتکرار" }, { en: "Returns", fa: "بازگرداندن کالا" }, { en: "Terms", fa: "شرایط استفاده" }, { en: "Privacy", fa: "حریم خصوصی" }]],
    [{ en: "Shopping guide", fa: "راهنمای خرید" }, [{ en: "Placing an order", fa: "ثبت سفارش" }, { en: "Delivery options", fa: "روش‌های ارسال" }, { en: "Ways to pay", fa: "شیوه‌های پرداخت" }, { en: "Pay in instalments", fa: "خرید قسطی" }]],
  ];
  const trust: Array<[IconName, L]> = [
    ["truck", { en: "Fast delivery", fa: "ارسال سریع" }],
    ["wallet", { en: "Pay on delivery", fa: "پرداخت در محل" }],
    ["help", { en: "Support every day", fa: "پشتیبانی هر روز هفته" }],
    ["refresh", { en: "7-day returns", fa: "۷ روز ضمانت بازگشت" }],
    ["shield", { en: "Genuine products", fa: "ضمانت اصل بودن کالا" }],
  ];
  return (
    <Box as="footer" nid="shop-footer" style={{ marginTop: "var(--sh-ft-top, 32px)" }}>
      <Divider />
      <div style={{ maxWidth: 1676, marginInline: "auto", paddingInline: "var(--sh-ft-pad, 16px)" }}>
        <Row justify="space-between" style={{ paddingTop: 32 }}>
          <Logo />
          <Button variant="outline" iconEnd="chevron-up" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            {t({ en: "Back to top", fa: "بازگشت به بالا" })}
          </Button>
        </Row>
        <Row gap={5} wrap style={{ marginTop: 12 }}>
          <Text as="span" nid="ft-tel">
            {t({ en: "Support", fa: "تلفن پشتیبانی" })} <bdi dir="ltr">{t({ en: "+1 555 0100", fa: "۰۲۱-۹۱۰۰ ۰۰۰۰" })}</bdi>
          </Text>
          <span className="sh-desk">
            <VR />
          </span>
          <Text as="span" nid="ft-tel">
            {t({ en: "Every day, 8 am to 10 pm", fa: "هر روز هفته، ۸ صبح تا ۱۰ شب پاسخگوی شما هستیم" })}
          </Text>
        </Row>
        <ul className="sh-trust sh-scroll" style={{ listStyle: "none", margin: 0, paddingInline: 0 }}>
          {trust.map(([ic, l]) => (
            <li key={l.en}>
              <Icon name={ic} nid="trust-i" />
              <Text as="span" nid="trust-l">
                {t(l)}
              </Text>
            </li>
          ))}
        </ul>
        <div className="sh-ftc">
          {cols.map(([h, ls]) => (
            <Stack key={h.en} gap={0}>
              <Text as="h3" nid="ft-h">
                {t(h)}
              </Text>
              <Stack gap={2} style={{ marginTop: 8 }}>
                {ls.map((l) => (
                  <Link key={l.en} nid="ft-a" variant="subtle" href="/preview/shop">
                    {t(l)}
                  </Link>
                ))}
              </Stack>
            </Stack>
          ))}
          <Stack gap={0}>
            <Text as="h3" nid="ft-h">
              {t({ en: "Stay in touch", fa: "همراه ما باشید" })}
            </Text>
            <Row gap={0} justify="space-between" style={{ maxWidth: 330, marginBlock: "12px 20px" }}>
              {(["image", "send", "message", "link"] as IconName[]).map((ic) => (
                <IconButton key={ic} icon={ic} label={ic} nid="soc" />
              ))}
            </Row>
            <Text as="h3" nid="ft-h">
              {t({ en: "Hear about sales first", fa: "از تخفیف‌ها زودتر باخبر شوید" })}
            </Text>
            <Row gap={2} style={{ marginTop: 10 }} align="stretch">
              <div style={{ flex: 1, minWidth: 0 }}>
                <Input variant="filled" size="lg" type="email" label={t({ en: "Email", fa: "ایمیل" })} hideLabel placeholder={t({ en: "Your email", fa: "ایمیل شما" })} />
              </div>
              <Button size="lg" disabled>
                {t({ en: "Join", fa: "ثبت" })}
              </Button>
            </Row>
          </Stack>
        </div>
        <Box variant="inverse" className="sh-app">
          <Box nid="app-ic" style={{ width: 44, height: 44, display: "grid", placeItems: "center" }}>
            <Icon name="cart" />
          </Box>
          <Text as="span" nid="app-t">
            {t({ en: "Get the Rasta app", fa: "اپلیکیشن راستا" })}
          </Text>
          <div className="sh-app-dl">
            <Button nid="app-dl" icon="phone">
              {t({ en: "Android", fa: "نسخهٔ اندروید" })}
            </Button>
            <Button nid="app-dl" icon="phone">
              {t({ en: "iPhone", fa: "نسخهٔ آیفون" })}
            </Button>
          </div>
        </Box>
        <Divider style={{ marginTop: 28 }} />
        <div className="sh-about" style={{ marginTop: 0 }}>
          <div>
            <Text as="h2" nid="about-h">
              {t({ en: "Rasta, easy shopping for the home", fa: "راستا؛ خرید آسان برای خانه" })}
            </Text>
            <div className="sh-more">
              <Stack gap={2}>
                <Text nid="about-p">{t({ en: "Rasta brings thousands of home, kitchen, tech and fashion products from trusted sellers into one place. Compare prices, choose a delivery window and get your order today or tomorrow. If something is not as described, send it back within seven days.", fa: "در راستا هزاران کالای خانه، آشپزخانه، دیجیتال و پوشاک را از فروشنده‌های شناخته‌شده کنار هم می‌بینید، قیمت‌ها را مقایسه می‌کنید و سفارش را همان روز یا فردا تحویل می‌گیرید. اگر کالا با توضیحاتش فرق داشت، تا هفت روز پسش می‌گیریم." })}</Text>
                <Text nid="about-p">{t({ en: "Buying guides, side-by-side comparison and verified reviews help you choose with confidence. If you sell, open your shop for free and send orders with Rasta couriers.", fa: "راهنمای خرید، مقایسهٔ کالاها و نظر خریداران کمک می‌کند با خیال راحت انتخاب کنید. اگر فروشنده‌اید، غرفهٔ خود را رایگان بسازید و سفارش‌ها را با پیک راستا بفرستید." })}</Text>
              </Stack>
            </div>
            <Button variant="link" iconEnd="chevron-down" style={{ marginTop: 8 }}>
              {t({ en: "Show more", fa: "مشاهدهٔ بیشتر" })}
            </Button>
          </div>
          <ul className="sh-seals sh-scroll" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {[
              { en: "Trust seal\ngoes here", fa: "محل نماد\nاعتماد" },
              { en: "Licence\ngoes here", fa: "محل مجوز\nصنفی" },
              { en: "Payment seal\ngoes here", fa: "محل نماد\nپرداخت" },
            ].map((s) => (
              <Box as="li" key={s.en} nid="seal">
                <Icon name="check-circle" nid="seal-i" />
                <Text as="span" nid="seal-l">
                  <Lines s={t(s)} />
                </Text>
              </Box>
            ))}
          </ul>
        </div>
        <Divider />
        <Text nid="cp" style={{ paddingBlock: "28px 32px" }}>
          {t({ en: "© Rasta. All rights reserved.", fa: "همهٔ حقوق این سایت متعلق به فروشگاه راستا است." })}
        </Text>
      </div>
      <Box as="nav" nid="sis" className="sh-sis" aria-label={t({ en: "Rasta services", fa: "سرویس‌های راستا" })}>
        {SIS.map((s, i) => (
          <a key={s.en} href="/preview/shop" style={{ textDecoration: "none", display: "grid" }}>
            <Box nid={i % 3 === 1 ? "sis-cell-l" : "sis-cell"} style={{ display: "grid", placeItems: "center", padding: 4, textAlign: "center" }}>
              {t(s)}
            </Box>
          </a>
        ))}
      </Box>
    </Box>
  );
}

function TabBar() {
  const t = useT();
  const items: Array<[IconName, L, boolean?]> = [
    ["home", { en: "Home", fa: "خانه" }, true],
    ["grid", { en: "Categories", fa: "دسته‌ها" }],
    ["cart", { en: "Cart", fa: "سبد خرید" }],
    ["message", { en: "Help", fa: "پشتیبانی" }],
    ["user", { en: "Account", fa: "حساب من" }],
  ];
  return (
    <Box as="nav" nid="tabbar" className="sh-tabbar sh-mob" aria-label={t({ en: "Tab bar", fa: "نوار پایین" })}>
      {items.map(([ic, l, on]) => (
        <IconButton key={l.en} icon={ic} label={t(l)} nid={on ? "tab-on" : "tab"} size="lg" aria-current={on ? "page" : undefined} />
      ))}
    </Box>
  );
}

export default function ShopSite() {
  const t = useT();
  const lang = useSiteLang();
  return (
    <div className="sh-page-pad" data-shop-lang={lang}>
      <style>{SHOP_LAYOUT_CSS + PAGE_CSS}</style>
      <Strip />
      <Header />
      <main>
        <Hero />
        <Container>
          <Stack gap={6}>
            <Services />
            <Deal />
            <Fast />
            <Tiles />
            <RailPanel title={t({ en: "Pots, pans and plates", fa: "قابلمه، تابه و ظروف" })} sub={t({ en: "Picked for you", fa: "برای شما انتخاب کردیم" })} ids="pot pan plate kettle mug bowl candle vase honey" />
            <Cats />
            <Pair
              items={[
                ["b8", "dark", { en: "Up to *20%* off", fa: "تخفیف تا *۲۰٪*" }, { en: "Weaves, straight\nfrom the workshop", fa: "دستباف‌ها\nمستقیم از کارگاه" }, { en: "Shop", fa: "خرید" }],
                ["b9", "light", { en: "Up to *30%* off", fa: "تخفیف تا *۳۰٪*" }, { en: "Skin care for\ndry weather", fa: "مراقبت پوست\nبرای هوای خشک" }, { en: "Shop", fa: "خرید" }],
              ]}
            />
            <RailPanel title={t({ en: "Headphones, speakers and watches", fa: "هدفون، اسپیکر و ساعت هوشمند" })} sub={t({ en: "Picked for you", fa: "برای شما انتخاب کردیم" })} ids="head buds speaker watch phone laptop back coffee" />
            <RailPanel title={t({ en: "Furniture and decor", fa: "مبلمان و دکوراسیون" })} ids="sofa chair lamp rug vase plant candle bowl" />
            <Pair
              items={[
                ["b10", "light", { en: "Code *HELLO*", fa: "کد *SALAM*" }, { en: "First order?\nDelivery is on us", fa: "سفارش اول؟\nارسال با ما" }, { en: "Start", fa: "شروع خرید" }],
                ["b11", "light", { en: "Voxel, new", fa: "وکسل، نسل تازه" }, { en: "The watch that\nknows your sleep", fa: "ساعتی که\nخوابتان را می‌فهمد" }, { en: "Shop", fa: "خرید" }],
              ]}
            />
            <RailPanel title={t({ en: "Bags, shoes and warm layers", fa: "کیف، کفش و لباس گرم" })} ids="coat bag shoe back hat watch" />
            <Brands />
            <Rank />
          </Stack>
        </Container>
      </main>
      <Footer />
      <TabBar />
      <span className="sh-help sh-desk-grid">
        <Box nid="help-fab" style={{ width: 48, height: 48, display: "grid", placeItems: "center" }}>
          <Icon name="help" />
        </Box>
      </span>
    </div>
  );
}

const PAGE_CSS = `
:root{--sh-strip:36px;--sh-cap:24px;--sh-cap-pad:12px;--sh-gap:8px;--sh-tile-cols:2;--sh-pair-cols:1;--sh-ft-top:32px;--sh-ft-pad:16px;--sh-note-pad:10px 16px 0}
@media (min-width:768px){:root{--sh-strip:60px;--sh-cap:32px;--sh-cap-pad:20px;--sh-gap:16px;--sh-tile-cols:4;--sh-pair-cols:2;--sh-ft-top:60px;--sh-ft-pad:20px;--sh-note-pad:14px 24px 0}}
.sh-grow{flex:1 1 auto!important}@media (min-width:768px){.sh-grow{flex:0 1 500px!important}}
.sh-desk-grid{display:none}@media (min-width:768px){.sh-desk-grid{display:grid}}
`;
