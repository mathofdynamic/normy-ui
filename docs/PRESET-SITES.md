# Preset sources: categories and reference sites

Input list for the design-system-extractor agents. Each site becomes a skill; each skill becomes a Studio preset.

## Two axes, not one

A preset is **look × structure**:

- **Look** (design system): colours, type, spacing, buttons, motion. Comes from the extracted skill. Already done: Apple, Clerk, Cloudflare, Lusion, Ramp, Raycast, Resend, Warp.
- **Structure** (category kit): which pages and sections the category needs, and the conversion patterns. E-commerce needs a product page, cart, checkout, trust badges, price and discount display. A resume needs a hero, work list, projects and contact.

Iranian sites are mostly worth extracting for **structure, conversion and Persian conventions** (RTL, Persian fonts, Toman prices, Jalali dates, installment and "Persian-first" trust signals). International sites are mostly worth extracting for **look**. A user picks a category (structure), then a look, and the language/region setting adds the RTL and locale layer.

## Setup questions this list supports

1. What are you building? (category below)
2. Region and language: Persian (RTL) / English / both
3. Look: preset skills that fit the category, Persian ones first if Persian was chosen

## Categories

| # | Category | International | Iran |
|---|---|---|---|
| 1 | Online shop, general / marketplace | amazon.com, apple.com/store, ikea.com | digikala.com, technolife.com, basalam.com, torob.com |
| 2 | Fashion and beauty shop | aesop.com, ssense.com, glossier.com, gymshark.com | khanoumi.com, modiseh.com, banimode.com |
| 3 | Single product / launch page | apple.com (product pages), nothing.tech, oura.com, teenage.engineering | (rare; use Digikala product page for structure) |
| 4 | SaaS / startup landing | linear.app, stripe.com, vercel.com, notion.com, framer.com | arvancloud.ir, liara.ir, hamravesh.com, kavenegar.com |
| 5 | Fintech, bank, crypto, payments | wise.com, revolut.com, mercury.com, monzo.com | blubank.com, nobitex.ir, wallex.ir, zarinpal.com, snapppay.ir |
| 6 | Resume / personal portfolio | brittanychiang.com, rauno.me, paco.me, bruno-simon.com | (few strong ones; pull structure from jobinja.ir / jobvision.ir profiles) |
| 7 | Creative agency / studio | lusion.co, locomotive.ca, basement.studio, pentagram.com | (pick 2–3 award-listed Tehran studios after a quick search) |
| 8 | Restaurant, café, food delivery | sweetgreen.com, dishoom.com, noma.dk | snappfood.ir, okala.com, snapp.market |
| 9 | Travel, hotels, booking | airbnb.com, booking.com, aman.com | alibaba.ir, flytoday.ir, snapptrip.com, jabama.com, jajiga.com |
| 10 | Health, clinic, doctor booking | oura.com, hims.com, onemedical.com, headspace.com | paziresh24.com, doctoreto.com, snapp.doctor |
| 11 | Education, courses | duolingo.com, masterclass.com, brilliant.org | faradars.org, maktabkhooneh.org, quera.org |
| 12 | Media, news, blog, magazine | theverge.com, medium.com, press.stripe.com | zoomit.ir, digiato.com, virgool.io, varzesh3.com |
| 13 | Video, music, books (streaming) | netflix.com, spotify.com, audible.com | filimo.com, namava.ir, aparat.com, fidibo.com, taaghche.com |
| 14 | Classifieds, real estate, cars | zillow.com, compass.com, carvana.com | divar.ir, sheypoor.com, kilid.com, bama.ir, karnameh.com |
| 15 | Jobs and hiring | wellfound.com, linkedin.com/jobs | jobinja.ir, jobvision.ir, e-estekhdam.com |
| 16 | Insurance and services comparison | lemonade.com, root insurance (joinroot.com) | bimito.com, azki.com, bimebazar.com |
| 17 | Ride, mobility, super-app | uber.com, lyft.com | snapp.ir, tapsi.ir |
| 18 | Automotive / premium hardware | tesla.com, polestar.com, rivian.com, porsche.com | (structure only from bama.ir) |
| 19 | Docs and developer portals | stripe.com/docs, vercel.com/docs, mintlify.com | docs.arvancloud.ir, docs.liara.ir |
| 20 | Dashboards / admin apps | linear.app, vercel.com (dashboard), stripe dashboard | arvancloud panel, zarinpal panel (logged in) |

## Wave 1 (start here, about 24 sites)

Covers the categories most users will pick, both markets.

- **Iran structure (10):** digikala.com, khanoumi.com, technolife.com, basalam.com, snappfood.ir, alibaba.ir, jabama.com, filimo.com, zoomit.ir, blubank.com
- **International look (14):** linear.app, stripe.com, vercel.com, framer.com, notion.com, aesop.com, ssense.com, glossier.com, airbnb.com, wise.com, revolut.com, oura.com, duolingo.com, brittanychiang.com

Wave 2: the rest of the table. Wave 3: dashboards and docs (need logins).

## Practical notes for the agent fleet

- Many Iranian sites block foreign IPs and many international ones are slow or blocked from Iran. Run Iranian extractions from an Iranian IP and international ones through a non-Iranian route.
- Snapp, Tapsi, Snappfood are app-first; their websites are thin. Extract them for structure only.
- Extract design language, never content, logos, photos or brand names. Presets ship as "style of", with the user's own brand.
- Persian layer to capture from every Iranian site: font family and sizes (Vazirmatn / IRANSans / Yekan Bakh style), RTL mirroring rules, number style (Persian digits), price format (تومان, discount badge), Jalali dates, trust badges (اینماد, ساماندهی), installment and "free shipping" patterns.
