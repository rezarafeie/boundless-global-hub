import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import Layout from "../components/Layout";
import CourseCard from "../components/CourseCard";
import { categories, courses, fa } from "../data";

const sorts = [
  { id: "popular", label: "محبوب‌ترین" },
  { id: "rating", label: "بیشترین امتیاز" },
  { id: "cheap", label: "ارزان‌ترین" },
  { id: "expensive", label: "گران‌ترین" },
];

export default function Courses() {
  const [params, setParams] = useSearchParams();
  const cat = params.get("cat") || "all";
  const q = params.get("q") || "";
  const sort = params.get("sort") || "popular";

  const set = (k: string, v: string) => {
    const n = new URLSearchParams(params);
    if (!v || v === "all" || (k === "sort" && v === "popular")) n.delete(k); else n.set(k, v);
    setParams(n, { replace: true });
  };

  const list = useMemo(() => {
    let r = courses.filter((c) => {
      if (cat === "free") return c.price === 0;
      if (cat !== "all" && c.category !== cat) return false;
      return true;
    });
    if (q) {
      const t = q.toLowerCase();
      r = r.filter((c) => (c.title + c.subtitle).toLowerCase().includes(t));
    }
    const by = {
      popular: (a: typeof r[0], b: typeof r[0]) => b.students - a.students,
      rating: (a: typeof r[0], b: typeof r[0]) => b.rating - a.rating,
      cheap: (a: typeof r[0], b: typeof r[0]) => a.price - b.price,
      expensive: (a: typeof r[0], b: typeof r[0]) => b.price - a.price,
    }[sort as "popular"] ?? (() => 0);
    return [...r].sort(by);
  }, [cat, q, sort]);

  return (
    <Layout>
      <section className="bg-white border-b border-[rgb(var(--line))]">
        <div className="v2-container py-8 sm:py-10">
          <nav className="text-[13px] text-zinc-500 mb-2">خانه / دوره‌ها</nav>
          <h1 className="text-3xl font-extrabold">دوره‌های آموزشی</h1>
          <p className="v2-muted mt-2 text-[14px]">{fa(courses.length)} دوره در حوزه کسب‌وکار، درآمد ارزی، هوش مصنوعی و توسعه فردی</p>
          <div className="relative mt-6 max-w-xl">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input
              value={q}
              onChange={(e) => set("q", e.target.value)}
              placeholder="نام دوره یا موضوع را جستجو کن…"
              aria-label="جستجو"
              className="w-full h-12 rounded-2xl bg-zinc-100 pr-12 pl-10 text-[15px] outline-none focus:ring-2 focus:ring-[rgb(var(--brand))] focus:bg-white transition"
            />
            {q && (
              <button onClick={() => set("q", "")} className="absolute left-3 top-1/2 -translate-y-1/2 p-1" aria-label="پاک کردن"><X className="w-4 h-4" /></button>
            )}
          </div>
        </div>
      </section>

      <div className="sticky top-16 z-30 bg-[rgb(var(--paper))]/90 backdrop-blur border-b border-[rgb(var(--line))]">
        <div className="v2-container py-3 flex items-center gap-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar flex-1">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => set("cat", c.id)}
                className={`v2-chip transition ${cat === c.id ? "!bg-zinc-900 !text-white !border-zinc-900" : "hover:border-zinc-400"}`}
              >
                {c.label}
              </button>
            ))}
          </div>
          <label className="hidden sm:flex items-center gap-2 text-[13px] shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-zinc-500" />
            <select value={sort} onChange={(e) => set("sort", e.target.value)} className="h-9 rounded-lg border border-[rgb(var(--line))] bg-white px-2 outline-none">
              {sorts.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
        </div>
      </div>

      <section className="v2-container py-8">
        {list.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-5xl">🔍</div>
            <p className="mt-4 font-bold">دوره‌ای پیدا نشد</p>
            <button className="mt-4 v2-btn-ghost" onClick={() => setParams({})}>نمایش همه دوره‌ها</button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {list.map((c, i) => <div key={c.slug} className="v2-fade" style={{ animationDelay: `${i * 40}ms` }}><CourseCard c={c} eager={i < 4} /></div>)}
          </div>
        )}
      </section>
    </Layout>
  );
}
