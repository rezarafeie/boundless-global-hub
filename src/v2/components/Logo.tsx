import { Link } from "react-router-dom";

export default function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2 shrink-0" aria-label="آکادمی رفیعی">
      <span className="grid place-items-center w-9 h-9 rounded-xl bg-[rgb(var(--brand))] text-[rgb(var(--brand-ink))] font-extrabold text-lg">ر</span>
      <span className={`leading-tight ${dark ? "text-white" : ""}`}>
        <span className="block font-extrabold text-[15px]">آکادمی رفیعی</span>
        <span className={`block text-[11px] ${dark ? "text-zinc-400" : "text-zinc-500"}`}>Rafiei Academy</span>
      </span>
    </Link>
  );
}
