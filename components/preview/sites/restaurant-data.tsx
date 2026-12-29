/* Copy and menu data for the restaurant sample site (Kooze, a charcoal grill and bakery).
   Prices, hours and addresses are samples. Photos are the restaurant-design skill's rendered stand-ins. */

export type L = { en: string; fa: string };

export interface Dish {
  id: string;
  img: string;
  name: L;
  desc: L;
  /** price in GBP for en, toman (thousands) for fa */
  gbp: string;
  toman: number;
  has: L;
  badge?: L;
}

export const IMG = (n: string) => `/sites/restaurant/${n}.jpg`;

export const TABS: Array<{ id: string; label: L; dishes: Dish[] }> = [
  {
    id: "grill",
    label: { en: "From the grill", fa: "از روی منقل" },
    dishes: [
      {
        id: "koobideh",
        img: "kebab",
        name: { en: "Koobideh and saffron rice", fa: "چلوکباب کوبیده" },
        desc: { en: "Two skewers of lamb and beef minced this morning, saffron rice, butter, a charred tomato", fa: "دو سیخ کوبیدهٔ گوسفند و گوساله که همین صبح چرخ شده، برنج زعفرانی، کره و گوجهٔ کبابی" },
        gbp: "16.50",
        toman: 485,
        has: { en: "Contains milk", fa: "حاوی لبنیات" },
      },
      {
        id: "joojeh",
        img: "joojeh",
        name: { en: "Saffron chicken skewers", fa: "جوجه‌کباب زعفرانی" },
        desc: { en: "Thigh pieces kept overnight in saffron, lemon and yoghurt, barberry rice on the side", fa: "ران مرغ که یک شب در زعفران، لیمو و ماست مانده، با زرشک‌پلو" },
        gbp: "15.00",
        toman: 395,
        has: { en: "Contains milk", fa: "حاوی لبنیات" },
        badge: { en: "New", fa: "تازه" },
      },
      {
        id: "stew",
        img: "stew",
        name: { en: "Chicken and chickpea stew", fa: "خوراک مرغ و نخود" },
        desc: { en: "Cooked slowly with tomato and turmeric, finished with yoghurt and coriander", fa: "آرام‌پز با گوجه و زردچوبه، با ماست و گشنیز تازه" },
        gbp: "13.50",
        toman: 320,
        has: { en: "Contains milk", fa: "حاوی لبنیات" },
      },
    ],
  },
  {
    id: "fresh",
    label: { en: "Greens and soup", fa: "سبزی و آش" },
    dishes: [
      {
        id: "grain",
        img: "bowl-grain",
        name: { en: "Chicken and grain plate", fa: "بشقاب مرغ و غلات" },
        desc: { en: "Grilled chicken, brown and wild rice, roast squash, kale, white cheese, green herb sauce", fa: "مرغ کبابی، برنج قهوه‌ای و وحشی، کدوی تنوری، کلم کیل، پنیر سفید و سس سبزی" },
        gbp: "13.00",
        toman: 340,
        has: { en: "Contains milk, sesame", fa: "حاوی لبنیات و کنجد" },
      },
      {
        id: "salad",
        img: "salad",
        name: { en: "Garden salad", fa: "سالاد باغ" },
        desc: { en: "Butter lettuce, tomato, cucumber, radish, pink onion, chickpeas and white cheese", fa: "کاهو، گوجه، خیار، تربچه، پیاز صورتی، نخود و پنیر سفید" },
        gbp: "9.50",
        toman: 210,
        has: { en: "Contains milk", fa: "حاوی لبنیات" },
      },
      {
        id: "ash",
        img: "ash",
        name: { en: "Herb and noodle soup", fa: "آش رشته" },
        desc: { en: "Spinach, parsley and leek with three kinds of beans, hand-cut noodles, whey and crisp onion", fa: "اسفناج، جعفری و تره با سه جور حبوبات، رشتهٔ دست‌ساز، کشک و پیاز داغ" },
        gbp: "9.00",
        toman: 195,
        has: { en: "Contains milk, wheat", fa: "حاوی لبنیات و گندم" },
      },
    ],
  },
  {
    id: "oven",
    label: { en: "Bread oven", fa: "نان و کوره" },
    dishes: [
      {
        id: "pizza",
        img: "pizza",
        name: { en: "Oven pizza with cured beef", fa: "پیتزای کوره‌ای با گوشت دودی" },
        desc: { en: "Dough rested for two days, tomato, mozzarella, cured beef, olives and basil", fa: "خمیری که دو روز استراحت کرده، گوجه، موتزارلا، گوشت دودی، زیتون و ریحان" },
        gbp: "14.00",
        toman: 360,
        has: { en: "Contains milk, wheat", fa: "حاوی لبنیات و گندم" },
      },
      {
        id: "barbari",
        img: "flatbread",
        name: { en: "Barbari, baked to order", fa: "نان بربری داغ" },
        desc: { en: "Sesame and nigella on a long flatbread, four minutes in the oven once you order", fa: "نان بلند با کنجد و سیاه‌دانه که بعد از سفارش شما چهار دقیقه در کوره می‌پزد" },
        gbp: "4.50",
        toman: 65,
        has: { en: "Contains wheat, sesame", fa: "حاوی گندم و کنجد" },
      },
      {
        id: "eggs",
        img: "eggs",
        name: { en: "Skillet eggs", fa: "املت تابه‌ای" },
        desc: { en: "Four free-range eggs baked in tomato and pepper, white cheese and dried mint", fa: "چهار تخم‌مرغ محلی در گوجه و فلفل، پنیر سفید و نعناع خشک" },
        gbp: "11.00",
        toman: 240,
        has: { en: "Contains eggs, milk", fa: "حاوی تخم‌مرغ و لبنیات" },
      },
    ],
  },
];

export const BRANCHES: Array<{ id: string; name: L; hours: L; address: L; phone: string; phoneFa: string; note: L }> = [
  {
    id: "riverside",
    name: { en: "Riverside", fa: "شعبهٔ جردن" },
    hours: { en: "Open today 11:00 to 23:00", fa: "امروز ۱۱:۰۰ تا ۲۳:۰۰ باز است" },
    address: { en: "14 Wharf Road, by the footbridge", fa: "بلوار نلسون ماندلا، نبش کوچهٔ طاهری، پلاک ۱۴" },
    phone: "+442079460210",
    phoneFa: "+982188001122",
    note: { en: "Garden tables in summer, step-free entrance", fa: "میزهای حیاط در تابستان، ورودی بدون پله" },
  },
  {
    id: "market",
    name: { en: "Market Hall", fa: "شعبهٔ پونک" },
    hours: { en: "Open today 11:30 to 22:30", fa: "امروز ۱۱:۳۰ تا ۲۲:۳۰ باز است" },
    address: { en: "Unit 6, Corn Exchange, Market Street", fa: "میدان پونک، خیابان سردارجنگل، پلاک ۸۰" },
    phone: "+442079460211",
    phoneFa: "+982144001133",
    note: { en: "Counter seats and the fastest collection", fa: "صندلی‌های کنار پیشخوان و سریع‌ترین تحویل حضوری" },
  },
  {
    id: "north",
    name: { en: "North Park", fa: "شعبهٔ تجریش" },
    hours: { en: "Open today 12:00 to 23:30", fa: "امروز ۱۲:۰۰ تا ۲۳:۳۰ باز است" },
    address: { en: "2 Parkside Parade, opposite the gates", fa: "میدان تجریش، خیابان دربند، پلاک ۶" },
    phone: "+442079460212",
    phoneFa: "+982122001144",
    note: { en: "A back room for up to thirty guests", fa: "سالن پشتی برای حداکثر سی مهمان" },
  },
];

/** Persian phone display: +982188001122 → ۰۲۱ ۸۸۰۰ ۱۱۲۲ (digits converted by the caller). */
export const faPhone = (p: string) => `0${p.slice(3, 5)} ${p.slice(5, 9)} ${p.slice(9)}`;
/** English phone display: +442079460210 → 020 7946 0210 */
export const enPhone = (p: string) => `0${p.slice(3, 5)} ${p.slice(5, 9)} ${p.slice(9)}`;
