"use client";

import { useSearchParams } from "next/navigation";
import { useState, type CSSProperties, type ReactNode } from "react";
import {
  Accordion,
  Alert,
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  CardHeader,
  Chip,
  Container,
  DataList,
  Footer,
  Grid,
  Heading,
  Icon,
  Link,
  Media,
  Navbar,
  Quote,
  Row,
  Section,
  Stack,
  Stat,
  Tabs,
  Text,
  Hero,
} from "@/components/normy";
import { faDigits, useSiteLang, useT } from "@/components/preview/site-lang";
import { ART, DOCTORS, FA_IMG, clock, freeTimes, openDays } from "./clinic-data";

/* ------------------------------------------------------------------ *
 * Clinic home, section by section after the clinic-design skill's
 * template-home.html (family clinic recipe), plus doctors with free
 * times and the two locations. Layout only: every look comes from the
 * active design system (the "care" preset is the native one).
 * ------------------------------------------------------------------ */

type L = { en: string; fa: string };

/** Absolutely placed decorative piece (layout only). */
const at = (pos: CSSProperties, width: number | string): CSSProperties => ({ position: "absolute", width, pointerEvents: "none", ...pos });

function Art({ name, ratio, style, alt = "" }: { name: string; ratio?: string; style?: CSSProperties; alt?: string }) {
  return <Media variant="art" src={ART(name)} alt={alt} ratio={ratio} style={style} />;
}

/** Round face of a stand-in; shrinks on phones like the skill's floating pieces. */
function Face({ img, size, style }: { img: string; size: number; style?: CSSProperties }) {
  const s = `clamp(${Math.round(size * 0.5)}px, ${(size / 14.4).toFixed(2)}vw, ${size}px)`;
  return <Avatar size="xl" name="" src={ART(`${img}-face`)} aria-hidden style={{ ...style, width: s, height: s }} />;
}

export function ClinicHome() {
  const t = useT();
  const lang = useSiteLang();
  const fa = lang === "fa";
  const n = (s: string | number) => (fa ? faDigits(s) : String(s));
  const phone = fa ? "۰۲۱-۵۵۵۵ ۰۱۴۲" : "555 0142";
  const chevron = fa ? "chevron-left" : "chevron-right";

  const params = useSearchParams();
  const otherLang = (() => {
    const q = new URLSearchParams(params.toString());
    if (fa) q.delete("lang");
    else q.set("lang", "fa");
    return `?${q.toString()}`;
  })();

  const [bigText, setBigText] = useState(false);
  const toggleText = () => {
    const next = !bigText;
    setBigText(next);
    document.documentElement.style.fontSize = next ? "118.75%" : "";
  };

  /* ---------- data ---------- */
  const nav = [
    { label: t({ en: "Services", fa: "خدمات" }), href: "#services" },
    { label: t({ en: "Doctors", fa: "پزشک‌ها" }), href: "#doctors" },
    { label: t({ en: "Our team", fa: "تیم ما" }), href: "#promises" },
    { label: t({ en: "Locations and hours", fa: "نشانی و ساعت کار" }), href: "#locations" },
    { label: t({ en: "Prices", fa: "تعرفه‌ها" }), href: "#insurance" },
  ];

  const doors: Array<[L, string]> = [
    [{ en: "I feel unwell", fa: "حالم خوب نیست" }, "a-stetho"],
    [{ en: "My child needs a doctor", fa: "بچه‌ام باید ویزیت شود" }, "a-kite"],
    [{ en: "My tooth hurts", fa: "دندانم درد می‌کند" }, "a-tooth"],
    [{ en: "I need an eye test", fa: "معاینهٔ چشم می‌خواهم" }, "a-glasses"],
    [{ en: "Back or knee pain", fa: "کمردرد یا زانودرد دارم" }, "a-joint"],
    [{ en: "Change my visit", fa: "نوبتم را تغییر بدهم" }, "a-calendar"],
  ];

  const panels: Array<{ v: string; key: string; tab: L; art: string; title: L; text: L; cta: L; btn: string }> = [
    { v: "pink", key: "visits", tab: { en: "Clear visits", fa: "ویزیت روشن" }, art: "s-talk", title: { en: "One visit, one plan", fa: "یک ویزیت، یک برنامه" }, text: { en: "Your doctor explains what was found, what the options are and what happens next. You leave with it on paper.", fa: "پزشک می‌گوید چه دیده، چه راه‌هایی هست و قدم بعدی چیست. همه را روی کاغذ هم به شما می‌دهیم." }, cta: { en: "How a visit works", fa: "ویزیت چطور پیش می‌رود" }, btn: "ink" },
    { v: "inverse", key: "kids", tab: { en: "For children", fa: "برای بچه‌ها" }, art: "s-play", title: { en: "Children are welcome", fa: "بچه‌ها اینجا راحت‌اند" }, text: { en: "A play corner, short waits and doctors who talk to the child first.", fa: "گوشهٔ بازی، انتظار کوتاه و پزشکی که اول با خود بچه حرف می‌زند." }, cta: { en: "Children’s doctors", fa: "پزشک‌های کودکان" }, btn: "soft" },
    { v: "blue", key: "long", tab: { en: "Long-term care", fa: "مراقبت طولانی" }, art: "s-care", title: { en: "Long-term care", fa: "کنار شما، در درازمدت" }, text: { en: "Blood pressure, diabetes, asthma: the same doctor follows you, and reminds you when a check is due.", fa: "فشار خون، دیابت، آسم: همان پزشک پیگیر شماست و وقت چکاپ بعدی را یادتان می‌اندازد." }, cta: { en: "Family doctors", fa: "پزشک‌های خانواده" }, btn: "soft" },
    { v: "field", key: "near", tab: { en: "Near you", fa: "نزدیک شما" }, art: "s-map", title: { en: "Two places, one record", fa: "دو شعبه، یک پرونده" }, text: { en: "Visit whichever clinic is closer. Your doctor sees the same record in both.", fa: "به هر شعبه که نزدیک‌تر است بیایید. پرونده‌تان در هر دو یکی است." }, cta: { en: "Find a clinic", fa: "پیدا کردن شعبه" }, btn: "ink" },
  ];

  const promises: Array<[L, L]> = [
    [{ en: "You know the price before treatment starts. If something changes, we stop and ask.", fa: "پیش از شروع درمان هزینه را می‌دانید. اگر چیزی عوض شود، دست نگه می‌داریم و از خودتان می‌پرسیم." }, { en: "Our promise about money", fa: "قول ما دربارهٔ هزینه" }],
    [{ en: "We call you if the doctor is running late, so you can wait at home and not in a chair.", fa: "اگر پزشک دیرتر برسد خبرتان می‌کنیم تا در خانه منتظر بمانید، نه روی صندلی سالن." }, { en: "Our promise about time", fa: "قول ما دربارهٔ وقت" }],
    [{ en: "Ask the same question twice. We will answer it twice, in words that make sense.", fa: "یک سؤال را دو بار بپرسید. دو بار جواب می‌دهیم، با زبانی که روشن باشد." }, { en: "Our promise about listening", fa: "قول ما دربارهٔ شنیدن" }],
  ];

  const groups: Array<[string, L, string | null]> = [
    ["*", { en: "All", fa: "همه" }, null],
    ["kids", { en: "Children", fa: "کودکان" }, "a-kite"],
    ["adult", { en: "Adults", fa: "بزرگسالان" }, "a-stetho"],
    ["senior", { en: "60 and older", fa: "۶۰ سال به بالا" }, "a-clock"],
  ];
  const services: Array<{ v: string; art: string; k: string; title: L; text: L }> = [
    { v: "orange", art: "s-kids", k: "kids", title: { en: "Children", fa: "کودکان" }, text: { en: "Check-ups, vaccines and sick days", fa: "چکاپ، واکسن و روزهای بیماری" } },
    { v: "inverse", art: "s-eye", k: "adult kids", title: { en: "Eyes", fa: "چشم" }, text: { en: "Eye tests, dry eyes, children’s sight", fa: "معاینهٔ چشم، خشکی چشم، بینایی کودکان" } },
    { v: "blue", art: "s-tooth", k: "adult kids", title: { en: "Teeth and gums", fa: "دندان و لثه" }, text: { en: "Cleaning, fillings and calm first visits", fa: "جرم‌گیری، ترمیم و اولین ویزیت آرام" } },
    { v: "green", art: "s-move", k: "adult senior", title: { en: "Physiotherapy", fa: "فیزیوتراپی" }, text: { en: "Back, knee and recovery after surgery", fa: "کمر، زانو و توان‌بخشی بعد از جراحی" } },
    { v: "navy", art: "s-heart", k: "adult senior", title: { en: "Heart", fa: "قلب" }, text: { en: "Blood pressure, ECG and follow-up", fa: "فشار خون، نوار قلب و پیگیری" } },
    { v: "blue", art: "s-visit", k: "adult kids senior", title: { en: "Family doctor", fa: "پزشک خانواده" }, text: { en: "The first door for almost everything", fa: "اولین قدم برای تقریباً هر مشکلی" } },
  ];
  const [group, setGroup] = useState("*");

  const days = openDays(lang);
  const [day, setDay] = useState(days[0].key);
  const today = days.find((d) => d.key === day) ?? days[0];

  const faqs: Array<[L, L]> = [
    [{ en: "Do I need to register before my first visit?", fa: "برای اولین ویزیت باید ثبت‌نام کنم؟" }, { en: "No. Book a time and bring your ID. We open your record when you arrive.", fa: "نه. نوبت بگیرید و کارت ملی‌تان را بیاورید. پرونده را همان روز در پذیرش باز می‌کنیم." }],
    [{ en: "How do I change or cancel?", fa: "چطور نوبتم را عوض یا لغو کنم؟" }, { en: "Call us or answer the reminder message, at least 24 hours before your visit.", fa: "دست‌کم ۲۴ ساعت پیش از نوبت تماس بگیرید یا به پیامک یادآوری جواب بدهید." }],
    [{ en: "Which insurers do you work with?", fa: "با کدام بیمه‌ها کار می‌کنید؟" }, { en: "The list on our prices page is current. If yours is missing, ask us: we give you the papers to claim yourself.", fa: "فهرست به‌روز در صفحهٔ تعرفه‌هاست. اگر بیمهٔ شما در آن نیست بپرسید؛ مدارک لازم برای گرفتن هزینه را به شما می‌دهیم." }],
    [{ en: "Can someone come in with me?", fa: "کسی می‌تواند همراهم بیاید؟" }, { en: "Of course. Tell the doctor if you would rather speak alone.", fa: "حتماً. اگر ترجیح می‌دهید تنها با پزشک صحبت کنید، کافی است بگویید." }],
    [{ en: "Is the building easy to enter?", fa: "ساختمان برای ویلچر مناسب است؟" }, { en: "Yes, both clinics have step-free entry and a wide toilet.", fa: "بله، هر دو شعبه ورودی بدون پله و سرویس بهداشتی عریض دارند." }],
    [{ en: "Will I see the same doctor every time?", fa: "هر بار همان پزشک را می‌بینم؟" }, { en: "If you want to. Choose the doctor by name when you book.", fa: "اگر بخواهید، بله. موقع نوبت گرفتن پزشک را با نام انتخاب کنید." }],
  ];

  const branches = [
    {
      name: { en: "Fernhill Road", fa: "شعبهٔ ولیعصر" },
      address: { en: "24 Fernhill Road, ground floor", fa: "خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۲۴، همکف" },
      art: "r-street",
      hours: fa
        ? [["شنبه تا چهارشنبه", "۸ تا ۱۹"], ["پنجشنبه", "۹ تا ۱۳"], ["جمعه", "تعطیل"]]
        : [["Monday to Friday", "8:00 am to 7:00 pm"], ["Saturday", "9:00 am to 1:00 pm"], ["Sunday", "Closed"]],
    },
    {
      name: { en: "Quay Street", fa: "شعبهٔ پونک" },
      address: { en: "7 Quay Street, second floor (lift)", fa: "پونک، بلوار عدل، پلاک ۷، طبقهٔ دوم (آسانسور دارد)" },
      art: "r-wait",
      hours: fa
        ? [["شنبه تا چهارشنبه", "۹ تا ۱۷"], ["پنجشنبه", "تعطیل"], ["جمعه", "تعطیل"]]
        : [["Monday to Friday", "9:00 am to 5:00 pm"], ["Saturday", "Closed"], ["Sunday", "Closed"]],
    },
  ];

  const name = t({ en: "Fernhill Clinic", fa: "درمانگاه آویشن" });

  return (
    <Box nid="site-clinic">
      {/* ROLE: announcement strip, one true sentence and one link */}
      <Box variant="accent" size="sm">
        <Text as="p" style={{ margin: 0 }}>
          {t({ en: "Flu vaccines are in stock. ", fa: "واکسن آنفولانزا رسید. " })}
          <Link href="#doctors">{t({ en: "Book yours", fa: "نوبت بگیرید" })}</Link>
        </Text>
      </Box>

      <Navbar
        brand={
          <>
            <Art name="logo" ratio="1" style={{ width: 34 }} />
            {name}
          </>
        }
        links={nav}
        actions={
          <>
            <Link
              variant="nav"
              href="#"
              role="button"
              aria-pressed={bigText}
              aria-label={t({ en: "Larger text", fa: "متن بزرگ‌تر" })}
              onClick={(e) => {
                e.preventDefault();
                toggleText();
              }}
            >
              <span dir="ltr">A+</span>
            </Link>
            <Link variant="nav" href="tel:+15550142">
              <Icon name="phone" />
              <span dir="ltr">{phone}</span>
            </Link>
            <Button href="#doctors">{t({ en: "Book a visit", fa: "نوبت بگیرید" })}</Button>
          </>
        }
      />

      {/* ROLE: hero on the sky floor: what you are, for whom, one action */}
      <Hero
        variant="split"
        title={
          fa ? (
            <>
              مراقبت خوب،
              <br />
              نزدیک خانه
            </>
          ) : (
            <>
              Good care,
              <br />
              close to home
            </>
          )
        }
        lead={t({ en: "Doctors for the whole family, under one roof. See who is free this week and book in two minutes.", fa: "پزشک برای همهٔ خانواده، زیر یک سقف. ببینید این هفته چه کسی وقت خالی دارد و در دو دقیقه نوبت بگیرید." })}
        actions={
          <Button size="lg" href="#doctors">
            {t({ en: "Book a visit", fa: "نوبت بگیرید" })}
          </Button>
        }
        meta={
          <>
            <Link href="#doctors">{t({ en: "Meet the doctors", fa: "آشنایی با پزشک‌ها" })}</Link>
            <span aria-hidden>·</span>
            <Link href="#insurance">{t({ en: "See prices", fa: "دیدن تعرفه‌ها" })}</Link>
          </>
        }
        media={<Art name="s-clinic" ratio="640 / 520" />}
      />

      {/* ROLE: quick doors, the reasons people come in their own words; then the emergency notice */}
      <Section>
        <Container>
          <Stack gap={10}>
            <Heading variant="h4" as="h2" style={{ textAlign: "center" }}>
              {t({ en: "What can we help you with?", fa: "چه کمکی از ما برمی‌آید؟" })}
            </Heading>
            <Grid cols={{ base: 1, md: 2, lg: 3 }} gap={5}>
              {doors.map(([label, art]) => (
                <Link key={art} variant="subtle" href="#doctors" style={{ display: "block" }}>
                  <Card variant="outline">
                    <CardHeader
                      level="h3"
                      title={t(label)}
                      action={
                        <>
                          <Art name={art} ratio="1" style={{ width: 54 }} />
                          <Icon name={chevron} />
                        </>
                      }
                    />
                  </Card>
                </Link>
              ))}
            </Grid>
            <Alert
              variant="danger"
              icon="alert-triangle"
              title={t({ en: "In an emergency, do not book online", fa: "در وضعیت اورژانسی نوبت اینترنتی نگیرید" })}
              action={
                <Button variant="danger" href={fa ? "tel:115" : "tel:112"} icon="phone">
                  {t({ en: "Call [112 / 911 / 999]", fa: "تماس با ۱۱۵" })}
                </Button>
              }
            >
              {t({ en: "For chest pain, trouble breathing, heavy bleeding or loss of consciousness, call the emergency number now.", fa: "اگر درد قفسهٔ سینه، تنگی نفس، خونریزی شدید یا بیهوشی دارید، همین حالا با اورژانس تماس بگیرید." })}
            </Alert>
          </Stack>
        </Container>
      </Section>

      {/* ROLE: ways we help, tabbed wide colour panels */}
      <Section style={{ paddingTop: 0 }}>
        <Container>
          <Stack gap={6}>
            <Heading variant="h2" style={{ textAlign: "center", maxWidth: 640, marginInline: "auto" }}>
              {fa ? (
                <>
                  مراقبتی به اندازهٔ
                  <br />
                  همهٔ زندگی
                </>
              ) : (
                <>
                  Care that fits
                  <br />
                  your whole life
                </>
              )}
            </Heading>
            <Tabs
              variant="pill"
              label={t({ en: "Ways we help", fa: "راه‌های کمک ما" })}
              items={panels.map((p) => ({
                value: p.key,
                label: t(p.tab),
                content: (
                  <Card variant={p.v}>
                    <Grid cols={{ base: 1, lg: 2 }} gap={0} align="center" style={{ minHeight: "clamp(0px, 38vw, 548px)" }}>
                      <Box size="lg">
                        <Art name={p.art} ratio="640 / 520" style={{ width: "min(480px, 100%)", marginInline: "auto" }} />
                      </Box>
                      <Box size="xl">
                        <Stack gap={6} style={{ maxWidth: 420 }}>
                          <Heading variant="h3">{t(p.title)}</Heading>
                          <Text>{t(p.text)}</Text>
                          <Row>
                            <Button variant={p.btn} href="#doctors">
                              {t(p.cta)}
                            </Button>
                          </Row>
                        </Stack>
                      </Box>
                    </Grid>
                  </Card>
                ),
              }))}
            />
          </Stack>
        </Container>
      </Section>

      {/* ROLE: what patients can count on, floating faces over the title, three quiet cards */}
      <Section id="promises" style={{ paddingTop: 0 }}>
        <Container>
          <Stack gap={4}>
            <Box style={{ position: "relative", paddingBlock: "clamp(96px, 12vw, 150px)" }}>
              <Face img="p-1" size={132} style={at({ insetInlineStart: "7%", top: 0 }, 132)} />
              <Face img="p-6" size={112} style={at({ insetInlineStart: "21%", bottom: 0 }, 112)} />
              <Face img="p-7" size={126} style={at({ insetInlineEnd: "12%", top: -10 }, 126)} />
              <Face img="p-2" size={90} style={at({ insetInlineEnd: "22%", bottom: 4 }, 90)} />
              <Art name="d-spark-yellow" style={at({ insetInlineStart: "39%", top: 8 }, 46)} />
              <Art name="d-spark-pink" style={at({ insetInlineEnd: "33%", top: 80 }, 34)} />
              <Heading variant="h1" as="h2" style={{ textAlign: "center", position: "relative" }}>
                {t({ en: "People first, paperwork second", fa: "اول آدم‌ها، بعد کاغذبازی" })}
              </Heading>
            </Box>
            <Grid cols={{ base: 1, md: 3 }} gap={6}>
              {promises.map(([text, cite], i) => (
                <Quote key={i} variant="card" cite={t(cite)}>
                  {t(text)}
                </Quote>
              ))}
            </Grid>
          </Stack>
        </Container>
      </Section>

      {/* ROLE: doctors with their first free times, by day (Persian: Jalali dates, week from Saturday, Friday closed) */}
      <Section id="doctors" style={{ paddingTop: 0 }}>
        <Container>
          <Stack gap={10}>
            <Stack gap={4} align="center">
              <Heading variant="h2" style={{ textAlign: "center" }}>
                {t({ en: "See who is free", fa: "ببینید چه کسی وقت دارد" })}
              </Heading>
              <Text variant="lead" style={{ textAlign: "center" }}>
                {t({ en: "Pick a day. Every card shows the times still open, so you do not have to call and ask.", fa: "یک روز را انتخاب کنید. روی هر کارت وقت‌های خالی همان روز را می‌بینید و لازم نیست تماس بگیرید." })}
              </Text>
            </Stack>
            <Row gap={3} wrap justify="center" role="group" aria-label={t({ en: "Day", fa: "روز" })}>
              {days.map((d) => (
                <Chip key={d.key} selected={d.key === day} onClick={() => setDay(d.key)} aria-label={d.label}>
                  {d.short}
                </Chip>
              ))}
            </Row>
            <Grid cols={{ base: 1, md: 2, lg: 4 }} gap={6}>
              {DOCTORS.map((doc) => {
                const times = freeTimes(doc, today.offset);
                return (
                  <Card key={doc.id} variant="outline">
                    <Box size="md">
                      <Stack gap={4}>
                        <Media src={ART(fa ? FA_IMG[doc.id] : doc.img)} alt={t(doc.name)} ratio="1 / 1" />
                        <Stack gap={1}>
                          <Heading variant="h5" as="h3">
                            {t(doc.name)}
                          </Heading>
                          <Text variant="small">
                            {t(doc.role)} · {t(doc.place)}
                          </Text>
                        </Stack>
                        <Box variant="sunken" size="sm">
                          <Stack gap={1} align="center">
                            <Text variant="caption">{t({ en: "First free time", fa: "اولین نوبت خالی" })}</Text>
                            <Text variant="strong">
                              {times.length ? `${today.short}${fa ? "، ساعت " : " at "}${clock(times[0], lang)}` : t({ en: "No free times this day", fa: "این روز وقت خالی ندارد" })}
                            </Text>
                            <Text variant="caption">
                              {t({ en: "Visit fee: ", fa: "ویزیت: " })}
                              {t(doc.fee)}
                            </Text>
                          </Stack>
                        </Box>
                        <Row gap={2} wrap>
                          {times.slice(0, 4).map((m) => (
                            <Chip key={m} size="sm" aria-label={`${today.label} ${clock(m, lang)}`}>
                              {clock(m, lang)}
                            </Chip>
                          ))}
                        </Row>
                        <Button href="#book" disabled={!times.length}>
                          {t({ en: "See times", fa: "دیدن وقت‌ها" })}
                        </Button>
                      </Stack>
                    </Box>
                  </Card>
                );
              })}
            </Grid>
          </Stack>
        </Container>
      </Section>

      {/* ROLE: one solid accent panel: insurers as plain text, a collage of the team, two actions */}
      <Section id="insurance">
        <Container>
          <Card variant="blue">
            <Box size="lg">
              <Row gap={6} justify="space-between" wrap style={{ paddingInline: "clamp(0px, 2vw, 16px)" }}>
                {(fa ? ["بیمه‌گر الف", "بیمه‌گر ب", "بیمه‌گر پ", "بیمه‌گر ت", "بیمه‌گر ث", "بیمه‌گر ج"] : ["Insurer A", "Insurer B", "Insurer C", "Insurer D", "Insurer E", "Insurer F"]).map((x) => (
                  <Text key={x} variant="strong">
                    {x}
                  </Text>
                ))}
              </Row>
            </Box>
            <Grid cols={{ base: 1, lg: "minmax(0, 1fr) minmax(0, 560px)" }} gap={10} align="center">
              <Box size="xl">
                <Stack gap={5} style={{ maxWidth: 440, marginInlineStart: "clamp(0px, 4vw, 52px)" }}>
                  <Heading variant="h3">
                    {fa ? (
                      <>
                        با بیمهٔ شما
                        <br />
                        کار می‌کنیم
                      </>
                    ) : (
                      <>
                        We work with
                        <br />
                        your insurance
                      </>
                    )}
                  </Heading>
                  <Text variant="lead">{t({ en: "Tell us your insurer when you book. We check your cover before the visit, not after.", fa: "موقع نوبت گرفتن بیمه‌تان را بگویید. پوشش را پیش از ویزیت بررسی می‌کنیم، نه بعد از آن." })}</Text>
                  <Row gap={3} wrap>
                    <Button variant="soft" href="#insurance">
                      {t({ en: "Prices and cover", fa: "تعرفه و پوشش بیمه" })}
                    </Button>
                    <Button variant="outline" href="#locations">
                      {t({ en: "Ask us", fa: "از ما بپرسید" })}
                    </Button>
                  </Row>
                </Stack>
              </Box>
              <Box size="lg">
                <Box style={{ position: "relative", aspectRatio: "560 / 520", width: "100%" }}>
                  <Media src={ART("p-2")} ratio="auto" style={at({ width: "28%", height: "36%", insetInlineStart: "17%", top: 0 }, "28%")} />
                  <Media src={ART(fa ? "p-9" : "p-1")} ratio="auto" style={at({ width: "42%", height: "54%", insetInlineStart: "55%", top: "8%" }, "42%")} />
                  <Media src={ART("p-6")} ratio="auto" style={at({ width: "42%", height: "56%", insetInlineStart: "16%", top: "44%" }, "42%")} />
                  <Art name="d-spark-yellow" style={at({ insetInlineStart: "2%", top: "33%" }, 54)} />
                  <Art name="d-spark-pink" style={at({ insetInlineStart: "-4%", top: "27%" }, 28)} />
                  <Art name="d-cloud-sky" style={at({ insetInlineStart: "70%", top: "60%" }, "34%")} />
                  <Art name="d-cloud-white" style={at({ insetInlineStart: "64%", top: "67%" }, "25%")} />
                </Box>
              </Box>
            </Grid>
          </Card>
        </Container>
      </Section>

      {/* ROLE: ribbon, three words that are true every day. It does not move. */}
      <Section variant="accent" size="sm" aria-label={t({ en: "Room for questions", fa: "جا برای سؤال" })}>
        <Row gap={10} justify="center" style={{ overflow: "hidden", whiteSpace: "nowrap" }}>
          {["d-plus-blue", "d-petal-orange", "d-leaf-green", "d-plus-blue"].map((a, i) => (
            <Row key={i} gap={10} style={{ flex: "none" }}>
              <Heading variant="h4" as="span">
                {t({ en: "room for questions", fa: "جا برای سؤال" })}
              </Heading>
              <Art name={a} style={{ width: 40 }} />
            </Row>
          ))}
        </Row>
      </Section>

      {/* ROLE: services as tall posters with filter chips */}
      <Section id="services">
        <Container>
          <Stack gap={8}>
            <Heading variant="h1" as="h2" style={{ textAlign: "center" }}>
              {t({ en: "Find the right service", fa: "خدمت مناسب را پیدا کنید" })}
            </Heading>
            <Row gap={4} wrap justify="center">
              {groups.map(([k, label, art]) => (
                <Chip key={k} selected={group === k} onClick={() => setGroup(k)}>
                  {art ? <Avatar size="xs" name="" src={ART(art)} aria-hidden /> : null}
                  {t(label)}
                </Chip>
              ))}
            </Row>
            <Row gap={6} align="stretch" style={{ overflowX: "auto", scrollSnapType: "x mandatory", paddingBottom: 4 }}>
              {services
                .filter((s) => group === "*" || s.k.split(" ").includes(group))
                .map((s) => (
                  <Link key={s.title.en} variant="subtle" href="#doctors" style={{ flex: "0 0 auto", scrollSnapAlign: "start" }}>
                    <Card variant={s.v} style={{ width: "min(318px, 78vw)", minHeight: 434, justifyContent: "flex-end", textAlign: "center" }}>
                      <Box size="md" style={{ flex: 1, display: "grid", placeItems: "center" }}>
                        <Art name={s.art} ratio="640 / 520" />
                      </Box>
                      <Box size="md" style={{ paddingBottom: 34 }}>
                        <Stack gap={3} align="center">
                          <Heading variant="h4" as="h3">
                            {t(s.title)}
                          </Heading>
                          <Text variant="small">{t(s.text)}</Text>
                        </Stack>
                      </Box>
                    </Card>
                  </Link>
                ))}
            </Row>
          </Stack>
        </Container>
      </Section>

      {/* ROLE: booking teaser on the sky panel, four facts anyone can check */}
      <Section id="book" style={{ paddingTop: 0 }}>
        <Container>
          <Card variant="sky">
            <Box size="xl" style={{ position: "relative", paddingBlock: "clamp(64px, 7vw, 96px)" }}>
              <Face img="p-7" size={60} style={at({ insetInlineStart: "19%", top: "14%" }, 60)} />
              <Face img="p-4" size={54} style={at({ insetInlineEnd: "19%", top: "22%" }, 54)} />
              <Face img="p-5" size={60} style={at({ insetInlineStart: "27%", top: "54%" }, 60)} />
              <Face img="p-6" size={50} style={at({ insetInlineEnd: "30%", top: "54%" }, 50)} />
              <Stack gap={8} align="center">
                <Badge variant="outline">{t({ en: "Open today until 7:00 pm", fa: "امروز تا ساعت ۱۹ باز هستیم" })}</Badge>
                <Heading variant="h1" as="h2" style={{ maxWidth: 760, textAlign: "center", position: "relative" }}>
                  {t({ en: "Your doctor is closer than you think", fa: "پزشک شما نزدیک‌تر از آن است که فکر می‌کنید" })}
                </Heading>
                <Button variant="ink" href="#doctors">
                  {t({ en: "See who is free", fa: "ببینید چه کسی وقت دارد" })}
                </Button>
                <Grid cols={{ base: 2, lg: 4 }} gap={6} style={{ width: "100%", marginTop: "clamp(24px, 4vw, 56px)" }}>
                  <Stat variant="plain" label={t({ en: "Open six days a week", fa: "شش روز هفته باز هستیم" })} value={<Art name="a-clock" style={{ width: 62 }} />} />
                  <Stat variant="plain" label={t({ en: "Clinics in the city", fa: "شعبه در شهر" })} value={n(2)} />
                  <Stat variant="plain" label={t({ en: "Doctors and therapists", fa: "پزشک و درمانگر" })} value={n(7)} />
                  <Stat variant="plain" label={t({ en: "Four languages spoken", fa: "به چهار زبان حرف می‌زنیم" })} value={<Art name="a-chat" style={{ width: 62 }} />} />
                </Grid>
              </Stack>
            </Box>
          </Card>
        </Container>
      </Section>

      {/* ROLE: locations, address, hours and a picture of each place */}
      <Section id="locations" style={{ paddingTop: 0 }}>
        <Container>
          <Stack gap={10}>
            <Heading variant="h2" style={{ textAlign: "center" }}>
              {t({ en: "Two clinics, one phone number", fa: "دو شعبه، یک شماره تلفن" })}
            </Heading>
            <Grid cols={{ base: 1, lg: 2 }} gap={6}>
              {branches.map((b) => (
                <Card key={b.name.en} variant="sunk">
                  <Media src={ART(b.art)} ratio="640 / 420" variant="bleed" />
                  <Box size="lg">
                    <Stack gap={5}>
                      <Stack gap={3}>
                        <Heading variant="h4" as="h3">
                          {t(b.name)}
                        </Heading>
                        <Row gap={2}>
                          <Badge variant="accent">{t({ en: "Open now", fa: "الان باز است" })}</Badge>
                        </Row>
                        <Row gap={2} align="flex-start">
                          <Icon name="map-pin" />
                          <Text>{t(b.address)}</Text>
                        </Row>
                      </Stack>
                      <DataList items={b.hours.map(([d, h]) => [d, h] as [ReactNode, ReactNode])} />
                      <Row gap={3} wrap>
                        <Button href="#doctors">{t({ en: "Doctors here", fa: "پزشک‌های این شعبه" })}</Button>
                        <Button variant="soft" href="#locations">
                          {t({ en: "Directions", fa: "مسیریابی" })}
                        </Button>
                      </Row>
                    </Stack>
                  </Box>
                </Card>
              ))}
            </Grid>
          </Stack>
        </Container>
      </Section>

      {/* ROLE: questions patients ask on the phone */}
      <Section id="questions" style={{ paddingTop: 0 }}>
        <Container variant="narrow">
          <Stack gap={7}>
            <Heading variant="h3" as="h2" style={{ textAlign: "center" }}>
              {t({ en: "Frequently asked questions", fa: "پرسش‌های پرتکرار" })}
            </Heading>
            <Accordion items={faqs.map(([q, a], i) => ({ value: `q${i}`, title: t(q), content: <Text>{t(a)}</Text> }))} />
          </Stack>
        </Container>
      </Section>

      {/* ROLE: closing, one huge button on the field floor, under its arc, and a quiet door scene */}
      <Section variant="accent" size="lg">
        <Stack gap={8} align="center">
          <Button size="huge" href="#doctors">
            {t({ en: "Find a time", fa: "نوبت بگیرید" })}
          </Button>
          <Text variant="lead">
            {t({ en: "or call ", fa: "یا تماس بگیرید: " })}
            <Link href="tel:+15550142">
              <span dir="ltr">{phone}</span>
            </Link>
          </Text>
          <Art name="s-door-field" ratio="640 / 520" style={{ width: "min(720px, 100%)", marginBottom: -10 }} />
        </Stack>
      </Section>

      {/* ROLE: footer, contact strip, link columns, dark base line */}
      <Section variant="muted" size="sm" style={{ paddingBottom: 0 }}>
        <Container style={{ maxWidth: "calc(1160px + 2 * var(--n-size-gutter))" }}>
          <Grid cols={{ base: 1, md: "96px minmax(0, 1fr) auto" }} gap={8} align="center" style={{ paddingBottom: 32 }}>
            <Art name="a-phone" style={{ width: 96 }} />
            <Stack gap={1}>
              <Heading variant="h5" as="h2">
                {t({ en: "Not sure what you need?", fa: "مطمئن نیستید به چه خدمتی نیاز دارید؟" })}
              </Heading>
              <Text>{t({ en: "Call the front desk and tell us in your own words.", fa: "با پذیرش تماس بگیرید و با زبان خودتان بگویید چه شده." })}</Text>
            </Stack>
            <Row gap={3} wrap>
              <Button variant="ink" size="md" href="tel:+15550142">
                <span dir="ltr">{phone}</span>
              </Button>
              <Button href="#doctors">{t({ en: "Book a visit", fa: "نوبت بگیرید" })}</Button>
            </Row>
          </Grid>
        </Container>
      </Section>
      <Footer
        brand={
          <Stack gap={2}>
            <Heading variant="h5" as="h2">
              {name}
            </Heading>
            <Text variant="caption">{t({ en: "24 Fernhill Road, ground floor", fa: "خیابان ولیعصر، پلاک ۲۴، همکف" })}</Text>
            <Text variant="caption">
              <span dir="ltr">{phone}</span>
            </Text>
            <Row>
              <Badge variant="accent">{t({ en: "Open now, until 7:00 pm", fa: "باز است، تا ساعت ۱۹" })}</Badge>
            </Row>
            <Text variant="caption">{t({ en: "[Clinic licence number]", fa: "[شمارهٔ پروانهٔ درمانگاه]" })}</Text>
          </Stack>
        }
        columns={[
          { title: t({ en: "Care", fa: "خدمات" }), links: services.map((s) => ({ label: t(s.title), href: "#services" })) },
          { title: t({ en: "Your visit", fa: "ویزیت شما" }), links: [{ label: t({ en: "Book a visit", fa: "نوبت گرفتن" }), href: "#doctors" }, { label: t({ en: "Prices", fa: "تعرفه‌ها" }), href: "#insurance" }, { label: t({ en: "Insurance", fa: "بیمه" }), href: "#insurance" }, { label: t({ en: "Change or cancel", fa: "تغییر یا لغو نوبت" }), href: "#questions" }] },
          { title: t({ en: "The clinic", fa: "درمانگاه" }), links: [{ label: t({ en: "Doctors", fa: "پزشک‌ها" }), href: "#doctors" }, { label: t({ en: "Our team", fa: "تیم ما" }), href: "#promises" }, { label: t({ en: "Locations and hours", fa: "نشانی و ساعت کار" }), href: "#locations" }, { label: t({ en: "Access for wheelchairs", fa: "دسترسی با ویلچر" }), href: "#questions" }] },
          { title: t({ en: "Rights and privacy", fa: "حقوق و حریم خصوصی" }), links: [{ label: t({ en: "Your records", fa: "پروندهٔ شما" }), href: "#" }, { label: t({ en: "Privacy", fa: "حریم خصوصی" }), href: "#" }, { label: t({ en: "Complaints", fa: "رسیدگی به شکایات" }), href: "#" }, { label: t({ en: "Accessibility", fa: "دسترس‌پذیری" }), href: "#" }] },
        ]}
        bottom={`© ${n(fa ? 1405 : 2026)} ${name}`}
        legal={
          <>
            <span>{t({ en: "Terms", fa: "قوانین" })}</span>
            <span>{t({ en: "Privacy", fa: "حریم خصوصی" })}</span>
            <span>{t({ en: "This website does not replace a visit to a doctor.", fa: "این وب‌سایت جای ویزیت پزشک را نمی‌گیرد." })}</span>
            <Link variant="subtle" href={otherLang} icon="globe">
              {fa ? "English" : "فارسی"}
            </Link>
          </>
        }
      />
    </Box>
  );
}
