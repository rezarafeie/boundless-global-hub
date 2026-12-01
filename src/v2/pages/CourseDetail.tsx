import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Award, BarChart3, CalendarClock, Check, ChevronDown, Clock, FileText, Headphones, HelpCircle,
  Infinity as InfinityIcon, Lock, PlayCircle, ShieldCheck, Smartphone, Star, Users, X,
} from "lucide-react";
import Layout from "../components/Layout";
import Img from "../components/Img";
import CourseCard from "../components/CourseCard";
import NotFound from "./NotFound";
import { Faq } from "./Home";
import { Course, allLessons, compact, courseDuration, courses, enrollUrl, fa, getCourse, hours, mmss, testimonials, toman } from "../data";

function useCountdown(hoursLeft = 47) {
  const [end] = useState(() => Date.now() + hoursLeft * 3600_000);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const s = Math.max(0, Math.floor((end - now) / 1000));
  return [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
}

function PriceBox({ c, onPreview }: { c: Course; onPreview: () => void }) {
  const [d, h, m, s] = useCountdown();
  const off = c.oldPrice ? Math.round((1 - c.price / c.oldPrice) * 100) : 0;
  const free = c.price === 0;
  return (
    <div className="v2-card p-5 shadow-[0_24px_48px_-24px_rgba(0,0,0,.25)]">
      {c.oldPrice && (
        <div className="rounded-xl bg-rose-50 text-rose-700 p-3 mb-4">
          <div className="text-[12px] font-bold mb-2">⏰ تخفیف ویژه تا پایان این زمان</div>
          <div className="grid grid-cols-4 gap-2 text-center" dir="ltr">
            {[[d, "روز"], [h, "ساعت"], [m, "دقیقه"], [s, "ثانیه"]].map(([v, l]) => (
              <div key={l as string} className="bg-white rounded-lg py-1.5">
                <div className="font-extrabold text-[18px] tabular-nums">{fa(String(v).padStart(2, "0"))}</div>
                <div className="text-[10px] text-rose-500">{l}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="flex items-end justify-between">
        <div>
          {c.oldPrice && <div className="text-[13px] text-zinc-400 line-through">{toman(c.oldPrice)}</div>}
          <div className={`text-[26px] font-extrabold ${free ? "text-emerald-600" : ""}`}>{toman(c.price)}</div>
        </div>
        {off > 0 && <span className="bg-rose-500 text-white text-[13px] font-bold rounded-lg px-2 py-1">{fa(off)}٪ تخفیف</span>}
      </div>
      <a href={enrollUrl(c.slug)} className="v2-btn-brand w-full mt-4 h-[52px] text-[16px]">
        {free ? "ثبت‌نام رایگان و شروع" : "ثبت‌نام در دوره"}
      </a>
      <button onClick={onPreview} className="v2-btn-ghost w-full mt-2">
        <PlayCircle className="w-5 h-5" /> مشاهده جلسات رایگان
      </button>
      {!free && <p className="text-center text-[12px] text-zinc-500 mt-3">امکان پرداخت اقساطی • ضمانت بازگشت وجه</p>}
      <ul className="mt-5 pt-5 border-t border-[rgb(var(--line))] space-y-3 text-[14px]">
        {[
          [Clock, `${hours(courseDuration(c))} ویدیو آموزشی`],
          [PlayCircle, `${fa(allLessons(c).length)} جلسه در ${fa(c.modules.length)} فصل`],
          [InfinityIcon, "دسترسی دائمی و آپدیت رایگان"],
          [Smartphone, "قابل مشاهده در موبایل و دسکتاپ"],
          [Headphones, "پشتیبانی در پیام‌رسان آکادمی"],
          [Award, "گواهی پایان دوره"],
        ].map(([I, t], i) => {
          const Icon = I as typeof Clock;
          return <li key={i} className="flex items-center gap-3 text-zinc-700"><Icon className="w-4 h-4 text-zinc-400" />{t as string}</li>;
        })}
      </ul>
    </div>
  );
}

function Curriculum({ c, openAll }: { c: Course; openAll: boolean }) {
  const [open, setOpen] = useState<Record<string, boolean>>({ [c.modules[0].id]: true });
  useEffect(() => {
    if (openAll) setOpen(Object.fromEntries(c.modules.map((m) => [m.id, true])));
  }, [openAll, c]);
  return (
    <div className="space-y-3">
      {c.modules.map((m, mi) => {
        const isOpen = !!open[m.id];
        const dur = m.lessons.reduce((s, l) => s + l.duration, 0);
        return (
          <div key={m.id} className="v2-card overflow-hidden">
            <button
              onClick={() => setOpen((o) => ({ ...o, [m.id]: !o[m.id] }))}
              className="w-full flex items-center gap-4 p-4 sm:p-5 text-right hover:bg-zinc-50 transition"
              aria-expanded={isOpen}
            >
              <span className="grid place-items-center w-10 h-10 rounded-xl bg-zinc-100 font-extrabold shrink-0">{fa(mi + 1)}</span>
              <span className="flex-1 min-w-0">
                <span className="block font-bold text-[15px]">{m.title}</span>
                <span className="block text-[12px] text-zinc-500 mt-1">{fa(m.lessons.length)} جلسه • {hours(dur)}</span>
              </span>
              <ChevronDown className={`w-5 h-5 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>
            {isOpen && (
              <ul className="border-t border-[rgb(var(--line))] divide-y divide-[rgb(var(--line))]">
                {m.lessons.map((l, li) => {
                  const Icon = l.type === "pdf" ? FileText : l.type === "quiz" ? HelpCircle : PlayCircle;
                  const inner = (
                    <>
                      <Icon className={`w-5 h-5 shrink-0 ${l.free ? "text-emerald-600" : "text-zinc-400"}`} />
                      <span className="flex-1 text-[14px]">{fa(li + 1)}. {l.title}</span>
                      {l.free ? (
                        <span className="text-[12px] font-bold text-emerald-700 bg-emerald-50 rounded-md px-2 py-0.5">رایگان</span>
                      ) : (
                        <Lock className="w-4 h-4 text-zinc-300" />
                      )}
                      <span className="text-[12px] text-zinc-500 tabular-nums w-12 text-left">{mmss(l.duration)}</span>
                    </>
                  );
                  return (
                    <li key={l.id}>
                      {l.free ? (
                        <Link to={`/learn/${c.slug}/${l.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-emerald-50/50 transition">{inner}</Link>
                      ) : (
                        <div className="flex items-center gap-3 px-5 py-3.5">{inner}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}

function TrailerModal({ c, onClose }: { c: Course; onClose: () => void }) {
  const first = allLessons(c)[0];
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[60] bg-black/80 grid place-items-center p-4 v2-fade" onClick={onClose} role="dialog" aria-modal="true">
      <div className="w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between text-white mb-3">
          <span className="font-bold">پیش‌نمایش: {c.title}</span>
          <button onClick={onClose} aria-label="بستن" className="p-2"><X className="w-6 h-6" /></button>
        </div>
        <video src={first.src} controls autoPlay playsInline preload="metadata" poster={c.image} className="w-full aspect-video rounded-2xl bg-black" />
      </div>
    </div>
  );
}

export default function CourseDetail() {
  const { slug } = useParams();
  const c = getCourse(slug);
  const [tab, setTab] = useState("about");
  const [trailer, setTrailer] = useState(false);
  const [openAll, setOpenAll] = useState(false);
  useEffect(() => { window.scrollTo(0, 0); }, [slug]);
  if (!c) return <NotFound />;

  const related = courses.filter((x) => x.slug !== c.slug && x.category === c.category).concat(courses.filter((x) => x.slug !== c.slug && x.category !== c.category)).slice(0, 3);
  const tabs = [
    ["about", "معرفی"],
    ["curriculum", "سرفصل‌ها"],
    ["reviews", "نظرات"],
    ["faq", "سؤالات"],
  ];

  return (
    <Layout>
      {trailer && <TrailerModal c={c} onClose={() => setTrailer(false)} />}

      {/* Hero */}
      <section className="bg-[rgb(var(--ink))] text-white relative overflow-hidden">
        <div className="absolute inset-0 v2-grid-bg" />
        <div className="relative v2-container py-8 sm:py-12 grid lg:grid-cols-[1fr_380px] gap-8 lg:gap-12">
          <div className="v2-fade">
            <nav className="text-[13px] text-zinc-400 mb-4">
              <Link to="/" className="hover:text-white">خانه</Link> / <Link to="/courses" className="hover:text-white">دوره‌ها</Link> / <span className="text-zinc-200">{c.title}</span>
            </nav>
            {/* Mobile trailer */}
            <button onClick={() => setTrailer(true)} className="lg:hidden relative block w-full aspect-video rounded-2xl overflow-hidden mb-6 group" aria-label="پخش پیش‌نمایش">
              <Img src={c.image} alt={c.title} eager className="absolute inset-0 w-full h-full object-cover" />
              <span className="absolute inset-0 bg-black/30 grid place-items-center">
                <span className="grid place-items-center w-16 h-16 rounded-full bg-[rgb(var(--brand))] text-[rgb(var(--brand-ink))]"><PlayCircle className="w-8 h-8" /></span>
              </span>
            </button>
            {c.badge && <span className="inline-block text-[12px] font-bold bg-[rgb(var(--brand))] text-[rgb(var(--brand-ink))] rounded-lg px-2.5 py-1 mb-3">{c.badge}</span>}
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-[1.4]">{c.title}</h1>
            <p className="mt-4 text-zinc-300 text-[16px] leading-8 max-w-2xl">{c.subtitle}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-[14px] text-zinc-300">
              <span className="flex items-center gap-1.5"><Star className="w-4 h-4 fill-amber-400 text-amber-400" /><b className="text-white">{fa(c.rating)}</b> ({compact(c.reviews)} نظر)</span>
              <span className="flex items-center gap-1.5"><Users className="w-4 h-4" />{compact(c.students)} دانشجو</span>
              <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />{hours(courseDuration(c))}</span>
              <span className="flex items-center gap-1.5"><BarChart3 className="w-4 h-4" />{c.level}</span>
              <span className="flex items-center gap-1.5"><CalendarClock className="w-4 h-4" />به‌روزرسانی {c.updated}</span>
            </div>
            <div className="mt-6 flex items-center gap-3">
              <span className="grid place-items-center w-11 h-11 rounded-full bg-[rgb(var(--brand))] text-[rgb(var(--brand-ink))] font-extrabold">ر</span>
              <div>
                <div className="text-[12px] text-zinc-400">مدرس</div>
                <div className="font-bold">رضا رفیعی</div>
              </div>
            </div>
          </div>
          <div className="hidden lg:block">
            <button onClick={() => setTrailer(true)} className="relative block w-full aspect-video rounded-2xl overflow-hidden group ring-1 ring-white/10" aria-label="پخش پیش‌نمایش">
              <Img src={c.image} alt={c.title} eager className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500" sizes="380px" />
              <span className="absolute inset-0 bg-black/30 grid place-items-center">
                <span className="grid place-items-center w-16 h-16 rounded-full bg-[rgb(var(--brand))] text-[rgb(var(--brand-ink))] group-hover:scale-110 transition"><PlayCircle className="w-8 h-8" /></span>
              </span>
              <span className="absolute bottom-3 inset-x-0 text-center text-[13px] font-bold">پیش‌نمایش دوره</span>
            </button>
          </div>
        </div>
      </section>

      <div className="v2-container grid lg:grid-cols-[1fr_380px] gap-8 lg:gap-12 mt-8">
        <div className="min-w-0">
          {/* Tabs */}
          <div className="sticky top-16 z-20 bg-[rgb(var(--paper))]/95 backdrop-blur -mx-4 px-4 sm:mx-0 sm:px-0 border-b border-[rgb(var(--line))] mb-8">
            <div className="flex gap-1 overflow-x-auto no-scrollbar">
              {tabs.map(([id, l]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={() => setTab(id)}
                  className={`px-4 py-3.5 text-[14px] font-bold border-b-2 whitespace-nowrap transition ${tab === id ? "border-[rgb(var(--brand))] text-zinc-900" : "border-transparent text-zinc-500 hover:text-zinc-800"}`}
                >
                  {l}
                </a>
              ))}
            </div>
          </div>

          <section id="about" className="scroll-mt-32">
            <div className="v2-card p-6">
              <h2 className="text-xl font-extrabold mb-5">در این دوره چه یاد می‌گیری؟</h2>
              <ul className="grid sm:grid-cols-2 gap-3">
                {c.outcomes.map((o) => (
                  <li key={o} className="flex gap-3 text-[14px] leading-7"><Check className="w-5 h-5 text-emerald-600 shrink-0 mt-1" />{o}</li>
                ))}
              </ul>
            </div>
            <div className="mt-6 grid sm:grid-cols-2 gap-4">
              <div className="v2-card p-6">
                <h3 className="font-extrabold mb-4">این دوره مناسب چه کسانی است؟</h3>
                <ul className="space-y-2.5">
                  {c.forWho.map((w) => <li key={w} className="flex gap-2 text-[14px] leading-7"><span className="w-1.5 h-1.5 rounded-full bg-[rgb(var(--brand))] mt-3 shrink-0" />{w}</li>)}
                </ul>
              </div>
              <div className="v2-card p-6 bg-gradient-to-br from-amber-50 to-white">
                <ShieldCheck className="w-9 h-9 text-amber-600" />
                <h3 className="font-extrabold mt-3">ضمانت رضایت</h3>
                <p className="text-[14px] leading-7 text-zinc-600 mt-2">اگر دوره انتظارت را برآورده نکرد، طبق شرایط ضمانت، هزینه‌ات را برمی‌گردانیم. ریسک یادگیری با ماست.</p>
              </div>
            </div>
          </section>

          <section id="curriculum" className="mt-12 scroll-mt-32">
            <div className="flex items-end justify-between mb-5">
              <div>
                <h2 className="text-xl font-extrabold">سرفصل‌های دوره</h2>
                <p className="text-[13px] text-zinc-500 mt-1">{fa(c.modules.length)} فصل • {fa(allLessons(c).length)} جلسه • {hours(courseDuration(c))}</p>
              </div>
              <button onClick={() => setOpenAll(true)} className="text-[13px] font-bold text-zinc-600 hover:text-zinc-900">باز کردن همه</button>
            </div>
            <Curriculum c={c} openAll={openAll} />
          </section>

          <section id="reviews" className="mt-12 scroll-mt-32">
            <h2 className="text-xl font-extrabold mb-5">نظرات دانشجویان</h2>
            <div className="v2-card p-6 flex flex-col sm:flex-row gap-6 items-center">
              <div className="text-center shrink-0">
                <div className="text-5xl font-extrabold">{fa(c.rating)}</div>
                <div className="flex justify-center mt-2">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}</div>
                <div className="text-[12px] text-zinc-500 mt-1">{compact(c.reviews)} نظر</div>
              </div>
              <div className="flex-1 w-full space-y-2">
                {[82, 12, 4, 1, 1].map((p, i) => (
                  <div key={i} className="flex items-center gap-3 text-[12px]">
                    <span className="w-3">{fa(5 - i)}</span>
                    <div className="flex-1 h-2 rounded-full bg-zinc-100 overflow-hidden"><div className="h-full bg-amber-400 rounded-full" style={{ width: `${p}%` }} /></div>
                    <span className="w-8 text-zinc-500">{fa(p)}٪</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4 grid sm:grid-cols-2 gap-4">
              {testimonials.slice(0, 4).map((t) => (
                <div key={t.name} className="v2-card p-5">
                  <div className="flex items-center gap-3">
                    <span className="grid place-items-center w-9 h-9 rounded-full bg-zinc-100 font-bold">{t.name[0]}</span>
                    <div className="flex-1"><div className="font-bold text-[14px]">{t.name}</div><div className="text-[12px] text-zinc-500">{t.role}</div></div>
                    <div className="flex">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />)}</div>
                  </div>
                  <p className="mt-3 text-[14px] leading-7 text-zinc-600">{t.text}</p>
                </div>
              ))}
            </div>
          </section>

          <div id="faq" className="scroll-mt-32 -mx-4 sm:mx-0"><Faq /></div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24"><PriceBox c={c} onPreview={() => setTrailer(true)} /></div>
        </aside>
      </div>

      <section className="v2-container mt-16">
        <h2 className="v2-title mb-6">دوره‌های مرتبط</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {related.map((r) => <CourseCard key={r.slug} c={r} />)}
        </div>
      </section>

      {/* Mobile sticky buy bar */}
      <div className="lg:hidden fixed bottom-[calc(57px+env(safe-area-inset-bottom))] md:bottom-0 inset-x-0 z-30 bg-white border-t border-[rgb(var(--line))] p-3 flex items-center gap-3 shadow-[0_-8px_24px_-12px_rgba(0,0,0,.2)]">
        <div className="flex-1">
          {c.oldPrice && <div className="text-[11px] text-zinc-400 line-through">{toman(c.oldPrice)}</div>}
          <div className={`font-extrabold text-[16px] ${c.price === 0 ? "text-emerald-600" : ""}`}>{toman(c.price)}</div>
        </div>
        <a href={enrollUrl(c.slug)} className="v2-btn-brand flex-1">{c.price === 0 ? "ثبت‌نام رایگان" : "ثبت‌نام"}</a>
      </div>
      <div className="lg:hidden h-20" />
    </Layout>
  );
}
