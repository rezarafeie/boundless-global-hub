import { ReactNode, useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { BookOpen, Home, LayoutGrid, Menu, Search, User, X, Send, Instagram, Youtube, Phone } from "lucide-react";
import Logo from "./Logo";

const nav = [
  { to: "/", label: "خانه" },
  { to: "/courses", label: "دوره‌ها" },
  { to: "/courses?cat=free", label: "دوره‌های رایگان" },
  { to: "/#about", label: "درباره ما" },
  { to: "/#faq", label: "سؤالات متداول" },
];

function SearchBox({ className = "", autoFocus = false, onDone }: { className?: string; autoFocus?: boolean; onDone?: () => void }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  return (
    <form
      role="search"
      className={`relative ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        navigate(`/courses${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
        onDone?.();
      }}
    >
      <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoFocus={autoFocus}
        placeholder="جستجوی دوره…"
        aria-label="جستجوی دوره"
        className="w-full h-11 rounded-xl bg-zinc-100 pr-10 pl-3 text-[14px] outline-none focus:ring-2 focus:ring-[rgb(var(--brand))] focus:bg-white transition"
      />
    </form>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname, loc.search]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`sticky top-0 z-40 bg-white/85 backdrop-blur-md transition-shadow ${scrolled ? "shadow-[0_1px_0_rgb(var(--line)),0_8px_24px_-16px_rgba(0,0,0,.2)]" : "border-b border-[rgb(var(--line))]"}`}>
      <div className="v2-container h-16 flex items-center gap-6">
        <button className="lg:hidden -mr-2 p-2" aria-label="منو" onClick={() => setOpen(true)}>
          <Menu className="w-6 h-6" />
        </button>
        <Logo />
        <nav className="hidden lg:flex items-center gap-1 text-[14px] font-medium">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className="px-3 py-2 rounded-lg hover:bg-zinc-100 transition">{n.label}</Link>
          ))}
        </nav>
        <SearchBox className="hidden md:block flex-1 max-w-sm mr-auto" />
        <div className="flex items-center gap-2 mr-auto md:mr-0">
          <a href="https://academy.rafiei.co/dashboard" className="hidden sm:inline-flex v2-btn-ghost h-10 px-4 text-[14px]">
            <User className="w-4 h-4" /> ورود / ثبت‌نام
          </a>
          <a href="https://academy.rafiei.co/dashboard" className="sm:hidden p-2" aria-label="حساب کاربری"><User className="w-6 h-6" /></a>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute top-0 right-0 bottom-0 w-[84%] max-w-xs bg-white p-5 flex flex-col gap-5 v2-fade">
            <div className="flex items-center justify-between">
              <Logo />
              <button onClick={() => setOpen(false)} aria-label="بستن" className="p-2"><X className="w-6 h-6" /></button>
            </div>
            <SearchBox autoFocus onDone={() => setOpen(false)} />
            <nav className="flex flex-col text-[15px] font-medium">
              {nav.map((n) => (
                <Link key={n.to} to={n.to} className="py-3 border-b border-[rgb(var(--line))]">{n.label}</Link>
              ))}
            </nav>
            <a href="https://academy.rafiei.co/dashboard" className="v2-btn-brand mt-auto">ورود / ثبت‌نام</a>
          </aside>
        </div>
      )}
    </header>
  );
}

function MobileNav() {
  const item = "flex flex-col items-center gap-1 text-[11px] flex-1 py-2";
  const cls = ({ isActive }: { isActive: boolean }) => `${item} ${isActive ? "text-zinc-900 font-bold" : "text-zinc-500"}`;
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-[rgb(var(--line))] pb-[env(safe-area-inset-bottom)]">
      <div className="flex">
        <NavLink to="/" end className={cls}><Home className="w-5 h-5" />خانه</NavLink>
        <NavLink to="/courses" className={cls}><LayoutGrid className="w-5 h-5" />دوره‌ها</NavLink>
        <NavLink to="/learn/boundless" className={cls}><BookOpen className="w-5 h-5" />یادگیری من</NavLink>
        <a href="https://academy.rafiei.co/dashboard" className={`${item} text-zinc-500`}><User className="w-5 h-5" />حساب</a>
      </div>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="bg-[rgb(var(--ink))] text-zinc-300 mt-20 pb-20 md:pb-0">
      <div className="v2-container py-14 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2 space-y-4">
          <Logo dark />
          <p className="text-[14px] leading-7 text-zinc-400 max-w-md">
            آکادمی رفیعی؛ آموزش مهارت‌های کسب‌وکار، درآمد ارزی، هوش مصنوعی و توسعه فردی با رویکرد عملی، پشتیبانی واقعی و دسترسی همیشگی.
          </p>
          <div className="flex gap-2">
            {[Send, Instagram, Youtube, Phone].map((I, i) => (
              <a key={i} href="#" className="grid place-items-center w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 transition" aria-label="شبکه اجتماعی"><I className="w-4 h-4" /></a>
            ))}
          </div>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4">دسترسی سریع</h4>
          <ul className="space-y-2.5 text-[14px]">
            <li><Link to="/courses" className="hover:text-white">همه دوره‌ها</Link></li>
            <li><Link to="/courses?cat=free" className="hover:text-white">دوره‌های رایگان</Link></li>
            <li><a href="https://mag.rafiei.co" className="hover:text-white">مجله رفیعی</a></li>
            <li><a href="https://academy.rafiei.co/support" className="hover:text-white">پشتیبانی</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4">نمادها</h4>
          <div className="flex gap-3">
            <div className="w-20 h-24 rounded-xl bg-white/5 grid place-items-center text-[11px] text-zinc-500">اینماد</div>
            <div className="w-20 h-24 rounded-xl bg-white/5 grid place-items-center text-[11px] text-zinc-500">ساماندهی</div>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-[12px] text-zinc-500">© آکادمی رفیعی — نسخه پیش‌نمایش طراحی جدید</div>
    </footer>
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <MobileNav />
    </div>
  );
}
