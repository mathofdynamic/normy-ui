"use client";

import { useRef } from "react";
import { Box, Card, CardBody, Container, Heading, IconButton, Link, Media, Row, Text } from "@/components/normy";
import { useSiteLang, useT } from "@/components/preview/site-lang";

/* ------------------------------------------------------------------ *
 * Headed poster rows: tall photo posters that run off the page edge and
 * fade out, with two round arrows under the far end.
 * ------------------------------------------------------------------ */

export const ROW_LAYOUT = `
[data-tr=sec]{padding-top:80px}
[data-tr=row-h]{margin-bottom:30px}
[data-tr=slide]{position:relative;margin-inline-end:calc((100% - 100vw + var(--tr-rail)) / 2)}
[data-tr=track]{display:flex;gap:20px;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none;padding-inline-end:48px;scroll-behavior:smooth}
[data-tr=track]::-webkit-scrollbar{display:none}
[data-tr=track] > *{scroll-snap-align:start;flex:none}
[data-tr=fade]{position:absolute;inset-block:0;inset-inline-end:0;width:90px;pointer-events:none}
[data-tr=poster]{position:relative;display:block;width:360px;height:440px}
[data-tr=poster] > figure{width:100%;height:100%;aspect-ratio:auto}
[data-tr=poster-text]{position:absolute;z-index:1;inset-inline:20px;inset-block-end:20px}
[data-tr=arrows]{margin-top:32px}
@media (max-width:860px){
  [data-tr=sec]{padding-top:56px}
  [data-tr=row-h]{margin-bottom:20px}
  [data-tr=track]{gap:16px;padding-inline-end:16px}
  [data-tr=fade]{width:36px}
  [data-tr=poster]{width:280px;height:342px}
  [data-tr=arrows]{margin-top:20px}
}
`;

export interface PosterItem {
  img: string;
  en: [string, string];
  fa: [string, string];
}

export function Poster({ item }: { item: PosterItem }) {
  const t = useT();
  const [title, line] = t(item);
  return (
    <Link href="#" variant="subtle" nid="travel-poster" data-tr="poster">
      <Media src={`/sites/travel/${item.img}.webp`} alt="" overlay>
        <Card variant="inverse" nid="travel-poster-text" data-tr="poster-text">
          <CardBody>
            <Heading variant="h3" nid="travel-on-photo">
              {title}
            </Heading>
            <Text nid="travel-poster-line">{line}</Text>
          </CardBody>
        </Card>
      </Media>
    </Link>
  );
}

export function PosterRow({ title, items }: { title: string; items: PosterItem[] }) {
  const lang = useSiteLang();
  const t = useT();
  const track = useRef<HTMLDivElement>(null);
  const rtl = lang === "fa";
  const go = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * (rtl ? -1 : 1) * 380 });
  return (
    <section data-tr="sec">
      <Container>
        <div data-tr="row-h">
          <Heading variant="h2">{title}</Heading>
        </div>
        <div data-tr="slide">
          <div data-tr="track" ref={track}>
            {items.map((it) => (
              <Poster key={it.img} item={it} />
            ))}
          </div>
          <Box nid={rtl ? "travel-fade-rtl" : "travel-fade"} data-tr="fade" aria-hidden />
        </div>
        <Row justify="flex-end" gap={5} data-tr="arrows">
          <IconButton icon={rtl ? "chevron-right" : "chevron-left"} label={t({ en: "Previous", fa: "قبلی" })} variant="soft" size="sm" onClick={() => go(-1)} />
          <IconButton icon={rtl ? "chevron-left" : "chevron-right"} label={t({ en: "Next", fa: "بعدی" })} variant="soft" size="sm" onClick={() => go(1)} />
        </Row>
      </Container>
    </section>
  );
}
