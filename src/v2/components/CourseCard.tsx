import { Link } from "react-router-dom";
import { Clock, PlayCircle, Star, Users } from "lucide-react";
import Img from "./Img";
import { Course, allLessons, compact, courseDuration, fa, hours, toman } from "../data";

export default function CourseCard({ c, eager }: { c: Course; eager?: boolean }) {
  const off = c.oldPrice ? Math.round((1 - c.price / c.oldPrice) * 100) : 0;
  return (
    <Link
      to={`/course/${c.slug}`}
      className="group v2-card overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-[0_20px_40px_-20px_rgba(0,0,0,.25)] transition duration-300"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <Img src={c.image} alt={c.title} eager={eager} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        {c.badge && (
          <span className={`absolute top-3 right-3 text-[12px] font-bold px-2.5 py-1 rounded-lg ${c.price === 0 ? "bg-emerald-500 text-white" : "bg-[rgb(var(--brand))] text-[rgb(var(--brand-ink))]"}`}>
            {c.badge}
          </span>
        )}
        <span className="absolute bottom-3 left-3 grid place-items-center w-10 h-10 rounded-full bg-white/90 text-zinc-900 opacity-0 group-hover:opacity-100 transition">
          <PlayCircle className="w-5 h-5" />
        </span>
      </div>
      <div className="p-4 flex flex-col gap-3 flex-1">
        <div className="flex items-center gap-3 text-[12px] text-zinc-500">
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{hours(courseDuration(c))}</span>
          <span className="flex items-center gap-1"><PlayCircle className="w-3.5 h-3.5" />{fa(allLessons(c).length)} جلسه</span>
        </div>
        <h3 className="font-extrabold text-[17px] leading-7 line-clamp-1">{c.title}</h3>
        <p className="text-[13px] leading-6 text-zinc-500 line-clamp-2">{c.subtitle}</p>
        <div className="mt-auto pt-3 border-t border-dashed border-[rgb(var(--line))] flex items-center justify-between">
          <div className="flex items-center gap-3 text-[12px] text-zinc-600">
            <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />{fa(c.rating)}</span>
            <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{compact(c.students)}</span>
          </div>
          <div className="text-left">
            {c.oldPrice && (
              <div className="flex items-center gap-1.5 justify-end">
                <span className="text-[11px] text-zinc-400 line-through">{fa(c.oldPrice.toLocaleString("en-US"))}</span>
                <span className="text-[11px] font-bold bg-rose-500 text-white rounded px-1">{fa(off)}٪</span>
              </div>
            )}
            <div className={`font-extrabold text-[15px] ${c.price === 0 ? "text-emerald-600" : ""}`}>{toman(c.price)}</div>
          </div>
        </div>
      </div>
    </Link>
  );
}
