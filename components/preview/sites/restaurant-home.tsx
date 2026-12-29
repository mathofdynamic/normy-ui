"use client";

import {
  Badge,
  Box,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  CardMedia,
  Container,
  Divider,
  Footer,
  Grid,
  Heading,
  Hero,
  Icon,
  Input,
  Link,
  Media,
  Navbar,
  Row,
  Section,
  Stack,
  Tabs,
  Text,
  Accent,
} from "@/components/normy";
import { faDigits, useSiteLang, useT } from "@/components/preview/site-lang";
import { BRANCHES, enPhone, faPhone, IMG, TABS, type Dish } from "./restaurant-data";

/* ------------------------------------------------------------------ *
 * Restaurant sample site: the HOME page of "Kooze", a charcoal grill
 * and bakery. Section order (restaurant-design skill, neighbourhood
 * grill): top line, header, hero A full-bleed close-up, dish tabs,
 * `two` order online (tint), `half` kitchen story (sand), branches,
 * booking feature card, join, footer. Built from Normy components only;
 * the look comes entirely from the active design system.
 * ------------------------------------------------------------------ */

/* Layout only: grid templates, phone ordering, sideways dish rail. */
const LAYOUT = `
.hv-half{display:grid;grid-template-columns:minmax(0,1fr)}
.hv-half>.hv-photo{aspect-ratio:1;order:-1}
.hv-two{display:grid;grid-template-columns:minmax(0,1fr);gap:32px}
.hv-feature{display:grid;grid-template-columns:minmax(0,1fr)}
.hv-feature>.hv-photo{aspect-ratio:4/3}
.hv-join{display:grid;grid-template-columns:minmax(0,1fr)}
.hv-join>.hv-vline{display:none}
.hv-join-call{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:24px;align-items:center}
.hv-slide{grid-template-columns:none!important;grid-auto-flow:column;grid-auto-columns:87%;overflow-x:auto;scroll-snap-type:x mandatory;margin-inline:calc(var(--n-size-gutter)*-1);padding-inline:var(--n-size-gutter);scroll-padding-inline:var(--n-size-gutter);scrollbar-width:none;gap:16px!important}
.hv-slide>*{scroll-snap-align:start}
@media (max-width:860px){.hv-only-d{display:none!important}}
.hv-full{width:100%;height:100%;aspect-ratio:auto}
@media (min-width:861px){
  .hv-half{grid-template-columns:1fr 1fr;min-height:828px}
  .hv-half>.hv-photo{aspect-ratio:auto;order:0}
  .hv-two{grid-template-columns:minmax(0,659fr) minmax(0,698fr);gap:43px}
  .hv-feature{grid-template-columns:42fr 58fr;min-height:428px}
  .hv-feature>.hv-photo{aspect-ratio:auto}
  .hv-join{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)}
  .hv-join>.hv-vline{display:block}
  .hv-join>.hv-hline{display:none}
  .hv-slide{grid-template-columns:repeat(3,minmax(0,1fr))!important;grid-auto-flow:row;overflow:visible;margin-inline:0;padding-inline:0;gap:64px 24px!important}
  .hv-only-m{display:none!important}
}
`;

function Mark() {
  /* A small clay jug (kooze), drawn in currentColor. */
  return (
    <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
      <path d="M10 3h8v3l-1.5 1.5c4.5 1.6 7.5 5.6 7.5 10.2C24 23 19.5 26 14 26S4 23 4 17.7c0-4.6 3-8.6 7.5-10.2L10 6z" fill="currentColor" />
      <path d="M9 15h10" stroke="var(--n-color-bg)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function RestaurantHome() {
  const t = useT();
  const lang = useSiteLang();
  const fa = lang === "fa";
  const arrow = fa ? "arrow-left" : "arrow-right";
  const num = (s: string | number) => (fa ? faDigits(s) : String(s));
  const price = (d: Dish) => (fa ? `${faDigits(d.toman)}٬۰۰۰ تومان` : `£${d.gbp}`);
  const brand = (
    <>
      <Mark />
      <span>{t({ en: "kooze", fa: "کوزه" })}</span>
    </>
  );

  return (
    <div>
      <style>{LAYOUT}</style>

      {/* ROLE: top line, one live fact */}
      <Container>
        <Row justify="space-between" gap={6} style={{ minHeight: 40, paddingBlock: 6 }}>
          <Text variant="caption" as="span" style={{ marginInline: "auto" }} className="hv-only-m">
            {t({ en: "Open today, 11:00 to 22:30", fa: "امروز از ۱۱:۰۰ تا ۲۲:۳۰ باز است" })}
          </Text>
          <Text variant="caption" as="span" className="hv-only-d">
            {t({ en: "Open today, 11:00 to 22:30", fa: "امروز از ۱۱:۰۰ تا ۲۲:۳۰ باز است" })}
          </Text>
          <Text variant="caption" as="span" className="hv-only-d">
            <Link variant="subtle" href="#order">
              {t({ en: "Order ahead, collect in 20 minutes", fa: "پیش از آمدن سفارش بدهید، ۲۰ دقیقه بعد تحویل بگیرید" })}
            </Link>
          </Text>
        </Row>
      </Container>
      <Divider />

      {/* ROLE: header, two groups around a centred logo */}
      <Navbar
        brand={brand}
        links={[
          { label: t({ en: "Our menu", fa: "منو" }), href: "#menu" },
          { label: t({ en: "Our story", fa: "داستان ما" }), href: "#story" },
        ]}
        actions={
          <>
            <Link variant="nav" href="#book" className="hv-only-d">{t({ en: "Book a table", fa: "رزرو میز" })}</Link>
            <Link variant="nav" href="#branches" className="hv-only-d">{t({ en: "Branches", fa: "شعبه‌ها" })}</Link>
            <Button size="xs" href="#order">{t({ en: "Order", fa: "سفارش" })}</Button>
          </>
        }
      />

      <main>
        {/* ROLE: hero A, full-bleed food close-up, copy bottom-start */}
        <Hero
          variant="editorial"
          eyebrow={<Text variant="label" as="span">{t({ en: "Coals lit at eleven, every morning", fa: "هر روز ساعت ۱۱ زغال‌ها روشن می‌شوند" })}</Text>}
          title={t({ en: "Cooked Over Open Coals", fa: "کباب روی آتش زغال" })}
          actions={<Button href="#order">{t({ en: "Order now", fa: "سفارش آنلاین" })}</Button>}
          media={
            <Media
              variant="bleed"
              className="hv-full"
              src={IMG("hero-coals")}
              alt={t({ en: "Chicken, pepper and tomato skewers over glowing charcoal", fa: "سیخ‌های جوجه، فلفل و گوجه روی زغال سرخ" })}
              overlay
              style={{ transform: fa ? "scaleX(-1)" : undefined }}
            />
          }
        />

        {/* ROLE: menu taste, serif dot tabs, three dishes each */}
        <Container id="menu" style={{ paddingBottom: 75 }}>
          <Tabs
            label={t({ en: "From the menu", fa: "از منو" })}
            items={TABS.map((tab) => ({
              value: tab.id,
              label: t(tab.label),
              content: (
                <Grid cols={3} gap={6} className="hv-slide">
                  {tab.dishes.map((d) => (
                    <Card key={d.id} variant="ghost" as="article">
                      <CardMedia>
                        <Media src={IMG(d.img)} alt={t(d.name)} ratio="1" />
                      </CardMedia>
                      <CardHeader
                        title={
                          <>
                            {t(d.name)} {d.badge ? <Badge variant="accent">{t(d.badge)}</Badge> : null}
                          </>
                        }
                        description={t(d.desc)}
                      />
                      <CardBody>
                        <Row gap={4} wrap>
                          <Text as="span">{price(d)}</Text>
                          <Text as="span">{t(d.has)}</Text>
                        </Row>
                      </CardBody>
                      <CardFooter>
                        <Link href="#order" icon={arrow}>
                          {t({ en: "Order now", fa: "سفارش" })}
                        </Link>
                      </CardFooter>
                    </Card>
                  ))}
                </Grid>
              ),
            }))}
          />
          <Row justify="center" style={{ marginTop: 56 }}>
            <Button variant="soft" href="#menu">{t({ en: "See the whole menu", fa: "دیدن همهٔ منو" })}</Button>
          </Row>
        </Container>

        {/* ROLE: order online, tinted band, copy beside a square photo */}
        <Section variant="muted" size="sm" id="order">
          <Container>
            <div className="hv-two">
              <Stack gap={0} align="flex-start">
                <Text variant="label">{t({ en: "Collect or delivery", fa: "تحویل حضوری یا ارسال" })}</Text>
                <Stack gap={2} style={{ marginTop: "clamp(36px, 5vw, 63px)" }} align="flex-start">
                  <Heading variant="h2">{t({ en: "Hot from the grill to your door", fa: "از روی منقل تا در خانهٔ شما" })}</Heading>
                  <Stack gap={0} style={{ maxWidth: 575, marginTop: 8 }}>
                    <Text variant="lead">
                      <Link variant="subtle" href="#order"><Text as="span" variant="strong">{t({ en: "Collect in 20 minutes", fa: "۲۰ دقیقه بعد تحویل بگیرید" })}</Text></Link>
                    </Text>
                    <Text variant="lead">{t({ en: "Order ahead and skip the queue. Your bag waits for you at the counter.", fa: "پیش از آمدن سفارش بدهید؛ غذایتان پشت پیشخوان منتظر شماست." })}</Text>
                    <Text variant="lead" style={{ marginTop: 9 }}>
                      <Link variant="subtle" href="#order"><Text as="span" variant="strong">{t({ en: "Delivery within 3 km", fa: "ارسال تا شعاع ۳ کیلومتر" })}</Text></Link>
                    </Text>
                    <Text variant="lead">{t({ en: "At your door in 45 minutes or less, free on orders over £30.", fa: "تا ۴۵ دقیقه به دستتان می‌رسد و برای سفارش بالای ۶۰۰ هزار تومان رایگان است." })}</Text>
                  </Stack>
                  <Row gap={4} wrap style={{ marginTop: 28 }}>
                    <Button href="#order">{t({ en: "Order online", fa: "سفارش آنلاین" })}</Button>
                    <Button variant="soft" href="#menu">{t({ en: "See the menu", fa: "دیدن منو" })}</Button>
                  </Row>
                </Stack>
              </Stack>
              <Media src={IMG("hero-kebab")} ratio="1" alt={t({ en: "Koobideh skewers on saffron rice with a charred tomato", fa: "کباب کوبیده روی برنج زعفرانی با گوجهٔ کبابی" })} style={{ marginTop: "clamp(0px, 6vw, 79px)" }} />
            </div>
          </Container>
        </Section>

        {/* ROLE: how it is made, flush sand panel beside a full-bleed photo */}
        <section className="hv-half" id="story">
          <Box variant="accent" size="lg">
            <Stack gap={0} align="flex-start" style={{ height: "100%" }}>
              <Text variant="label" style={{ marginBottom: 28 }}>{t({ en: "In the kitchen", fa: "در آشپزخانه" })}</Text>
              <Heading variant="h2">{t({ en: "We mince the meat every morning", fa: "گوشت را هر صبح خودمان چرخ می‌کنیم" })}</Heading>
              <Heading variant="h3" as="p" style={{ marginTop: 18, maxWidth: "15em" }}>
                {t({ en: "Lamb and beef from one farm, saffron from Torbat, and dough that rests for two days.", fa: "گوشت گوسفند و گوساله از یک دامداری، زعفران از تربت و خمیری که دو روز استراحت می‌کند." })}
              </Heading>
              <span style={{ marginTop: "auto", paddingTop: 32 }}>
                <Link variant="strong" href="#story" icon={arrow}>{t({ en: "Read our story", fa: "داستان ما را بخوانید" })}</Link>
              </span>
            </Stack>
          </Box>
          <Media variant="bleed" className="hv-photo" src={IMG("bench")} alt={t({ en: "Dough, flour, eggs and a rolling pin on a dark worktop", fa: "خمیر، آرد، تخم‌مرغ و وردنه روی میز کار تیره" })} style={{ height: "100%", aspectRatio: undefined }} />
        </section>

        {/* ROLE: branches, centred module with three white cards */}
        <Section id="branches">
          <Container>
            <Stack gap={0} align="center" style={{ textAlign: "center", marginBottom: 44 }}>
              <Heading variant="h3"><Accent>{t({ en: "Three branches, one fire", fa: "سه شعبه، یک آتش" })}</Accent></Heading>
              <Text variant="muted" style={{ maxWidth: 670, marginTop: 16 }}>
                {t({ en: "All three cook from the same menu and the same charcoal. Find the closest one, or book ahead for the evening.", fa: "هر سه شعبه با یک منو و یک زغال می‌پزند. نزدیک‌ترین شعبه را پیدا کنید یا برای شب از قبل میز رزرو کنید." })}
              </Text>
            </Stack>
            <Grid cols={{ base: 1, md: 3 }} gap={6}>
              {BRANCHES.map((b) => (
                <Card key={b.id} as="article">
                  <CardHeader eyebrow={t(b.hours)} title={t(b.name)} description={t(b.note)} />
                  <CardBody>
                    <Stack gap={2}>
                      <Row gap={2} align="flex-start">
                        <Icon name="map-pin" />
                        <Text as="span">{t(b.address)}</Text>
                      </Row>
                      <Row gap={2}>
                        <Icon name="phone" />
                        <Text as="span" dir="ltr">{fa ? faDigits(faPhone(b.phoneFa)) : enPhone(b.phone)}</Text>
                      </Row>
                    </Stack>
                  </CardBody>
                  <CardFooter>
                    <Row gap={2} wrap>
                      <Button variant="soft" size="sm" href="#book">{t({ en: "Book here", fa: "رزرو در این شعبه" })}</Button>
                      <Button variant="ghost" size="sm" href="#branches">{t({ en: "Directions", fa: "مسیریابی" })}</Button>
                    </Row>
                  </CardFooter>
                </Card>
              ))}
            </Grid>
          </Container>
        </Section>

        {/* ROLE: booking, the one deep surface: photo beside words, white pill */}
        <Container id="book" style={{ paddingBottom: 80 }}>
          <Card variant="inverse" className="hv-feature">
            <Media variant="bleed" className="hv-photo" src={IMG("interior")} alt={t({ en: "The dining room with orange benches and round tables", fa: "سالن غذاخوری با نیمکت‌های نارنجی و میزهای گرد" })} style={{ height: "100%" }} />
            <Box size="xl">
              <Stack gap={5} align="flex-start" justify="center" style={{ height: "100%" }}>
                <Text variant="label">{t({ en: "Stay for dinner", fa: "برای شام بمانید" })}</Text>
                <Heading variant="h4">{t({ en: "A table for tonight", fa: "یک میز برای امشب" })}</Heading>
                <Text variant="lead" style={{ maxWidth: "30em" }}>
                  {t({ en: "Book up to twelve guests online. We hold your table for fifteen minutes, and the back room seats thirty.", fa: "تا دوازده نفر را آنلاین رزرو کنید. میزتان را پانزده دقیقه نگه می‌داریم و سالن پشتی جای سی مهمان دارد." })}
                </Text>
                <Button variant="outline" href="#book">{t({ en: "Choose a time", fa: "انتخاب ساعت" })}</Button>
              </Stack>
            </Box>
          </Card>
        </Container>
      </main>

      {/* ROLE: join, one outlined row and the second channel */}
      <Divider />
      <Container>
        <div className="hv-join">
          <Stack gap={0} style={{ paddingBlock: "36px 48px", paddingInlineEnd: "clamp(0px, 3vw, 40px)" }}>
            <Text variant="label" style={{ marginBottom: 22 }}>{t({ en: "Letters from the kitchen", fa: "خبرهای آشپزخانه" })}</Text>
            <Text variant="lead" style={{ marginBottom: 16 }}>{t({ en: "New dishes, opening nights and the odd recipe. Twice a month.", fa: "غذاهای تازه، شب‌های ویژه و گاهی یک دستور پخت؛ ماهی دو بار." })}</Text>
            <Input
              type="email"
              label={t({ en: "Email address", fa: "نشانی ایمیل" })}
              hideLabel
              required
              placeholder={t({ en: "Email address", fa: "نشانی ایمیل" })}
              autoComplete="email"
              suffix={<Icon name={arrow} />}
            />
          </Stack>
          <Divider variant="vertical" className="hv-vline" />
          <Divider className="hv-hline" />
          <Stack gap={0} style={{ paddingBlock: "36px 48px", paddingInlineStart: "clamp(0px, 3vw, 40px)" }}>
            <Text variant="label" style={{ marginBottom: 22 }}>{t({ en: "Quicker to call?", fa: "تلفنی راحت‌ترید؟" })}</Text>
            <Stack gap={3}>
              <Text variant="lead">
                <Link href={`tel:${fa ? BRANCHES[0].phoneFa : BRANCHES[0].phone}`}>
                  <Icon name="phone" /> <span dir="ltr">{fa ? faDigits(faPhone(BRANCHES[0].phoneFa)) : enPhone(BRANCHES[0].phone)}</span>
                </Link>
              </Text>
              <Text variant="lead">
                <Link href="#book" icon={arrow}>{t({ en: "Book a table", fa: "رزرو میز" })}</Link>
              </Text>
            </Stack>
          </Stack>
        </div>
      </Container>

      {/* ROLE: footer, plain link columns on the pale tint */}
      <Footer
        brand={
          <>
            <span>{t({ en: "© 2026 Kooze", fa: `© ${num(1405)} کوزه` })}</span>
            <span>{t({ en: "Prices include service. Tell us about allergies before you order.", fa: "قیمت‌ها با مالیات است. اگر حساسیت غذایی دارید، پیش از سفارش بگویید." })}</span>
          </>
        }
        columns={[
          {
            title: t({ en: "Visit", fa: "شعبه‌ها و رزرو" }),
            links: [
              { label: t({ en: "All branches", fa: "همهٔ شعبه‌ها" }), href: "#branches" },
              { label: t(BRANCHES[0].name), href: "#branches" },
              { label: t({ en: "Book a table", fa: "رزرو میز" }), href: "#book" },
            ],
          },
          {
            title: t({ en: "Eat", fa: "منو و سفارش" }),
            links: [
              { label: t({ en: "Menu", fa: "منو" }), href: "#menu" },
              { label: t({ en: "Order online", fa: "سفارش آنلاین" }), href: "#order" },
              { label: t({ en: "Bread times", fa: "ساعت پخت نان" }), href: "#menu" },
            ],
          },
          {
            title: t({ en: "Kitchen", fa: "دربارهٔ ما" }),
            links: [
              { label: t({ en: "Our story", fa: "داستان ما" }), href: "#story" },
              { label: t({ en: "Growers", fa: "تأمین‌کنندگان" }), href: "#story" },
              { label: t({ en: "Work with us", fa: "همکاری با ما" }), href: "#story" },
            ],
          },
          {
            title: t({ en: "Help", fa: "راهنما" }),
            links: [
              { label: t({ en: "Questions", fa: "پرسش‌های پرتکرار" }), href: "#branches" },
              { label: t({ en: "Allergens", fa: "مواد حساسیت‌زا" }), href: "#menu" },
              { label: t({ en: "Call a branch", fa: "تماس با شعبه‌ها" }), href: "#branches" },
            ],
          },
        ]}
      />
    </div>
  );
}
