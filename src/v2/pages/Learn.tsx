import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Download, FileText, HelpCircle, ListVideo,
  MessageCircle, NotebookPen, PlayCircle, Trophy,
} from "lucide-react";
import VideoPlayer from "../components/VideoPlayer";
import Logo from "../components/Logo";
import NotFound from "./NotFound";
import { allLessons, fa, getCourse, mmss } from "../data";
import { progress } from "../progress";

export default function Learn() {
  const { slug, lessonId } = useParams();
  const navigate = useNavigate();
  const c = getCourse(slug);
  const lessons = useMemo(() => (c ? allLessons(c) : []), [c]);
  const [, force] = useState(0);
  const rerender = () => force((n) => n + 1);
  const [tab, setTab] = useState<"lessons" | "about" | "notes" | "files" | "qa">(() => (window.innerWidth < 1024 ? "lessons" : "about"));
  const [openMods, setOpenMods] = useState<Record<string, boolean>>({});
  const lastSave = useRef(0);

  const idx = lessons.findIndex((l) => l.id === lessonId);
  const lesson = lessons[idx];
  const prev = lessons[idx - 1];
  const next = lessons[idx + 1];
  const mod = c?.modules.find((m) => m.lessons.some((l) => l.id === lessonId));

  useEffect(() => {
    if (c && lesson) {
      progress.setLast(c.slug, lesson.id);
      if (mod) setOpenMods((o) => ({ ...o, [mod.id]: true }));
      document.title = `${lesson.title} | ${c.title}`;
      window.scrollTo(0, 0);
    }
  }, [c, lesson, mod]);

  const onProgress = useCallback((t: number, d: number) => {
    if (!lesson) return;
    const now = Date.now();
    if (now - lastSave.current > 4000) {
      lastSave.current = now;
      progress.setPos(lesson.id, t);
    }
    if (d && t / d > 0.9 && !progress.isDone(lesson.id)) {
      progress.setDone(lesson.id);
      rerender();
    }
  }, [lesson]);

  const goNext = useCallback(() => next && navigate(`/learn/${c!.slug}/${next.id}`), [next, c, navigate]);

  if (!c) return <NotFound />;
  if (!lessonId || !lesson) {
    const last = progress.getLast(c.slug);
    return <Navigate to={`/learn/${c.slug}/${last && lessons.some((l) => l.id === last) ? last : lessons[0].id}`} replace />;
  }

  const done = progress.doneCount(lessons.map((l) => l.id));
  const pct = Math.round((done / lessons.length) * 100);
  const isDone = progress.isDone(lesson.id);

  const LessonList = (
    <div>
      <div className="p-4 border-b border-[rgb(var(--line))]">
        <div className="flex items-center justify-between text-[13px]">
          <span className="font-bold">پیشرفت شما</span>
          <span className="text-zinc-500">{fa(done)} از {fa(lessons.length)} جلسه</span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-zinc-100 overflow-hidden">
          <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
        {pct === 100 && (
          <div className="mt-3 flex items-center gap-2 text-[13px] text-emerald-700 font-bold"><Trophy className="w-4 h-4" /> دوره تکمیل شد — گواهی آماده دریافت است</div>
        )}
      </div>
      {c.modules.map((m, mi) => {
        const open = openMods[m.id] ?? false;
        const mDone = progress.doneCount(m.lessons.map((l) => l.id));
        return (
          <div key={m.id} className="border-b border-[rgb(var(--line))]">
            <button onClick={() => setOpenMods((o) => ({ ...o, [m.id]: !open }))} className="w-full flex items-center gap-3 px-4 py-3.5 text-right hover:bg-zinc-50" aria-expanded={open}>
              <span className="flex-1 min-w-0">
                <span className="block text-[12px] text-zinc-500">فصل {fa(mi + 1)}</span>
                <span className="block font-bold text-[14px] truncate">{m.title}</span>
              </span>
              <span className="text-[11px] text-zinc-500">{fa(mDone)}/{fa(m.lessons.length)}</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>
            {open && (
              <ul className="pb-2">
                {m.lessons.map((l) => {
                  const active = l.id === lesson.id;
                  const d = progress.isDone(l.id);
                  const Icon = l.type === "pdf" ? FileText : l.type === "quiz" ? HelpCircle : PlayCircle;
                  return (
                    <li key={l.id}>
                      <Link
                        to={`/learn/${c.slug}/${l.id}`}
                        
                        className={`flex items-center gap-3 mx-2 px-3 py-2.5 rounded-xl text-[13px] transition ${active ? "bg-[rgb(var(--brand))]/15 font-bold" : "hover:bg-zinc-50"}`}
                        aria-current={active ? "true" : undefined}
                      >
                        <span className={`grid place-items-center w-6 h-6 rounded-full shrink-0 ${d ? "bg-emerald-500 text-white" : active ? "bg-[rgb(var(--brand))] text-[rgb(var(--brand-ink))]" : "bg-zinc-100 text-zinc-500"}`}>
                          {d ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                        </span>
                        <span className="flex-1 leading-6">{l.title}</span>
                        <span className="text-[11px] text-zinc-500 tabular-nums">{mmss(l.duration)}</span>
                      </Link>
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

  const tabs = [
    ["lessons", "جلسات", ListVideo, "lg:hidden"],
    ["about", "درباره جلسه", PlayCircle, ""],
    ["notes", "یادداشت‌ها", NotebookPen, ""],
    ["files", "فایل‌ها", Download, ""],
    ["qa", "پرسش و پاسخ", MessageCircle, ""],
  ] as const;

  return (
    <div className="min-h-screen bg-[rgb(var(--paper))]">
      {/* top bar */}
      <header className="sticky top-0 z-40 h-14 bg-[rgb(var(--ink))] text-white flex items-center gap-3 px-3 sm:px-5">
        <Link to={`/course/${c.slug}`} className="p-2 -mr-2 hover:bg-white/10 rounded-lg" aria-label="بازگشت به صفحه دوره"><ArrowRight className="w-5 h-5" /></Link>
        <div className="hidden sm:block"><Logo dark /></div>
        <div className="hidden sm:block w-px h-6 bg-white/15" />
        <div className="min-w-0 flex-1">
          <div className="text-[12px] text-zinc-400 truncate">{c.title}</div>
          <div className="text-[14px] font-bold truncate">{lesson.title}</div>
        </div>
        <div className="hidden md:flex items-center gap-3 text-[12px]">
          <div className="w-32 h-1.5 rounded-full bg-white/15 overflow-hidden"><div className="h-full bg-emerald-400" style={{ width: `${pct}%` }} /></div>
          <span className="tabular-nums">{fa(pct)}٪</span>
        </div>
      </header>

      <div className="lg:grid lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_400px]">
        <main className="min-w-0">
          <div className="sticky top-14 z-30 lg:static bg-black">
            <div className="mx-auto lg:max-w-[calc((100vh-3.5rem-150px)*16/9)]">
              <VideoPlayer
                key={lesson.id}
                src={lesson.src}
                poster={c.image}
                startAt={progress.getPos(lesson.id)}
                onProgress={onProgress}
                onEnded={() => { progress.setDone(lesson.id); rerender(); }}
                nextTitle={next?.title}
                onNext={next ? goNext : undefined}
              />
            </div>
          </div>

          <div className="px-4 sm:px-6 py-5 border-b border-[rgb(var(--line))] bg-white">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-[200px]">
                <div className="text-[12px] text-zinc-500">{mod?.title} • جلسه {fa(idx + 1)} از {fa(lessons.length)}</div>
                <h1 className="text-lg sm:text-xl font-extrabold mt-1">{lesson.title}</h1>
              </div>
              <button
                onClick={() => { progress.setDone(lesson.id, !isDone); rerender(); }}
                className={`v2-btn h-10 text-[13px] ${isDone ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "v2-btn-ghost"}`}
              >
                <Check className="w-4 h-4" /> {isDone ? "دیده شد" : "علامت به‌عنوان دیده‌شده"}
              </button>
            </div>
            <div className="mt-4 flex gap-2">
              <button disabled={!prev} onClick={() => prev && navigate(`/learn/${c.slug}/${prev.id}`)} className="v2-btn-ghost h-10 text-[13px] flex-1 sm:flex-none disabled:opacity-40">
                <ChevronRight className="w-4 h-4" /> جلسه قبل
              </button>
              <button disabled={!next} onClick={goNext} className="v2-btn-dark h-10 text-[13px] flex-1 sm:flex-none disabled:opacity-40">
                جلسه بعد <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* tabs */}
          <div className="bg-white border-b border-[rgb(var(--line))] sticky top-[calc(3.5rem+56.25vw)] lg:top-14 z-20">
            <div className="flex overflow-x-auto no-scrollbar px-2 sm:px-4">
              {tabs.map(([id, label, I, cls]) => (
                <button key={id} onClick={() => setTab(id)}
                  className={`${cls} flex items-center gap-1.5 px-3 sm:px-4 py-3 text-[13px] font-bold border-b-2 whitespace-nowrap transition ${tab === id ? "border-[rgb(var(--brand))]" : "border-transparent text-zinc-500"}`}>
                  <I className="w-4 h-4" /> {label}
                </button>
              ))}
            </div>
          </div>

          <div className="px-4 sm:px-6 py-6 max-w-3xl">
            {tab === "lessons" && <div className="lg:hidden -mx-4 sm:-mx-6 -my-6 bg-white">{LessonList}</div>}
            {tab === "about" && (
              <div className="space-y-4 text-[15px] leading-8 text-zinc-700">
                <p>در این جلسه با «{lesson.title}» آشنا می‌شوی. پیشنهاد می‌کنیم بعد از تماشای ویدیو، تمرین همین جلسه را در کارپوشه انجام بدهی و نتیجه را در بخش پرسش و پاسخ با منتورها به اشتراک بگذاری.</p>
                <div className="v2-card p-4 text-[13px] text-zinc-600 leading-7">
                  <b className="text-zinc-900">میانبرهای پخش‌کننده:</b> فاصله = پخش/توقف • ← → = ۱۰ ثانیه جلو/عقب • F = تمام‌صفحه • M = بی‌صدا • &lt; &gt; = تغییر سرعت • روی موبایل دوبار ضربه برای جلو/عقب
                </div>
              </div>
            )}
            {tab === "notes" && <Notes lessonId={lesson.id} />}
            {tab === "files" && (
              <ul className="space-y-3">
                {["کارپوشه جلسه (PDF)", "اسلایدهای ارائه", "چک‌لیست اجرایی"].map((f) => (
                  <li key={f} className="v2-card p-4 flex items-center gap-3">
                    <span className="grid place-items-center w-10 h-10 rounded-xl bg-rose-50 text-rose-600"><FileText className="w-5 h-5" /></span>
                    <span className="flex-1 text-[14px] font-medium">{f}</span>
                    <button className="v2-btn-ghost h-9 px-3 text-[13px]"><Download className="w-4 h-4" /> دانلود</button>
                  </li>
                ))}
              </ul>
            )}
            {tab === "qa" && (
              <div className="v2-card p-6 text-center">
                <MessageCircle className="w-10 h-10 mx-auto text-zinc-300" />
                <p className="mt-3 font-bold">سؤالی درباره این جلسه داری؟</p>
                <p className="text-[13px] text-zinc-500 mt-1">پرسش‌ها در پیام‌رسان آکادمی و توسط منتورها پاسخ داده می‌شوند.</p>
                <a href="https://messenger.rafiei.co" className="v2-btn-brand mt-4">پرسیدن سؤال</a>
              </div>
            )}
          </div>
        </main>

        <aside className="hidden lg:block border-r border-[rgb(var(--line))] bg-white">
          <div className="sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto">{LessonList}</div>
        </aside>
      </div>
    </div>
  );
}

function Notes({ lessonId }: { lessonId: string }) {
  const key = `rafiei-v2-note-${lessonId}`;
  const [txt, setTxt] = useState(() => localStorage.getItem(key) || "");
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => { localStorage.setItem(key, txt); setSaved(true); }, 600);
    setSaved(false);
    return () => window.clearTimeout(id);
  }, [txt, key]);
  return (
    <div>
      <textarea
        value={txt}
        onChange={(e) => setTxt(e.target.value)}
        placeholder="نکات مهم این جلسه را یادداشت کن… (خودکار ذخیره می‌شود)"
        className="w-full min-h-[200px] v2-card p-4 text-[14px] leading-7 outline-none focus:ring-2 focus:ring-[rgb(var(--brand))]"
      />
      <div className="text-[12px] text-zinc-500 mt-2">{saved ? "✓ ذخیره شد" : "در حال ذخیره…"}</div>
    </div>
  );
}
