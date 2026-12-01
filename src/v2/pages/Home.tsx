import { Link } from "react-router-dom";
import {
  ArrowLeft, Award, Briefcase, Brain, CheckCircle2, Gift, Globe, Headphones, Infinity as InfinityIcon,
  LayoutGrid, PlayCircle, Quote, Smartphone, Sparkles, Star, Zap, Plus,
} from "lucide-react";
import Layout from "../components/Layout";
import CourseCard from "../components/CourseCard";
import Img from "../components/Img";
import { categories, courses, faqs, testimonials, fa } from "../data";

const catIcons = { LayoutGrid, Briefcase, Globe, Sparkles, Brain, Gift } as const;

function SectionHead({ title, sub, to }: { title: string; sub?: string; to?: string }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-6">
      <div>
        <h2 className="v2-title">{title}</h2>
        {sub && <p className="v2-muted mt-2 text-[14px]">{sub}</p>}
      </div>
      {to && (
        <Link to={to} className="flex items-center gap-1 text-[14px] font-bold shrink-0 hover:gap-2 transition-all">
          مشاهده همه <ArrowLeft className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-[rgb(var(--ink))] text-white">
      <div className="absolute inset-0 v2-grid-bg" />
      <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-[rgb(var(--brand))]/20 blur-3xl" />
      <div className="relative v2-container py-14 sm:py-20 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
        <div className="v2-fade">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[13px]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> بیش از {fa("۱۰۰")} هزار دانشجو در مسیر یادگیری
          </span>
          <h1 className="mt-5 text-[34px] leading-[1.35] sm:text-5xl sm:leading-[1.3] font-extrabold tracking-tight">
            مهارتی یاد بگیر که <span className="text-[rgb(var(--brand))]">زندگی‌ات</span> را تغییر بدهد
          </h1>
          <p className="mt-5 text-zinc-300 text-[16px] leading-8 max-w-xl">
            دوره‌های عملی کسب‌وکار، درآمد ارزی، هوش مصنوعی و توسعه فردی؛ با تمرین واقعی، پشتیبانی واقعی و دسترسی همیشگی.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/courses" className="v2-btn-brand">مشاهده دوره‌ها <ArrowLeft className="w-4 h-4" /></Link>
            <Link to="/courses?cat=free" className="v2-btn bg-white/10 hover:bg-white/15 text-white">
              <PlayCircle className="w-5 h-5" /> شروع رایگان
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-3 gap-4 max-w-md">
            {[
              ["+۱۰۰ هزار", "دانشجو"],
              ["+۴۰", "دوره و کارگاه"],
              ["۴٫۹ از ۵", "رضایت"],
            ].map(([n, l]) => (
              <div key={l}>
                <div className="text-2xl font-extrabold">{n}</div>
                <div className="text-[13px] text-zinc-400 mt-1">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative hidden lg:block">
          <div className="relative rounded-3xl overflow-hidden aspect-[4/3] ring-1 ring-white/10 shadow-2xl">
            <Img src={courses[0].image} alt="" eager className="absolute inset-0 w-full h-full object-cover" sizes="600px" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            <Link to="/course/boundless" className="absolute inset-0 grid place-items-center group" aria-label="پیش‌نمایش دوره">
              <span className="grid place-items-center w-20 h-20 rounded-full bg-[rgb(var(--brand))] text-[rgb(var(--brand-ink))] group-hover:scale-110 transition shadow-[0_0_0_12px_rgba(255,193,7,.25)]">
                <PlayCircle className="w-9 h-9" />
              </span>
            </Link>
            <div className="absolute bottom-5 right-5 left-5 flex items-end justify-between">
              <div>
                <div className="text-[13px] text-zinc-300">دوره ویژه</div>
                <div className="text-xl font-extrabold">{courses[0].title}</div>
              </div>
              <div className="flex items-center gap-1 text-[14px]"><Star className="w-4 h-4 fill-amber-400 text-amber-400" />{fa(courses[0].rating)}</div>
            </div>
          </div>
          <div className="absolute -bottom-6 -right-6 bg-white text-zinc-900 rounded-2xl p-4 shadow-xl flex items-center gap-3 v2-fade">
            <span className="grid place-items-center w-11 h-11 rounded-xl bg-emerald-100 text-emerald-600"><Award className="w-6 h-6" /></span>
            <div>
              <div className="font-extrabold text-[14px]">گواهی پایان دوره</div>
              <div className="text-[12px] text-zinc-500">معتبر و قابل استعلام</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Categories() {
  return (
    <section className="v2-container -mt-7 relative z-10">
      <div className="v2-card p-2 sm:p-3 shadow-[0_20px_40px_-24px_rgba(0,0,0,.3)] flex gap-2 overflow-x-auto no-scrollbar">
        {categories.map((c) => {
          const I = catIcons[c.icon as keyof typeof catIcons];
          return (
            <Link
              key={c.id}
              to={c.id === "all" ? "/courses" : `/courses?cat=${c.id}`}
              className="flex items-center gap-2 px-4 h-12 rounded-xl hover:bg-zinc-100 transition text-[14px] font-medium whitespace-nowrap flex-1 justify-center"
            >
              <I className="w-5 h-5 text-zinc-500" /> {c.label}
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function Featured() {
  const paid = courses.filter((c) => c.price > 0);
  return (
    <section className="v2-container mt-16">
      <SectionHead title="دوره‌های ویژه" sub="محبوب‌ترین مسیرهای یادگیری آکادمی" to="/courses" />
      <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0">
        {paid.map((c, i) => (
          <div key={c.slug} className="snap-start shrink-0 w-[80%] sm:w-auto"><CourseCard c={c} eager={i < 2} /></div>
        ))}
      </div>
    </section>
  );
}

function FreeStrip() {
  const free = courses.filter((c) => c.price === 0).slice(0, 4);
  return (
    <section className="mt-20 bg-emerald-50/60 border-y border-emerald-100 py-14">
      <div className="v2-container">
        <SectionHead title="رایگان شروع کن" sub="قبل از هر خریدی، با دوره‌های رایگان کیفیت آموزش را تجربه کن" to="/courses?cat=free" />
        <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto no-scrollbar snap-x -mx-4 px-4 sm:mx-0 sm:px-0">
          {free.map((c) => (
            <div key={c.slug} className="snap-start shrink-0 w-[72%] sm:w-auto"><CourseCard c={c} /></div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Why() {
  const items = [
    { I: Zap, t: "پخش سریع و بدون قطعی", d: "پخش‌کننده اختصاصی با سرعت بالا روی اینترنت ایران و امکان تغییر سرعت پخش." },
    { I: Smartphone, t: "بهینه برای موبایل", d: "هر جا و هر زمان؛ ادامه یادگیری دقیقاً از همان ثانیه‌ای که متوقف کردی." },
    { I: Headphones, t: "پشتیبانی واقعی", d: "تیم پشتیبانی و منتورها در پیام‌رسان آکادمی، تلگرام و بله پاسخگوی شما هستند." },
    { I: InfinityIcon, t: "دسترسی همیشگی", d: "یک‌بار ثبت‌نام، دسترسی دائمی به همه جلسات و به‌روزرسانی‌های رایگان." },
    { I: Award, t: "گواهی معتبر", d: "پس از تکمیل دوره و آزمون‌ها، گواهی آکادمی رفیعی را دریافت می‌کنی." },
    { I: CheckCircle2, t: "یادگیری عملی", d: "تمرین، کارپوشه و پروژه واقعی در هر فصل؛ نه فقط تئوری." },
  ];
  return (
    <section id="about" className="v2-container mt-20 scroll-mt-24">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <h2 className="v2-title">چرا آکادمی رفیعی؟</h2>
        <p className="v2-muted mt-3 text-[15px] leading-7">ما آموزش را تا جایی همراهی می‌کنیم که به نتیجه برسی؛ از اولین جلسه تا اولین درآمد.</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(({ I, t, d }) => (
          <div key={t} className="v2-card p-6 hover:border-zinc-300 transition">
            <span className="grid place-items-center w-12 h-12 rounded-2xl bg-[rgb(var(--brand))]/15 text-amber-700"><I className="w-6 h-6" /></span>
            <h3 className="mt-4 font-extrabold text-[17px]">{t}</h3>
            <p className="mt-2 text-[14px] leading-7 text-zinc-500">{d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Instructor() {
  return (
    <section className="v2-container mt-20">
      <div className="rounded-3xl bg-[rgb(var(--ink))] text-white overflow-hidden grid md:grid-cols-[1fr_1.4fr]">
        <div className="relative min-h-[260px]">
          {/* Placeholder: replace with the instructor's real photo */}
          <div className="absolute inset-0 bg-gradient-to-br from-amber-300 via-amber-500 to-zinc-900 grid place-items-center">
            <span className="text-[120px] font-extrabold text-white/90 leading-none">ر</span>
          </div>
        </div>
        <div className="p-8 sm:p-12">
          <span className="text-[rgb(var(--brand))] text-[13px] font-bold">مدرس و بنیان‌گذار</span>
          <h2 className="mt-2 text-3xl font-extrabold">رضا رفیعی</h2>
          <p className="mt-4 text-zinc-300 leading-8 text-[15px]">
            کارآفرین و مدرس کسب‌وکار بین‌المللی؛ کسی که هزاران نفر را در مسیر ساخت درآمد ارزی، کسب‌وکار آنلاین و استفاده از هوش مصنوعی همراهی کرده است.
            در آکادمی رفیعی، تجربه‌های واقعی میدان را به زبان ساده و قابل اجرا آموزش می‌دهیم.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-4 max-w-md">
            {[["+۱۰", "سال تجربه"], ["+۱۰۰K", "دانشجو"], ["+۴۰", "دوره"]].map(([n, l]) => (
              <div key={l} className="rounded-2xl bg-white/5 p-4 text-center">
                <div className="text-xl font-extrabold">{n}</div>
                <div className="text-[12px] text-zinc-400 mt-1">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  return (
    <section className="mt-20">
      <div className="v2-container">
        <SectionHead title="تجربه دانشجوها" sub="نتیجه‌ها از زبان خود آن‌ها" />
      </div>
      <div className="flex gap-4 overflow-x-auto no-scrollbar snap-x px-4 sm:px-6 lg:px-[max(2rem,calc((100vw-1240px)/2+2rem))]">
        {testimonials.map((t) => (
          <figure key={t.name} className="snap-start shrink-0 w-[85%] sm:w-[380px] v2-card p-6">
            <Quote className="w-8 h-8 text-[rgb(var(--brand))]" />
            <blockquote className="mt-3 text-[15px] leading-8 text-zinc-700">{t.text}</blockquote>
            <figcaption className="mt-5 flex items-center gap-3">
              <span className="grid place-items-center w-10 h-10 rounded-full bg-zinc-100 font-bold">{t.name[0]}</span>
              <span>
                <span className="block font-bold text-[14px]">{t.name}</span>
                <span className="block text-[12px] text-zinc-500">{t.role}</span>
              </span>
              <span className="mr-auto flex">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />)}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="v2-container mt-20 scroll-mt-24 max-w-3xl">
      <h2 className="v2-title text-center mb-8">سؤالات متداول</h2>
      <div className="space-y-3">
        {faqs.map((f, i) => (
          <details key={i} className="v2-card group" open={i === 0}>
            <summary className="flex items-center justify-between gap-4 p-5 cursor-pointer font-bold text-[15px]">
              {f.q}
              <Plus className="v2-acc-icon w-5 h-5 shrink-0 transition-transform" />
            </summary>
            <p className="px-5 pb-5 -mt-1 text-[14px] leading-7 text-zinc-600">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function Cta() {
  return (
    <section className="v2-container mt-20">
      <div className="rounded-3xl bg-[rgb(var(--brand))] text-[rgb(var(--brand-ink))] p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-right">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold">نمی‌دانی از کجا شروع کنی؟</h2>
          <p className="mt-2 text-[15px] opacity-80">با تست هوشمند، مسیر یادگیری مناسب خودت را در ۳ دقیقه پیدا کن.</p>
        </div>
        <a href="https://academy.rafiei.co/smart-test-v2" className="v2-btn-dark shrink-0">شروع تست رایگان <ArrowLeft className="w-4 h-4" /></a>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <Layout>
      <Hero />
      <Categories />
      <Featured />
      <FreeStrip />
      <Why />
      <Instructor />
      <Testimonials />
      <Faq />
      <Cta />
    </Layout>
  );
}
