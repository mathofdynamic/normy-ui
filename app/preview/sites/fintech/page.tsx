"use client";

import { useState, type ReactNode } from "react";
import { Avatar, Badge, Box, Button, Card, CardBody, Container, Feature, Grid, Heading, Hero, Link, Media, Quote, Row, Section, Stack, Table, TBody, Td, Text, Th, THead, Tr } from "@/components/normy";
import { Icon } from "@/components/normy/icon";
import { useSiteLang, useT } from "@/components/preview/site-lang";
import { CompareCard, TransferCalc } from "@/components/preview/sites/fintech-calc";
import { dayLabel, fmt, NOW, type Code } from "@/components/preview/sites/fintech-data";
import { QrMark, Rail, RailArrows, SiteFooter, SiteHeader } from "@/components/preview/sites/fintech-parts";
import { RateChart, RatesBoard, StatsTable } from "@/components/preview/sites/fintech-rates";

/* ------------------------------------------------------------------ *
 * Fintech sample site: a money-transfer and multi-currency account home,
 * built section by section after the fintech-design skill's home template
 * (plus its rates board, chart and plan table). Normy components only;
 * every look comes from the active design system ("ledger" by default).
 * ------------------------------------------------------------------ */

const ART = "/sites/fintech";

/** A head: one display line, a sentence, an action. Centred. */
function Head({ title, lead, children, level = "h2" }: { title: string; lead?: string; children?: ReactNode; level?: "h1" | "h2" }) {
  return (
    <Stack gap={5} align="center" style={{ textAlign: "center" }}>
      <Heading variant={level} as="h2">
        {title}
      </Heading>
      {lead ? <Text variant="lead">{lead}</Text> : null}
      {children ? (
        <Row gap={6} justify="center" wrap style={{ marginTop: "var(--n-space-2)" }}>
          {children}
        </Row>
      ) : null}
    </Stack>
  );
}

function Sup({ n }: { n: number }) {
  const lang = useSiteLang();
  return <sup>{lang === "fa" ? fmt(n, 0, "fa") : n}</sup>;
}

export default function FintechSite() {
  const t = useT();
  const lang = useSiteLang();
  const fa = lang === "fa";
  const [from, setFrom] = useState<Code>(fa ? "IRT" : "USD");
  const [to, setTo] = useState<Code>(fa ? "USD" : "EUR");
  const months = fa ? ["مرداد", "شهریور", "مهر", "آبان", "آذر"] : ["Aug", "Sep", "Oct", "Nov", "Dec"];
  const n = (v: number) => fmt(v, 0, lang);

  return (
    <Box nid={fa ? "site-fa" : "site-en"} id="top">
      <SiteHeader />
      <main>
        {/* Promise: two lines, one sentence, one main action and one quiet one. */}
        <Hero
          nid="fin-hero"
          variant="centered"
          title={
            <>
              {t({ en: "Send money abroad", fa: "انتقال پول به هر کشور" })}
              <br />
              {t({ en: "at the real rate", fa: "با نرخ واقعی بازار" })}
            </>
          }
          lead={
            <>
              {t({ en: "Hold, send and spend 7 currencies from one account.", fa: "هفت ارز را در یک حساب نگه دارید، بفرستید و خرج کنید." })}
              <Sup n={1} />
            </>
          }
          actions={
            <>
              <Button size="md" href="#app">
                {t({ en: "Open an account in minutes", fa: "حساب باز کنید، در چند دقیقه" })}
              </Button>
              <Button size="md" variant="soft" href="#rates">
                {t({ en: "See today's rates", fa: "نرخ‌های امروز" })}
              </Button>
            </>
          }
        />

        {/* The product at once: three panels, the transfer calculator in the middle. */}
        <Section size="sm" nid="fin-trio" id="calc" style={{ paddingTop: 0 }}>
          <Container variant="wide">
            <Grid cols={{ base: 1, lg: "minmax(0, 1fr) minmax(0, 1.37fr) minmax(0, 1fr)" }} gap={7} align="start">
              <Box variant="accent" nid="deep" size="md" style={{ minHeight: "clamp(400px, 44vw, 632px)", display: "flex", flexDirection: "column" }}>
                <Stack gap={4}>
                  <Heading variant="h5" as="h2">
                    {t({ en: "One card, seven currencies", fa: "یک کارت، هفت ارز" })}
                  </Heading>
                  <Text variant="muted">
                    {t({ en: "Pay in shops and online abroad. We convert at the moment you pay.", fa: "در فروشگاه‌ها و خریدهای اینترنتی خارج از کشور پرداخت کنید؛ تبدیل همان لحظه انجام می‌شود." })}
                    <br />
                    <Link href="#plans">{t({ en: "How the card works", fa: "کارت چطور کار می‌کند" })}</Link>
                  </Text>
                </Stack>
                <Media nid="obj" src={`${ART}/cards.webp`} alt="" ratio="1 / 1" style={{ marginTop: "auto", width: "92%", alignSelf: "center" }} />
              </Box>

              <Box variant="accent" nid="ink" style={{ overflow: "hidden" }}>
                <Box size="md">
                  <Stack gap={4}>
                    <Heading variant="h5" as="h2">
                      {t({ en: "The whole cost, before you send", fa: "کل هزینه، پیش از ارسال" })}
                    </Heading>
                    <Text variant="muted">
                      {t({ en: "The rate, the fee and the final amount, on one screen.", fa: "نرخ، کارمزد و مبلغ نهایی، همه در یک صفحه." })}
                      <Sup n={2} />
                    </Text>
                  </Stack>
                </Box>
                <Box style={{ position: "relative", paddingBottom: 16 }}>
                  <Media variant="bleed" src={`${ART}/paint-strip.webp`} alt="" style={{ position: "absolute", insetInline: 0, bottom: 0, height: 120, aspectRatio: "auto" }} />
                  <Box style={{ position: "relative" }}>
                    <TransferCalc from={from} setFrom={setFrom} to={to} setTo={setTo} />
                  </Box>
                </Box>
              </Box>

              <Box variant="accent" nid="pop" size="md" style={{ minHeight: "clamp(400px, 44vw, 632px)", display: "flex", flexDirection: "column" }}>
                <Stack gap={4}>
                  <Heading variant="h5" as="h2">
                    {t({ en: "Put a little aside each month", fa: "هر ماه کمی کنار بگذارید" })}
                  </Heading>
                  <Text variant="muted">
                    {t({ en: "Choose an amount and a day once, then stop thinking about it.", fa: "مبلغ و روزش را یک بار تعیین کنید و دیگر به آن فکر نکنید." })}
                    <br />
                    <Link href="#plans">{t({ en: "Start a savings jar", fa: "شروع پس‌انداز" })}</Link>
                  </Text>
                </Stack>
                <Grid cols={5} gap={1} align="end" style={{ marginTop: "auto", paddingTop: 40 }} aria-hidden>
                  {[40, 34, 52, 68, 94].map((h, i) => (
                    <Stack key={i} gap={3} align="center">
                      <Box variant="sunken" nid="col" style={{ height: 250, width: "100%", display: "flex", alignItems: "flex-end" }}>
                        <Box variant="inverse" nid="col-fill" style={{ height: `${h}%`, width: "100%", display: "grid", justifyItems: "center", alignContent: "start", paddingTop: 18 }}>
                          {i === 4 ? <Icon name="arrow-up" /> : null}
                        </Box>
                      </Box>
                      <Text variant="small" as="span">
                        {months[i]}
                      </Text>
                    </Stack>
                  ))}
                </Grid>
              </Box>
            </Grid>
          </Container>
        </Section>

        {/* Honest comparison on an accent sheet. Providers are samples. */}
        <Section size="lg" nid="fin-compare">
          <Container variant="wide">
            <Box variant="accent" size="xl">
              <Stack gap={12}>
                <Head
                  title={t({ en: "Compare the full cost of a transfer", fa: "پیش از ارسال، مقایسه کنید" })}
                  lead={t({ en: "Part of the cost often hides in the exchange rate. Here the fee and the rate sit side by side.", fa: "بخشی از هزینه معمولاً در نرخ تبدیل پنهان می‌ماند. این‌جا کارمزد و نرخ کنار هم دیده می‌شوند." })}
                >
                  <Button variant="ink" href="#calc">
                    {t({ en: "Start a transfer", fa: "شروع انتقال" })}
                  </Button>
                  <Link href="#notes">
                    {t({ en: "How we compare", fa: "روش مقایسه" })}
                    <Sup n={3} />
                  </Link>
                </Head>
                <Box style={{ maxWidth: 1092, width: "100%", marginInline: "auto" }}>
                  <CompareCard />
                </Box>
                <Text variant="caption" style={{ textAlign: "center" }}>
                  {t({ en: "Total cost = the fee plus the gap between the offered rate and the mid-market rate.", fa: "هزینهٔ کل = کارمزد + فاصلهٔ نرخ پیشنهادی با نرخ میانگین بازار." })}
                </Text>
              </Stack>
            </Box>
          </Container>
        </Section>

        {/* Three quiet facts with evidence. */}
        <Section nid="fin-facts">
          <Container>
            <Stack gap={14}>
              <Heading variant="h3" as="h2" style={{ textAlign: "center" }}>
                {t({ en: "What you can count on", fa: "چیزهایی که می‌شود رویشان حساب کرد" })}
              </Heading>
              <Grid cols={{ base: 1, md: 3 }} gap={7}>
                <Feature icon="star" title={t({ en: "4.6 average from 9,800 app reviews (sample)", fa: "میانگین ۴٫۶ از ۹٬۸۰۰ نظر کاربران اپ (نمونه)" })} />
                <Feature icon="phone" title={t({ en: "A person answers, 8 to 22, every day", fa: "هر روز از ۸ تا ۲۲ یک آدم جواب می‌دهد" })} />
                <Feature icon="clock" title={t({ en: "Most transfers arrive within a working day (sample)", fa: "بیشتر انتقال‌ها ظرف یک روز کاری می‌رسند (نمونه)" })} />
              </Grid>
            </Stack>
          </Container>
        </Section>

        {/* One big scene with one floating pill. */}
        <Section size="sm" nid="fin-scene">
          <Container variant="wide">
            <Media src={`${ART}/scene-desk.webp`} alt={t({ en: "A laptop and a mug on a desk at home", fa: "لپ‌تاپ و لیوان روی میز کار در خانه" })} style={{ height: "clamp(440px, 55vw, 790px)", aspectRatio: "auto" }}>
              <Row justify="center" style={{ position: "absolute", insetInline: 16, top: "55%" }}>
                <Box nid="pill">
                  <Row gap={4}>
                    <Box nid="dot">
                      <Icon name="refresh" />
                    </Box>
                    <span>{t({ en: "Rent in Hamburg, 1,200 EUR", fa: "اجارهٔ خانه در هامبورگ، ۱٬۲۰۰ یورو" })}</span>
                  </Row>
                </Box>
              </Row>
            </Media>
          </Container>
        </Section>

        {/* Who it is for: a rail that runs off the edge. */}
        <Section nid="fin-rail">
          <Rail
            label={t({ en: "Ways to use the account", fa: "کاربردهای حساب" })}
            controls={(prev, next) => (
              <Container>
                <Head title={t({ en: "Built around the way you spend", fa: "برای هر جور خرجی" })} lead={t({ en: "Different months need different money. Start with the one that sounds like yours.", fa: "هر ماه خرج خودش را دارد. از همانی شروع کنید که به زندگی شما نزدیک‌تر است." })}>
                  <RailArrows prev={prev} next={next} />
                </Head>
              </Container>
            )}
          >
            {[
              { img: "tile-home", en: ["Moving abroad", "Deposit, first rent and a bank card in a new city."], fa: ["مهاجرت و اسباب‌کشی", "ودیعه، اجارهٔ اول و کارت بانکی تازه در شهر جدید."] },
              { img: "tile-market", en: ["The daily shop", "Tap, pay and see the price in your own currency."], fa: ["خرید روزمره", "پرداخت کنید و مبلغ را همان لحظه به ارز خودتان ببینید."] },
              { img: "tile-travel", en: ["Travelling", "Fix the rate before the trip and stop doing sums at the till."], fa: ["سفر", "نرخ را پیش از سفر ثابت کنید و سر صندوق حساب‌وکتاب نکنید."] },
              { img: "tile-shop", en: ["Small shops", "Take card payments from abroad and settle the next morning."], fa: ["فروشگاه‌های کوچک", "پرداخت کارتی مشتری خارجی را بگیرید و فردا صبح تسویه کنید."] },
            ].map((tile) => (
              <Stack key={tile.img} gap={0} style={{ scrollSnapAlign: "start" }}>
                <Media src={`${ART}/${tile.img}.webp`} alt="" ratio="1 / 1" />
                <Stack gap={4} style={{ marginTop: 36 }}>
                  <Heading variant="h4" as="h3">
                    {tile[lang][0]}
                  </Heading>
                  <Text variant="lead">{tile[lang][1]}</Text>
                  <Text variant="small">
                    <Link href="#calc">{t({ en: "Find out more", fa: "بیشتر بدانید" })}</Link>
                  </Text>
                </Stack>
              </Stack>
            ))}
          </Rail>
          <Row justify="center" style={{ marginTop: 56 }}>
            <Button href="#app" variant="ink">
              {t({ en: "Explore the account", fa: "حساب را ببینید" })}
            </Button>
          </Row>
        </Section>

        {/* The price now: rates board with search, filters, sort and a watch list. */}
        <Section nid="fin-rates" id="rates">
          <Container>
            <Stack gap={12}>
              <Stack gap={4} align="center" style={{ textAlign: "center" }}>
                <Heading variant="h2">{t({ en: "Prices at a glance", fa: "قیمت‌ها در یک نگاه" })}</Heading>
                <Text variant="lead">
                  {t({ en: "Prices in toman. Updated ", fa: "قیمت‌ها به تومان. به‌روزرسانی: " })}
                  {dayLabel(NOW, lang, true)}
                  {t({ en: ", 11:20 ", fa: "، ساعت ۱۱:۲۰ " })}
                  <Badge>{t({ en: "Sample data", fa: "داده‌های نمونه" })}</Badge>
                </Text>
              </Stack>
              <RatesBoard
                onConvert={(c) => {
                  setFrom(c);
                  setTo(c === "IRT" ? "USD" : "IRT");
                }}
              />
            </Stack>
          </Container>
        </Section>

        {/* Chart with ranges, then the 30 and 90 day figures, on the neutral floor. */}
        <Section variant="muted" size="lg" nid="fin-chart" id="chart">
          <Container>
            <Stack gap={12}>
              <Head title={t({ en: "How the dollar moved", fa: "مسیر قیمت دلار" })} lead={t({ en: "A chart shows where the price has been, not where it goes next.", fa: "نمودار نشان می‌دهد قیمت کجا بوده، نه این‌که فردا کجا می‌رود." })} />
              <Box style={{ maxWidth: 1100, width: "100%", marginInline: "auto" }}>
                <RateChart />
              </Box>
              <Grid cols={{ base: 1, lg: 2 }} gap={14} align="center" style={{ maxWidth: 1100, width: "100%", marginInline: "auto" }}>
                <StatsTable />
                <Stack gap={5} align="flex-start">
                  <Heading variant="h2" as="h3">
                    {t({ en: "The last 30 and 90 days", fa: "۳۰ و ۹۰ روز گذشته" })}
                  </Heading>
                  <Text variant="muted">
                    {t({ en: "Use the highest and lowest to judge today's price, not to guess tomorrow's. ", fa: "بیشترین و کمترین قیمت برای سنجیدن قیمت امروز است، نه پیش‌بینی فردا. " })}
                    <Badge>{t({ en: "Sample history", fa: "سابقهٔ نمونه" })}</Badge>
                  </Text>
                  <Button href="#app">{t({ en: "Get an alert on this rate", fa: "هشدار این نرخ را بگیرید" })}</Button>
                </Stack>
              </Grid>
            </Stack>
          </Container>
        </Section>

        {/* What it costs: plans side by side. */}
        <Section size="lg" nid="fin-plans" id="plans">
          <Container>
            <Stack gap={12}>
              <Head title={t({ en: "Three accounts, side by side", fa: "سه حساب، کنار هم" })} lead={t({ en: "Start on Everyday and switch whenever you like, from the next day.", fa: "با حساب روزمره شروع کنید و هر وقت خواستید، از روز بعد عوضش کنید." })} />
              <Stack gap={4}>
                <Table label={t({ en: "Accounts compared", fa: "مقایسهٔ حساب‌ها" })}>
                  <THead>
                    <Tr>
                      <Th>{t({ en: "Account", fa: "حساب" })}</Th>
                      <Th>{t({ en: "Everyday", fa: "روزمره" })}</Th>
                      <Th>
                        <Row gap={2} as="span">
                          {t({ en: "Plus", fa: "پلاس" })}
                          <Badge variant="accent">{t({ en: "Most chosen", fa: "پرطرفدار" })}</Badge>
                        </Row>
                      </Th>
                      <Th>{t({ en: "Business", fa: "کسب‌وکار" })}</Th>
                    </Tr>
                  </THead>
                  <TBody>
                    {(
                      [
                        [t({ en: "Monthly price", fa: "هزینهٔ ماهانه" }), t({ en: "Free", fa: "رایگان" }), `${n(190000)} ${t({ en: "toman", fa: "تومان" })}`, `${n(490000)} ${t({ en: "toman", fa: "تومان" })}`],
                        [t({ en: "Transfer fee", fa: "کارمزد انتقال" }), fa ? "۰٫۴٪" : "0.4%", fa ? "۰٫۳٪" : "0.3%", fa ? "۰٫۲۵٪" : "0.25%"],
                        [t({ en: "Fixed part of each transfer", fa: "بخش ثابت هر انتقال" }), `${n(60000)} ${t({ en: "toman", fa: "تومان" })}`, `${n(40000)} ${t({ en: "toman", fa: "تومان" })}`, `${n(30000)} ${t({ en: "toman", fa: "تومان" })}`],
                        [t({ en: "Currencies you can hold", fa: "ارزهای قابل نگهداری" }), n(3), n(7), n(7)],
                        [t({ en: "Cash withdrawals a month", fa: "برداشت نقدی در ماه" }), t({ en: "2 free", fa: "۲ بار رایگان" }), t({ en: "10 free", fa: "۱۰ بار رایگان" }), t({ en: "Unlimited", fa: "نامحدود" })],
                        [t({ en: "Rate alerts", fa: "هشدار نرخ" }), "–", "check", "check"],
                        [t({ en: "Cards for the team", fa: "کارت برای همکاران" }), "–", "–", t({ en: "Up to 20", fa: "تا ۲۰ کارت" })],
                        [t({ en: "Support", fa: "پشتیبانی" }), t({ en: "Chat", fa: "گفتگو" }), t({ en: "Chat and phone", fa: "گفتگو و تلفن" }), t({ en: "A named contact", fa: "کارشناس اختصاصی" })],
                      ] as string[][]
                    ).map((row) => (
                      <Tr key={row[0]}>
                        {row.map((c, i) => (
                          <Td key={i}>
                            {i === 0 ? (
                              <Text variant="strong" as="span">
                                {c}
                              </Text>
                            ) : c === "check" ? (
                              <Icon name="check" label={t({ en: "Included", fa: "دارد" })} />
                            ) : (
                              c
                            )}
                          </Td>
                        ))}
                      </Tr>
                    ))}
                    <Tr>
                      <Td />
                      {[0, 1, 2].map((i) => (
                        <Td key={i}>
                          <Button size="sm" variant={i === 1 ? "solid" : "soft"} href="#app">
                            {t({ en: "Choose", fa: "انتخاب" })}
                          </Button>
                        </Td>
                      ))}
                    </Tr>
                  </TBody>
                </Table>
                <Text variant="caption" style={{ textAlign: "center" }}>
                  {t({ en: "Sample plans and prices", fa: "حساب‌ها و قیمت‌ها نمونه‌اند" })}
                </Text>
              </Stack>
            </Stack>
          </Container>
        </Section>

        {/* Safety: what really happens to the money. */}
        <Section nid="fin-safety" id="safety">
          <Container>
            <Stack gap={12}>
              <Head title={t({ en: "Your money, kept apart and watched", fa: "پولتان جدا و زیر نظر است" })} lead={t({ en: "What happens behind every payment, in three short lines.", fa: "پشت هر پرداخت سه اتفاق می‌افتد، چه ببینید چه نبینید." })}>
                <Button variant="ink" href="#notes">
                  {t({ en: "How we protect accounts", fa: "امنیت حساب‌ها" })}
                </Button>
              </Head>
              <Grid cols={{ base: 1, md: 3 }} gap={7}>
                <Stack gap={4}>
                  <Box nid="halo" variant="accent" style={{ aspectRatio: "1", display: "grid", placeItems: "center" }}>
                    <Icon name="lock" />
                  </Box>
                  <Heading variant="h5" as="h3" style={{ marginTop: 20 }}>
                    {t({ en: "Held in a separate account", fa: "در حسابی جدا" })}
                  </Heading>
                  <Text variant="muted">
                    {t({ en: "Balances sit at a partner bank, apart from our own money.", fa: "موجودی‌ها نزد بانک همکار و جدا از پول خود شرکت نگهداری می‌شوند." })}
                    <Sup n={3} />
                  </Text>
                </Stack>
                <Stack gap={4}>
                  <Box nid="pop" variant="accent" style={{ aspectRatio: "1", display: "grid", placeItems: "center" }}>
                    <Box nid="capsule" variant="sunken" style={{ width: "79%" }}>
                      <Row gap={5}>
                        <Icon name="shield" />
                        <Heading variant="h2" as="span" dir="ltr">
                          ••• 482
                        </Heading>
                      </Row>
                    </Box>
                  </Box>
                  <Heading variant="h5" as="h3" style={{ marginTop: 20 }}>
                    {t({ en: "Two checks to sign in", fa: "ورود در دو مرحله" })}
                  </Heading>
                  <Text variant="muted">{t({ en: "A one-time code and your face or finger, on every new phone.", fa: "کد یک‌بارمصرف و چهره یا اثر انگشت، روی هر گوشی تازه." })}</Text>
                </Stack>
                <Stack gap={4}>
                  <Media src={`${ART}/tile-shop-warm.webp`} alt={t({ en: "A card reader and a bank card on a counter", fa: "کارت‌خوان و کارت بانکی روی پیشخوان" })} ratio="1 / 1" />
                  <Heading variant="h5" as="h3" style={{ marginTop: 20 }}>
                    {t({ en: "Odd payments wait", fa: "پرداخت مشکوک می‌ایستد" })}
                  </Heading>
                  <Text variant="muted">{t({ en: "We hold the payment and ask you first.", fa: "پرداخت را نگه می‌داریم و اول از خودتان می‌پرسیم." })}</Text>
                </Stack>
              </Grid>
            </Stack>
          </Container>
        </Section>

        {/* Voices: big title beside a rail of solid cards. Samples. */}
        <Section nid="fin-voices">
          <Rail
            label={t({ en: "Customer reviews", fa: "نظر مشتری‌ها" })}
            controls={(prev, next) => (
              <Container>
                <Row gap={8} justify="space-between" align="flex-end" wrap>
                  <Heading variant="h1" as="h2">
                    {t({ en: "Heard from customers", fa: "از زبان مشتری‌ها" })}
                  </Heading>
                  <Stack gap={3} align="flex-end">
                    <RailArrows prev={prev} next={next} size="lg" />
                    <Text variant="caption">{t({ en: "Sample reviews", fa: "نظرهای نمونه" })}</Text>
                  </Stack>
                </Row>
              </Container>
            )}
          >
            {[
              { v: "accent", nid: undefined, who: { en: "Parisa", fa: "پریسا" }, q: { en: "My daughter studies in Toronto. Every month I used to call three exchange offices and still guess the fee. Now I type the amount, see what she gets in dollars, and send it before my tea gets cold.", fa: "دخترم در تورنتو درس می‌خواند. قبلاً هر ماه به سه صرافی زنگ می‌زدم و باز هم کارمزد را حدس می‌زدم. حالا مبلغ را می‌نویسم، می‌بینم دقیقاً چند دلار به دستش می‌رسد و پیش از آن‌که چایم سرد شود، پول رفته است." } },
              { v: "accent", nid: "deep", who: { en: "Kian", fa: "کیان" }, q: { en: "I sell handmade rugs to buyers in Istanbul. The lira moves every week, so I check the board in the morning and decide when to change. The fee is the same number I saw on the screen.", fa: "فرش دست‌باف به خریدارهای استانبول می‌فروشم. لیر هر هفته بالا و پایین می‌رود؛ صبح‌ها جدول را نگاه می‌کنم و تصمیم می‌گیرم کی تبدیل کنم. کارمزد هم همان عددی است که روی صفحه دیده‌ام." } },
              { v: "accent", nid: "pop", who: { en: "Nasrin", fa: "نسرین" }, q: { en: "My card was declined at a pharmacy in Dubai at ten at night. I called, a real person answered, and she stayed on the line until the payment went through.", fa: "ساعت ده شب کارتم در داروخانه‌ای در دبی رد شد. زنگ زدم، یک آدم واقعی جواب داد و تا وقتی پرداخت انجام نشد پشت خط ماند." } },
              { v: "accent", nid: undefined, who: { en: "Omid", fa: "امید" }, q: { en: "We split the deposit for a flat in Hamburg between four friends in three cities. Each of us sent our share in toman, and the landlord got one clean amount in euros.", fa: "ودیعهٔ آپارتمان هامبورگ را بین چهار دوست در سه شهر تقسیم کردیم. هر کدام سهمش را به تومان فرستاد و صاحب‌خانه یک مبلغ یکجا به یورو گرفت." } },
            ].map((c) => (
              <Box key={c.who.en} variant={c.v} nid={c.nid} size="md" style={{ scrollSnapAlign: "start", minHeight: 460, display: "flex", flexDirection: "column", gap: 28 }}>
                <Avatar size="lg" name={c.who[lang]} />
                <Quote nid="voice" style={{ flex: 1 }} cite={<Badge variant="inverse" nid="who">{c.who[lang]}</Badge>}>
                  {c.q[lang]}
                </Quote>
              </Box>
            ))}
          </Rail>
        </Section>

        {/* Belief: one painted object standing on an accent sheet. */}
        <Section size="lg" nid="fin-crown">
          <Container variant="wide">
            <Box variant="accent" size="xl" style={{ marginTop: 120, textAlign: "center", overflow: "visible" }}>
              <Stack gap={6} align="center">
                <Media nid="obj" src={`${ART}/globe.webp`} alt="" ratio="1 / 1" style={{ width: 300, marginTop: -200 }} />
                <Heading variant="display" as="h2">
                  {t({ en: "Fees you can check", fa: "کارمزدی که بشود سنجید" })}
                </Heading>
                <Text variant="lead" style={{ fontWeight: 600 }}>
                  {t({ en: "Every quarter we publish what a transfer costs us, and we lower our fee when that number falls.", fa: "هر سه ماه هزینهٔ واقعی هر انتقال را برای خودمان منتشر می‌کنیم و وقتی کمتر شد، کارمزد را پایین می‌آوریم." })}
                </Text>
                <Button variant="ink" href="#notes">
                  {t({ en: "Read the cost report", fa: "گزارش هزینه را بخوانید" })}
                </Button>
              </Stack>
            </Box>
          </Container>
        </Section>

        {/* Closing action on a painted band: the app. The code is a dummy. */}
        <Section size="sm" nid="fin-app" id="app" style={{ paddingBottom: 0 }}>
          <Box style={{ position: "relative", display: "grid", placeItems: "center", paddingBlock: 112, paddingInline: "var(--n-size-gutter)" }}>
            <Media variant="bleed" src={`${ART}/paint-band.webp`} alt="" style={{ position: "absolute", inset: 0, height: "100%", aspectRatio: "auto" }} />
            <Card variant="outline" style={{ position: "relative", width: "100%", maxWidth: 1252 }}>
              <CardBody>
                <Stack gap={10} align="center" style={{ paddingBlock: 56, textAlign: "center" }}>
                  <Heading variant="h1" as="h2">
                    {t({ en: "Your account", fa: "حسابتان" })}
                    <br />
                    {t({ en: "in your pocket", fa: "همیشه همراه شما" })}
                  </Heading>
                  <Box variant="surface" size="sm" style={{ boxShadow: "none" }}>
                    <Card variant="sunk" size="sm">
                      <CardBody>
                        <Row gap={5}>
                          <Text variant="small" style={{ maxWidth: 120 }}>
                            {t({ en: "Scan to get the app", fa: "برای نصب اپ اسکن کنید" })}
                          </Text>
                          <QrMark label={t({ en: "QR code for the app (sample)", fa: "کد QR اپ (نمونه)" })} />
                        </Row>
                      </CardBody>
                    </Card>
                  </Box>
                </Stack>
              </CardBody>
            </Card>
          </Box>
        </Section>

        {/* Conditions behind every claim, numbered like the marks above. */}
        <Section variant="muted" nid="fin-notes" id="notes" style={{ paddingBottom: 0 }}>
          <Container>
            <Box variant="surface" size="lg">
              <Stack gap={4}>
                {[
                  t({ en: "Currencies and services depend on where you live and on identity checks.", fa: "ارزها و خدمات به محل زندگی و احراز هویت شما بستگی دارد." }),
                  t({ en: "Rates on this page are samples. The rate that counts is the one on the confirmation screen.", fa: "نرخ‌های این صفحه نمونه‌اند. نرخ معتبر همان است که در صفحهٔ تأیید می‌بینید." }),
                  t({ en: "Funds are held at [bank] and covered by [protection]. Comparison made on [date] from [sources].", fa: "پول مشتریان نزد [بانک] نگهداری می‌شود و [نوع حمایت] شامل آن است. مقایسه در تاریخ [تاریخ] و از [منبع‌ها] انجام شده است." }),
                ].map((note, i) => (
                  <Text key={i} variant="small">
                    <Text as="b" variant="strong">
                      {fa ? fmt(i + 1, 0, "fa") : i + 1}
                    </Text>{" "}
                    {note}
                  </Text>
                ))}
              </Stack>
            </Box>
          </Container>
        </Section>
      </main>
      <SiteFooter />
    </Box>
  );
}
