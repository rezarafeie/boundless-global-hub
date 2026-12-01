// Demo catalogue for the redesign preview. Titles mirror existing Rafiei Academy
// courses; descriptions, numbers and lesson lists are placeholders for layout review.

export type Lesson = {
  id: string;
  title: string;
  duration: number; // seconds
  free?: boolean;
  type?: "video" | "pdf" | "quiz";
  src: string;
};

export type Module = { id: string; title: string; lessons: Lesson[] };

export type Course = {
  slug: string;
  title: string;
  subtitle: string;
  category: CategoryId;
  level: "مقدماتی" | "متوسط" | "پیشرفته" | "همه سطوح";
  price: number; // Toman, 0 = free
  oldPrice?: number;
  rating: number;
  reviews: number;
  students: number;
  image: string;
  badge?: string;
  outcomes: string[];
  forWho: string[];
  modules: Module[];
  updated: string;
};

export type CategoryId = "business" | "income" | "ai" | "personal" | "free";

export const categories: { id: CategoryId | "all"; label: string; icon: string }[] = [
  { id: "all", label: "همه دوره‌ها", icon: "LayoutGrid" },
  { id: "business", label: "کسب‌وکار", icon: "Briefcase" },
  { id: "income", label: "درآمد ارزی", icon: "Globe" },
  { id: "ai", label: "هوش مصنوعی", icon: "Sparkles" },
  { id: "personal", label: "توسعه فردی", icon: "Brain" },
  { id: "free", label: "رایگان", icon: "Gift" },
];

const SAMPLE_VIDEOS = [
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
];

const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=960&q=70`;

function buildModules(slug: string, spec: [string, string[]][]): Module[] {
  let n = 0;
  return spec.map(([title, lessons], mi) => ({
    id: `${slug}-m${mi + 1}`,
    title,
    lessons: lessons.map((t, li) => {
      n += 1;
      return {
        id: `${slug}-l${n}`,
        title: t,
        duration: 240 + ((n * 137) % 1300),
        free: mi === 0 && li < 2,
        type: t.startsWith("فایل") ? "pdf" : t.startsWith("آزمون") ? "quiz" : "video",
        src: SAMPLE_VIDEOS[n % SAMPLE_VIDEOS.length],
      } as Lesson;
    }),
  }));
}

export const courses: Course[] = [
  {
    slug: "boundless",
    title: "شروع بدون مرز",
    subtitle: "از صفر تا اولین درآمد ارزی؛ مسیر کامل ساخت کسب‌وکار بین‌المللی آنلاین",
    category: "income",
    level: "همه سطوح",
    price: 4_900_000,
    oldPrice: 7_500_000,
    rating: 4.9,
    reviews: 1840,
    students: 12400,
    image: img("photo-1486312338219-ce68d2c6f44d"),
    badge: "پرفروش‌ترین",
    updated: "آذر ۱۴۰۵",
    outcomes: [
      "انتخاب بازار و محصول مناسب برای فروش بین‌المللی",
      "ساخت فروشگاه و صفحه فرود بدون نیاز به برنامه‌نویسی",
      "دریافت پول ارزی و نقد کردن امن آن",
      "اجرای کمپین تبلیغاتی و رسیدن به اولین فروش",
      "استفاده از هوش مصنوعی برای تولید محتوا و پشتیبانی",
      "ساخت سیستم فروش تکرارپذیر و مقیاس‌پذیر",
    ],
    forWho: ["کسی که می‌خواهد درآمد دلاری داشته باشد", "صاحبان کسب‌وکار که می‌خواهند بین‌المللی شوند", "فریلنسرها و تولیدکنندگان محتوا"],
    modules: buildModules("boundless", [
      ["شروع مسیر", ["خوش‌آمدگویی و نقشه راه دوره", "ذهنیت کسب‌وکار بدون مرز", "فایل کارپوشه هفته اول"]],
      ["پیدا کردن ایده و بازار", ["چطور بازار پرتقاضا پیدا کنیم", "تحلیل رقبا با ابزارهای رایگان", "اعتبارسنجی ایده در ۷ روز", "آزمون فصل دوم"]],
      ["ساخت محصول و فروشگاه", ["انتخاب پلتفرم مناسب", "ساخت صفحه فرود حرفه‌ای", "قیمت‌گذاری بین‌المللی", "راه‌اندازی درگاه پرداخت ارزی"]],
      ["بازاریابی و فروش", ["استراتژی محتوا در شبکه‌های اجتماعی", "تبلیغات هدفمند با بودجه کم", "ایمیل مارکتینگ و قیف فروش", "تحلیل داده و بهینه‌سازی"]],
      ["مقیاس و اتوماسیون", ["استفاده از هوش مصنوعی در کسب‌وکار", "برون‌سپاری و ساخت تیم", "جمع‌بندی و قدم بعدی"]],
    ]),
  },
  {
    slug: "instagram",
    title: "اصول اینستاگرام",
    subtitle: "رشد پیج، تولید محتوای اثرگذار و فروش از اینستاگرام با روش‌های آزموده",
    category: "business",
    level: "مقدماتی",
    price: 1_900_000,
    oldPrice: 2_900_000,
    rating: 4.8,
    reviews: 920,
    students: 8300,
    image: img("photo-1498050108023-c5249f4df085"),
    badge: "جدید",
    updated: "آبان ۱۴۰۵",
    outcomes: ["طراحی هویت بصری پیج", "ساخت تقویم محتوایی ۳۰ روزه", "ریلز وایرال و الگوریتم", "تبدیل فالوور به مشتری"],
    forWho: ["کسب‌وکارهای کوچک", "تولیدکنندگان محتوا", "فروشندگان آنلاین"],
    modules: buildModules("instagram", [
      ["مبانی", ["معرفی دوره", "الگوریتم اینستاگرام در ۱۴۰۵", "بهینه‌سازی پروفایل"]],
      ["محتوا", ["ایده‌یابی بی‌پایان", "ساخت ریلز با موبایل", "کپشن‌نویسی فروش‌محور", "فایل قالب‌های آماده"]],
      ["فروش", ["دایرکت مارکتینگ", "همکاری با اینفلوئنسرها", "آزمون پایانی"]],
    ]),
  },
  {
    slug: "smart-life",
    title: "زندگی هوشمند | شروع با هوش مصنوعی",
    subtitle: "یادگیری عملی ابزارهای هوش مصنوعی برای کار، یادگیری و زندگی روزمره",
    category: "ai",
    level: "مقدماتی",
    price: 0,
    rating: 4.9,
    reviews: 3100,
    students: 26800,
    image: img("photo-1485827404703-89b55fcc595e"),
    badge: "رایگان",
    updated: "آذر ۱۴۰۵",
    outcomes: ["کار با چت‌بات‌ها و پرامپت‌نویسی", "ساخت تصویر و ویدیو با AI", "خودکارسازی کارهای تکراری"],
    forWho: ["همه علاقه‌مندان", "دانشجویان", "کارمندان و مدیران"],
    modules: buildModules("smart-life", [
      ["آشنایی", ["هوش مصنوعی چیست؟", "نصب و راه‌اندازی ابزارها", "اولین پرامپت"]],
      ["کاربردها", ["نوشتن و ترجمه", "ساخت تصویر", "خلاصه‌سازی و یادگیری سریع", "فایل دفترچه پرامپت"]],
    ]),
  },
  {
    slug: "passive-income",
    title: "درآمد غیرفعال با هوش مصنوعی",
    subtitle: "ساخت منابع درآمد غیرفعال با محصولات دیجیتال و ابزارهای هوش مصنوعی",
    category: "ai",
    level: "متوسط",
    price: 0,
    rating: 4.7,
    reviews: 1250,
    students: 15200,
    image: img("photo-1677442136019-21780ecad995"),
    badge: "رایگان",
    updated: "مهر ۱۴۰۵",
    outcomes: ["شناخت مدل‌های درآمد غیرفعال", "ساخت محصول دیجیتال با AI", "فروش خودکار"],
    forWho: ["فریلنسرها", "تولیدکنندگان محتوا"],
    modules: buildModules("passive-income", [
      ["مقدمه", ["درآمد غیرفعال واقعی", "اشتباهات رایج"]],
      ["اجرا", ["ساخت اولین محصول", "انتشار در مارکت‌پلیس‌ها", "آزمون"]],
    ]),
  },
  {
    slug: "wealth",
    title: "دوره ثروت",
    subtitle: "سواد مالی، مدیریت پول و سرمایه‌گذاری هوشمندانه برای ساخت آینده مالی",
    category: "personal",
    level: "همه سطوح",
    price: 2_400_000,
    oldPrice: 3_200_000,
    rating: 4.8,
    reviews: 760,
    students: 5400,
    image: img("photo-1460925895917-afdab827c52f"),
    updated: "شهریور ۱۴۰۵",
    outcomes: ["بودجه‌بندی شخصی", "ذهنیت ثروت", "اصول سرمایه‌گذاری"],
    forWho: ["همه کسانی که می‌خواهند وضعیت مالی بهتری داشته باشند"],
    modules: buildModules("wealth", [
      ["ذهنیت", ["باورهای پولی", "قانون جذب واقعی"]],
      ["مدیریت پول", ["بودجه‌بندی ۵۰/۳۰/۲۰", "صندوق اضطراری", "فایل اکسل بودجه"]],
      ["سرمایه‌گذاری", ["انواع دارایی‌ها", "ریسک و بازده", "آزمون پایانی"]],
    ]),
  },
  {
    slug: "american-business",
    title: "کسب‌وکار آمریکایی",
    subtitle: "ثبت شرکت، حساب بانکی و فروش در بازار آمریکا از هر جای دنیا",
    category: "income",
    level: "متوسط",
    price: 0,
    rating: 4.8,
    reviews: 640,
    students: 9800,
    image: img("photo-1449824913935-59a10b8d2000"),
    badge: "رایگان",
    updated: "مهر ۱۴۰۵",
    outcomes: ["ثبت LLC", "افتتاح حساب بانکی", "اتصال درگاه پرداخت"],
    forWho: ["کارآفرینان", "فروشندگان آنلاین"],
    modules: buildModules("american-business", [
      ["مقدمه", ["چرا آمریکا؟", "نقشه راه"]],
      ["اجرا", ["ثبت شرکت قدم به قدم", "حساب بانکی", "درگاه پرداخت"]],
    ]),
  },
  {
    slug: "change",
    title: "پروژه تغییر",
    subtitle: "برنامه ۲۱ روزه ساخت عادت‌های جدید و تغییر پایدار سبک زندگی",
    category: "personal",
    level: "مقدماتی",
    price: 0,
    rating: 4.9,
    reviews: 2200,
    students: 19400,
    image: img("photo-1506126613408-eca07ce68773"),
    badge: "رایگان",
    updated: "مرداد ۱۴۰۵",
    outcomes: ["عادت‌سازی علمی", "برنامه‌ریزی روزانه", "مدیریت انرژی"],
    forWho: ["هر کسی که می‌خواهد تغییر کند"],
    modules: buildModules("change", [
      ["هفته اول", ["شروع تغییر", "شناخت خود"]],
      ["هفته دوم و سوم", ["عادت‌های کوچک", "ثبات و پیگیری", "جمع‌بندی"]],
    ]),
  },
  {
    slug: "boundless-taste",
    title: "مزه بدون مرز",
    subtitle: "تجربه رایگان و کوتاه از دنیای کسب‌وکار بین‌المللی پیش از شروع مسیر اصلی",
    category: "free",
    level: "مقدماتی",
    price: 0,
    rating: 4.8,
    reviews: 1500,
    students: 22000,
    image: img("photo-1521737604893-d14cc237f11d"),
    badge: "رایگان",
    updated: "آذر ۱۴۰۵",
    outcomes: ["آشنایی با مدل‌های درآمد ارزی", "اولین قدم عملی"],
    forWho: ["تازه‌کارها"],
    modules: buildModules("boundless-taste", [["جلسات", ["جلسه اول", "جلسه دوم", "جلسه سوم"]]]),
  },
];

export const getCourse = (slug?: string) => courses.find((c) => c.slug === slug);

export const allLessons = (c: Course) => c.modules.flatMap((m) => m.lessons);

export const courseDuration = (c: Course) => allLessons(c).reduce((s, l) => s + l.duration, 0);

const faDigits = "۰۱۲۳۴۵۶۷۸۹";
export const fa = (v: number | string) => String(v).replace(/\d/g, (d) => faDigits[+d]);

export const toman = (n: number) => (n === 0 ? "رایگان" : `${fa(n.toLocaleString("en-US"))} تومان`);

export const compact = (n: number) =>
  n >= 1000 ? `${fa((n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, ""))} هزار` : fa(n);

export const mmss = (s: number) => {
  const m = Math.floor(s / 60);
  const ss = Math.floor(s % 60);
  return fa(`${m}:${String(ss).padStart(2, "0")}`);
};

export const hours = (s: number) => {
  const h = Math.floor(s / 3600);
  const m = Math.round((s % 3600) / 60);
  return h ? `${fa(h)} ساعت${m ? ` و ${fa(m)} دقیقه` : ""}` : `${fa(m)} دقیقه`;
};

export const enrollUrl = (slug: string) => `https://academy.rafiei.co/enroll?course=${slug}`;

export const testimonials = [
  { name: "سارا م.", role: "دانشجوی شروع بدون مرز", text: "بعد از سه ماه اولین فروش دلاری‌ام رو گرفتم. مهم‌ترین چیز برام پشتیبانی و تمرین‌های هفتگی بود." },
  { name: "امیرحسین ک.", role: "صاحب فروشگاه آنلاین", text: "با دوره اینستاگرام فروش پیجم دو برابر شد. محتوای دوره کاملاً کاربردی و به‌روزه." },
  { name: "نگار ر.", role: "طراح گرافیک", text: "زندگی هوشمند دید من رو به هوش مصنوعی عوض کرد. الان نصف کارهای تکراری رو خودکار کردم." },
  { name: "محمد ج.", role: "کارمند و فریلنسر", text: "پخش ویدیوها سریع و بدون قطعیه و می‌تونم از همون جایی که موندم ادامه بدم." },
];

export const faqs = [
  { q: "بعد از خرید، دسترسی به دوره چطور است؟", a: "بلافاصله پس از پرداخت، دوره در پنل کاربری شما فعال می‌شود و دسترسی آن دائمی است؛ به‌روزرسانی‌های بعدی هم رایگان در اختیار شماست." },
  { q: "آیا ویدیوها را می‌توانم روی موبایل ببینم؟", a: "بله. پخش‌کننده برای موبایل بهینه شده، کیفیت متناسب با اینترنت شما انتخاب می‌شود و پیشرفت شما بین دستگاه‌ها ذخیره می‌شود." },
  { q: "اگر دوره را دوست نداشتم چه؟", a: "برای دوره‌های پولی ضمانت بازگشت وجه دارید؛ کافی است با پشتیبانی در تماس باشید." },
  { q: "پشتیبانی چطور انجام می‌شود؟", a: "از طریق پیام‌رسان آکادمی، تلگرام و بله؛ تیم پشتیبانی و منتورها پاسخ سؤال‌های شما را می‌دهند." },
  { q: "گواهی پایان دوره دارد؟", a: "بله، پس از تکمیل همه جلسات و آزمون‌ها، گواهی معتبر آکادمی رفیعی برای شما صادر می‌شود." },
];
