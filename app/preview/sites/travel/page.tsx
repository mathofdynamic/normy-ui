"use client";

import { Button, Card, CardBody, Container, Divider, Grid, Heading, Link, Media, Stack, Text } from "@/components/normy";
import { useT } from "@/components/preview/site-lang";
import { TravelShell } from "@/components/preview/sites/travel-shell";
import { TravelSearch } from "@/components/preview/sites/travel-search";
import { PosterRow, ROW_LAYOUT, type PosterItem } from "@/components/preview/sites/travel-rows";

/* ------------------------------------------------------------------ *
 * Travel sample site, home. Follows the travel-design home template:
 * plain promise and search, timely posters, a banner for hosts, posters
 * by reason and by kind of trip, three proofs with pictures, popular
 * destinations, promises with stickers, link groups, a quiet footer.
 * Built from Normy components only; layout CSS is the only CSS here.
 * ------------------------------------------------------------------ */

const PAGE_LAYOUT = `
[data-tr=hero]{padding-top:80px;text-align:center}
[data-tr=hero] h1{margin-inline:auto}
[data-tr=banner-wrap]{padding-top:88px}
[data-tr=banner]{position:relative;min-height:600px;aspect-ratio:auto;display:flex;align-items:flex-end;padding:48px}
[data-tr=banner] > img{position:absolute;inset:0}
[data-tr=banner-text]{position:relative;z-index:1;max-width:540px}
[data-tr=banner-text] > div{display:flex;flex-direction:column;align-items:flex-start;gap:16px}
[data-tr=banner-text] p{max-width:460px;margin-bottom:8px}
[data-tr=tile] figure{aspect-ratio:4/3}
[data-tr=tile] h3{margin-top:20px}
[data-tr=stk]{width:64px;height:64px;margin-bottom:12px}
[data-tr=links-wrap]{padding-top:72px}
[data-tr=lk]{padding-block:40px}
[data-tr=lk] h2{margin-bottom:14px}
[data-tr=links]{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));column-gap:24px}
@media (max-width:860px){
  [data-tr=banner-wrap]{padding-top:56px}
  [data-tr=banner]{min-height:480px;padding:24px 20px}
  [data-tr=lk]{padding-block:32px}
  [data-tr=links]{grid-template-columns:1fr 1fr}
}
`;

const NOW: PosterItem[] = [
  { img: "cabin-snow", en: ["Winter breaks", "Snow outside, a stove inside"], fa: ["آخر هفتهٔ برفی", "بیرون برف، داخل بخاری هیزمی"] },
  { img: "river-town-golden", en: ["City weekends", "Two nights, walk everywhere"], fa: ["دو روز در شهر", "دو شب اقامت، همه‌جا پیاده"] },
  { img: "train-viaduct", en: ["Mountain trains", "Seats from $29"], fa: ["با قطار از دل کوه", "صندلی از ۴۲۰٬۰۰۰ تومان"] },
  { img: "beach-palms", en: ["Early summer", "Book now, change it later"], fa: ["رزرو زودهنگام تابستان", "حالا رزرو کنید، بعد تغییر دهید"] },
  { img: "desert-balloons", en: ["Balloon mornings", "Small groups, back by nine"], fa: ["صبح با بالن", "گروه‌های کوچک، برگشت تا ۹ صبح"] },
];

const STAYS: PosterItem[] = [
  { img: "courtyard-dusk", en: ["Old houses", "Courtyards, tiles and thick walls"], fa: ["خانه‌های تاریخی", "حیاط، کاشی و دیوارهای خنک"] },
  { img: "villa-pool", en: ["With a pool", "Private, heated or right on the sea"], fa: ["استخردار", "خصوصی، گرم یا رو به دریا"] },
  { img: "breakfast", en: ["Great breakfasts", "Places people write home about"], fa: ["صبحانه‌های به‌یادماندنی", "جاهایی که برای صبحانه‌شان برمی‌گردند"] },
  { img: "living-teal", en: ["Whole homes", "A kitchen, a sofa and your own key"], fa: ["خانهٔ دربست", "آشپزخانه، نشیمن و کلید خودتان"] },
  { img: "terrace-day", en: ["Big views", "Lakes, valleys and rooftops"], fa: ["چشم‌انداز باز", "دریاچه، دره و بام شهر"] },
  { img: "forest-cottage", en: ["Good with children", "Space to run, early dinners"], fa: ["مناسب خانواده", "جای بازی و شام زودتر"] },
];

const TRIPS: PosterItem[] = [
  { img: "train-coast", en: ["By train", "City centre to city centre, bags included"], fa: ["با قطار", "از مرکز شهر به مرکز شهر، همراه با بار"] },
  { img: "above-clouds", en: ["By air", "Every airline, one price with the taxes in"], fa: ["با هواپیما", "همهٔ پروازها با قیمت نهایی"] },
  { img: "ferry-day", en: ["By sea", "Island hops, with or without the car"], fa: ["با کشتی", "رفتن به جزیره، با خودرو یا بدون آن"] },
  { img: "forest-trail", en: ["On foot", "Guided walks from two hours to ten days"], fa: ["پیاده‌روی", "با راهنما، از دو ساعت تا ده روز"] },
  { img: "vineyard", en: ["Slow and rural", "Farms, vineyards and long lunches"], fa: ["آرام و روستایی", "باغ، مزرعه و ناهارهای طولانی"] },
];

const PLACES_EN: PosterItem[] = [
  { img: "oldtown-white", en: ["Santorini", "Cyclades, Greece"], fa: ["", ""] },
  { img: "river-town", en: ["Porto", "Northern Portugal"], fa: ["", ""] },
  { img: "oldtown-clay", en: ["Marrakesh", "Morocco"], fa: ["", ""] },
  { img: "harbour-day", en: ["Marseille", "Provence, France"], fa: ["", ""] },
  { img: "alpine-village", en: ["Interlaken", "Bernese Oberland"], fa: ["", ""] },
  { img: "coast-day", en: ["Cornwall", "South West England"], fa: ["", ""] },
];
const PLACES_FA: PosterItem[] = [
  { img: "island-cove", en: ["", ""], fa: ["قشم", "هرمزگان"] },
  { img: "river-town", en: ["", ""], fa: ["رشت", "گیلان"] },
  { img: "oldtown-clay", en: ["", ""], fa: ["یزد", "استان یزد"] },
  { img: "harbour-day", en: ["", ""], fa: ["بندر انزلی", "گیلان"] },
  { img: "alpine-village", en: ["", ""], fa: ["کلاردشت", "مازندران"] },
  { img: "coast-day", en: ["", ""], fa: ["چابهار", "سیستان و بلوچستان"] },
];

type Pair = { en: [string, string]; fa: [string, string] };

const PROOFS: Array<Pair & { img: string }> = [
  { img: "bedroom-navy", en: ["Seen in person.", "Someone from the team has slept there, tried the shower and checked the noise."], fa: ["از نزدیک دیده‌ایم.", "یکی از ما آنجا مانده، آب گرم را امتحان کرده و سروصدا را سنجیده است."] },
  { img: "city-dusk", en: ["One price.", "Taxes and cleaning are in the number you see first, not in the one you see last."], fa: ["قیمت همان است که می‌بینید.", "مالیات و هزینهٔ نظافت از همان اول در قیمت حساب شده است."] },
  { img: "lighthouse", en: ["A person answers.", "Call or write at any hour. We pick up in under two minutes, in five languages."], fa: ["آدم واقعی جواب می‌دهد.", "هر ساعتی زنگ بزنید یا پیام بدهید؛ کمتر از دو دقیقه پاسخ می‌گیرید."] },
];

const PROMISES: Array<Pair & { stk: string }> = [
  { stk: "calendar", en: ["Change your dates for free", "Up to 48 hours before check-in or departure, on every stay and most tickets."], fa: ["تغییر تاریخ رایگان", "تا ۴۸ ساعت پیش از ورود یا حرکت، برای همهٔ اقامتگاه‌ها و بیشتر بلیط‌ها."] },
  { stk: "shield", en: ["Your money is held safely", "We pay the host only after you arrive. If the place is not as shown, you get it back."], fa: ["پولتان امن می‌ماند", "مبلغ را بعد از رسیدن شما به میزبان می‌دهیم؛ اگر اقامتگاه با عکس‌ها فرق داشت، برمی‌گردد."] },
  { stk: "headset", en: ["Help at three in the morning", "A real person on the phone and in chat, every night of the year."], fa: ["پشتیبانی تا ۳ بامداد", "هر شب سال، تلفنی و در چت پاسخگوییم."] },
];

const LINKS = [
  {
    en: "Go further afield",
    fa: "سفرهای خارجی",
    items: { en: ["Portugal", "Spain", "France", "Italy", "Greece", "Turkey", "Morocco", "Croatia"], fa: ["استانبول", "آنتالیا", "دبی", "تفلیس", "ایروان", "مسقط", "کربلا", "نجف"] },
  },
  {
    en: "Popular ways to stay",
    fa: "نوع اقامت",
    items: {
      en: ["City hotels", "Whole flats", "Guesthouses", "Aparthotels", "Villas with a pool", "Family rooms", "Rooms with a kitchen", "Monthly stays", "Dog-friendly hotels", "Adults only"],
      fa: ["هتل", "آپارتمان دربست", "خانهٔ تاریخی", "بوم‌گردی", "ویلای استخردار", "سوئیت", "هتل آپارتمان", "اجارهٔ ماهانه", "کلبهٔ جنگلی", "اتاق خانوادگی"],
    },
  },
  {
    en: "Busy routes",
    fa: "مسیرهای پرتردد",
    items: {
      en: ["Lisbon to Porto", "Madrid to Seville", "Paris to Lyon", "Rome to Florence", "Athens to Naxos", "Milan to Venice", "Porto to Vigo", "Nice to Marseille"],
      fa: ["تهران به مشهد", "تهران به شیراز", "تهران به کیش", "اصفهان به تهران", "مشهد به تهران", "تبریز به تهران", "اهواز به تهران", "شیراز به کیش"],
    },
  },
];

export default function TravelSite() {
  const t = useT();
  return (
    <TravelShell>
      <style>{ROW_LAYOUT + PAGE_LAYOUT}</style>

      {/* Opening A: plain promise, one line, switch, search. */}
      <section data-tr="hero">
        <Container>
          <Heading variant="h1">{t({ en: "Go your way.", fa: "سفر، به شیوهٔ شما" })}</Heading>
          <Text variant="lead" style={{ marginTop: 12, marginInline: "auto" }}>
            {t({ en: "City hotels, whole homes, trains and flights in one place.", fa: "هتل، خانهٔ دربست، قطار و پرواز؛ همه یک‌جا." })}
          </Text>
          <div style={{ marginTop: 44 }}>
            <TravelSearch />
          </div>
        </Container>
      </section>

      <PosterRow title={t({ en: "Happening now", fa: "این روزها" })} items={NOW} />

      {/* The second audience: hosts. One picture, one line, one white button. */}
      <section data-tr="banner-wrap">
        <Container>
          <Media src="/sites/travel/harbour-golden-wide.webp" alt="" overlay data-tr="banner">
            <Card variant="inverse" nid="travel-banner-text" data-tr="banner-text">
              <CardBody>
              <Heading variant="h1" as="h2" nid="travel-on-photo">
                {t({ en: "Fill your rooms, keep your rules.", fa: "اتاق‌هایتان پر، قانون‌هایتان سر جایش" })}
              </Heading>
              <Text nid="travel-banner-line">
                {t({ en: "List a hotel, a flat or a guesthouse and decide who stays, when and for how much.", fa: "هتل، آپارتمان یا خانهٔ محلی‌تان را معرفی کنید؛ زمان، قیمت و شرایط با خودتان." })}
              </Text>
              <Button variant="soft" nid="travel-white" href="#">
                {t({ en: "List your place", fa: "میزبان شوید" })}
              </Button>
              </CardBody>
            </Card>
          </Media>
        </Container>
      </section>

      <PosterRow title={t({ en: "Loved by guests", fa: "محبوب مهمان‌ها" })} items={STAYS} />
      <PosterRow title={t({ en: "Pick your kind of trip", fa: "چه سفری در سر دارید؟" })} items={TRIPS} />

      {/* Three reasons to trust, with pictures. */}
      <section data-tr="sec">
        <Container>
          <div data-tr="row-h">
            <Heading variant="h2">{t({ en: "Every place is one we would send a friend to.", fa: "جایی را معرفی می‌کنیم که دوستمان را هم بفرستیم." })}</Heading>
          </div>
          <Grid cols={{ base: 1, md: 3 }} gap={8}>
            {PROOFS.map((p) => {
              const [title, line] = t(p);
              return (
                <article key={p.img} data-tr="tile">
                  <Media src={`/sites/travel/${p.img}.webp`} alt="" nid="travel-tile" />
                  <Heading variant="h3">{title}</Heading>
                  <Text variant="muted">{line}</Text>
                </article>
              );
            })}
          </Grid>
        </Container>
      </section>

      <PosterRow title={t({ en: "Popular destinations", fa: "مقصدهای پرطرفدار" })} items={t({ en: PLACES_EN, fa: PLACES_FA })} />

      {/* Promises as stickers: facts, not decoration. */}
      <section data-tr="sec">
        <Container>
          <Grid cols={{ base: 1, md: 3 }} gap={8}>
            {PROMISES.map((p) => {
              const [title, line] = t(p);
              return (
                <Stack key={p.stk} gap={2}>
                  <Media src={`/sites/travel/sticker-${p.stk}.svg`} alt="" nid="travel-sticker" ratio="1" data-tr="stk" />
                  <Heading variant="h2" as="h3">
                    {title}
                  </Heading>
                  <Text variant="lead">{line}</Text>
                </Stack>
              );
            })}
          </Grid>
        </Container>
      </section>

      {/* Link groups for people who know what they want. */}
      <div data-tr="links-wrap">
        <Container>
          {LINKS.map((g, i) => (
            <div key={g.en}>
              {i > 0 ? <Divider /> : null}
              <section data-tr="lk">
                <Heading variant="h2">{t(g)}</Heading>
                <ul data-tr="links" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                  {t(g.items).map((l) => (
                    <li key={l}>
                      <Link href="#" variant="subtle" nid="travel-link">
                        {l}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          ))}
        </Container>
      </div>
    </TravelShell>
  );
}
