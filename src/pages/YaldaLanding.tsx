import React, { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowUpLeft, BookOpen, Check, Copy, CreditCard, Moon, Sparkles } from "lucide-react";
import MainLayout from "@/components/Layout/MainLayout";
import { supabase } from "@/integrations/supabase/client";
import { useBlackFridayContext } from "@/contexts/BlackFridayContext";
import { useCountdown } from "@/hooks/useCountdown";
import { rafieiServices } from "@/data/rafieiServices";
import { courseImage, courseImagePosition } from "@/lib/academyImagery";
import { campaignPrice } from "@/lib/campaignCardPrice";
import { resolveLivePrice } from "@/lib/liveCoursePrice";
import { courseInstallmentPlan, type GatewayInstallmentSettings } from "@/lib/courseInstallments";
import heroArt from "@/assets/campaign/yalda-hero.webp.asset.json";

const fa = (n: number) => new Intl.NumberFormat("fa-IR").format(Math.round(n));
const fa2 = (n: number) => new Intl.NumberFormat("fa-IR", { minimumIntegerDigits: 2 }).format(n);
const short = (n: number) => (n >= 1_000_000 ? `${fa(Math.round(n / 100_000) / 10)} میلیون` : `${fa(Math.round(n / 1000))} هزار`);

type Course = { id: string; slug: string; title: string; description: string | null; price: number | null; use_dollar_price: boolean | null; usd_price: number | null; is_active: boolean | null; snapppay_enabled: boolean | null; digipay_enabled: boolean | null };
type DiscountRow = { discount_percentage: number; card_title?: string | null; card_description?: string | null; card_code?: string | null; courses: Course | null };
type Service = { id: string; title: string; description: string | null; url: string; discount_percentage: number; discount_code: string | null; original_price?: number | null };

/** Hafez couplets for the Yalda "fal"; the note under each is the academy's own line. */
const FAL: { a: string; b: string; note: string }[] = [
  { a: "صحبت حکام ظلمت شب یلداست", b: "نور ز خورشید جوی بو که برآید", note: "بلندترین شب هم صبح می‌شود؛ قدم اول را همین امشب بردار." },
  { a: "یوسف گم‌گشته بازآید به کنعان غم مخور", b: "کلبهٔ احزان شود روزی گلستان غم مخور", note: "مسیر تازه‌ات از یک تصمیم کوچک شروع می‌شود." },
  { a: "رسید مژده که ایام غم نخواهد ماند", b: "چنان نماند چنین نیز هم نخواهد ماند", note: "شرایط عوض می‌شود؛ مهارتی که امروز می‌سازی می‌ماند." },
  { a: "درخت دوستی بنشان که کام دل به بار آرد", b: "نهال دشمنی برکن که رنج بی‌شمار آرد", note: "امشب نهال یک مهارت تازه را بکار." },
  { a: "مژده ای دل که مسیحا نفسی می‌آید", b: "که ز انفاس خوشش بوی کسی می‌آید", note: "خبر خوب در راه است؛ خودت را برایش آماده کن." },
  { a: "همتم بدرقهٔ راه کن ای طایر قدس", b: "که دراز است ره مقصد و من نوسفرم", note: "راه بلند است، اما با همراه درست کوتاه می‌شود." },
];

const SEEDS = [
  "right-[6%] top-[12%] h-2.5 w-2.5", "right-[18%] top-[62%] h-2 w-2", "right-[42%] top-[8%] h-1.5 w-1.5",
  "left-[8%] top-[20%] h-3 w-3", "left-[22%] top-[78%] h-2 w-2", "left-[46%] top-[88%] h-2.5 w-2.5", "right-[30%] top-[90%] h-1.5 w-1.5",
];

const CountBlock = ({ v, l }: { v: number; l: string }) => (
  <div className="flex min-w-[4.2rem] flex-col items-center rounded-2xl border border-yalda-gold/25 bg-yalda-night/60 px-3 py-3 backdrop-blur-md sm:min-w-[5.5rem] sm:py-4">
    <span className="text-3xl font-black leading-none tabular-nums text-yalda-gold sm:text-5xl">{fa2(v)}</span>
    <span className="mt-2 text-[11px] text-yalda-cream/60">{l}</span>
  </div>
);

const SectionHead = ({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) => (
  <div className="mb-8 md:mb-12">
    <span className="inline-flex items-center gap-2 rounded-full border border-yalda-gold/30 px-3 py-1 text-xs font-bold text-yalda-gold"><Moon className="h-3 w-3" />{eyebrow}</span>
    <h2 className="mt-3 text-3xl font-black text-yalda-cream md:text-5xl">{title}</h2>
    {sub && <p className="mt-3 max-w-xl text-sm leading-7 text-yalda-cream/65 md:text-base">{sub}</p>}
  </div>
);

const CourseTile = ({ row, showPrices, gateways, onPrice }: { row: DiscountRow; showPrices: boolean; gateways: GatewayInstallmentSettings; onPrice: (id: string, p: number) => void }) => {
  const c = row.courses!;
  const title = row.card_title || c.title;
  const description = row.card_description ?? c.description;
  const [price, setPrice] = useState<number>(Number(c.price || 0));
  useEffect(() => { resolveLivePrice(c).then(setPrice).catch(() => {}); }, [c]);
  useEffect(() => { onPrice(c.id, price); }, [price]); // eslint-disable-line react-hooks/exhaustive-deps
  const final = campaignPrice(price, row.discount_percentage);
  const plan = courseInstallmentPlan(c, gateways, final);
  return (
    <article className="group flex flex-col overflow-hidden rounded-[2rem] border border-yalda-gold/15 bg-yalda-plum transition-all duration-500 hover:-translate-y-1 hover:border-yalda-gold/40">
      <Link to={`/courses/${c.slug}`} className="relative block aspect-[4/3] overflow-hidden">
        <img src={courseImage(c.slug, c.title)} alt={c.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-105" style={{ objectPosition: courseImagePosition(c.slug, c.title) }} />
        <div className="absolute inset-0 bg-gradient-to-t from-yalda-plum via-yalda-night/40 to-transparent" />
        <span className="absolute left-4 top-4 flex h-16 w-16 flex-col items-center justify-center rounded-full bg-yalda-ruby leading-none text-yalda-cream shadow-lg ring-4 ring-yalda-ruby/30">
          <b className="text-xl font-black">{fa(row.discount_percentage)}٪</b><span className="mt-0.5 text-[10px] font-bold">تخفیف</span>
        </span>
        <h3 className="absolute inset-x-5 bottom-4 text-xl font-extrabold leading-snug text-yalda-cream md:text-2xl">{title}</h3>
      </Link>
      <div className="flex flex-1 flex-col gap-4 p-4 md:p-5">
        {row.card_code && <span dir="ltr" className="text-xs font-mono">{row.card_code}</span>}
        {description && <p className="line-clamp-3 text-sm leading-7 text-yalda-cream/65">{description}</p>}
        {showPrices && price > 0 && (
          <div className="rounded-2xl border border-yalda-gold/20 bg-yalda-night/60 p-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <div className="text-xs text-yalda-cream/55">قیمت یلدایی</div>
                <div className="mt-1 text-3xl font-black text-yalda-gold">{fa(final)} <span className="text-sm font-medium text-yalda-cream/60">تومان</span></div>
              </div>
              <div className="text-left text-sm text-yalda-cream/45 line-through">{fa(price)}</div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
              <span className="rounded-full bg-yalda-ruby/25 px-2.5 py-1 font-bold text-yalda-cream">{short(price - final)} تومان سود</span>
              {plan && <span className="inline-flex items-center gap-1 rounded-full bg-yalda-gold/15 px-2.5 py-1 font-bold text-yalda-gold"><CreditCard className="h-3 w-3" />{fa(plan.count)} قسط {short(plan.firstPayment)} تومانی</span>}
            </div>
          </div>
        )}
        <a href={`/enroll/?course=${c.slug}`} className="mt-auto inline-flex items-center justify-center gap-2 rounded-full bg-yalda-ruby px-5 py-3 text-sm font-bold text-yalda-cream transition-opacity hover:opacity-90">
          ثبت‌نام با تخفیف یلدا <ArrowLeft className="h-4 w-4" />
        </a>
      </div>
    </article>
  );
};

const ServiceTile = ({ s }: { s: Service }) => {
  const [copied, setCopied] = useState(false);
  const meta = rafieiServices.find((x) => x.name === s.title || (x.href.startsWith("http") && s.url.startsWith(x.href)));
  const Icon = meta?.icon || Sparkles;
  return (
    <div className="group relative flex min-h-[260px] flex-col overflow-hidden rounded-[2rem] border border-yalda-gold/15 bg-gradient-to-br from-yalda-deep to-yalda-plum p-6 text-yalda-cream transition-all duration-300 hover:-translate-y-1 hover:border-yalda-gold/40">
      <Icon className="pointer-events-none absolute -bottom-6 -left-6 h-36 w-36 text-yalda-cream/[0.06] transition-transform duration-700 group-hover:rotate-12" />
      <div className="relative flex items-start justify-between">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-yalda-cream text-yalda-deep"><Icon className="h-7 w-7" /></span>
        <span className="text-left leading-none"><b className="block text-4xl font-black text-yalda-gold">{fa(s.discount_percentage)}٪</b><span className="text-[10px] text-yalda-cream/60">تخفیف</span></span>
      </div>
      <div className="relative mt-auto pt-6">
        <h3 className="text-2xl font-extrabold">{s.title}</h3>
        <p className="mt-2 text-sm leading-7 text-yalda-cream/70">{s.description || meta?.description}</p>
      </div>
      {s.original_price != null && <div className="relative mt-4 flex flex-wrap items-baseline gap-3"><span className="text-xl font-bold">{fa(campaignPrice(Number(s.original_price), s.discount_percentage))} تومان</span><span className="text-xs line-through opacity-60">{fa(Number(s.original_price))}</span></div>}
      <div className="relative mt-4 flex flex-wrap items-center gap-2">
        {s.discount_code && (
          <button onClick={() => { navigator.clipboard?.writeText(s.discount_code!); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
            className="inline-flex items-center gap-2 rounded-full border border-dashed border-yalda-gold/50 px-3 py-1.5 font-mono text-xs font-semibold text-yalda-gold" dir="ltr">
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {s.discount_code}
          </button>
        )}
        <a href={s.url} target="_blank" rel="noopener noreferrer" className="mr-auto inline-flex items-center gap-1 rounded-full bg-yalda-cream px-4 py-1.5 text-sm font-bold text-yalda-deep">
          استفاده از تخفیف <ArrowUpLeft className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
};

const HafezFal = () => {
  const [i, setI] = useState<number | null>(null);
  const draw = () => setI((prev) => { let n = Math.floor(Math.random() * FAL.length); if (n === prev) n = (n + 1) % FAL.length; return n; });
  const f = i === null ? null : FAL[i];
  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-yalda-gold/25 bg-yalda-plum px-5 py-10 text-center md:px-12 md:py-14">
      <div className="yalda-glow pointer-events-none absolute left-1/2 top-0 h-48 w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-yalda-gold/20 blur-3xl" />
      <BookOpen className="relative mx-auto h-8 w-8 text-yalda-gold" />
      <h2 className="relative mt-4 text-2xl font-black text-yalda-cream md:text-4xl">فال حافظ شب یلدا</h2>
      <p className="relative mt-2 text-sm text-yalda-cream/60">نیت کن و فالت را باز کن</p>
      {f && (
        <div key={i} className="relative mx-auto mt-8 max-w-xl animate-in fade-in zoom-in-95 duration-500" aria-live="polite">
          <p className="text-lg font-bold leading-10 text-yalda-gold md:text-2xl md:leading-[3rem]">{f.a}<br />{f.b}</p>
          <p className="mt-4 text-sm leading-7 text-yalda-cream/75">{f.note}</p>
        </div>
      )}
      <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
        <button onClick={draw} className="rounded-full bg-yalda-gold px-7 py-3 text-sm font-black text-yalda-night transition-transform hover:scale-[1.03]">
          {f ? "یک فال دیگر" : "فالم را باز کن"}
        </button>
        {f && <a href="#courses" className="rounded-full border border-yalda-cream/30 px-6 py-3 text-sm font-bold text-yalda-cream">دیدن تخفیف‌ها</a>}
      </div>
    </div>
  );
};

const YaldaLanding: React.FC = () => {
  const { isActive, settings, campaign } = useBlackFridayContext();
  const [params] = useSearchParams();
  const preview = params.get("preview") === "1";
  const live = isActive && campaign.type === "yalda";
  const show = live || preview;
  const t = useCountdown(settings?.end_date);

  const { data: rows = [] } = useQuery({
    queryKey: ["campaign-courses"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("black_friday_discounts")
        .select("discount_percentage, card_title, card_description, card_code, courses(id, slug, title, description, price, use_dollar_price, usd_price, is_active, snapppay_enabled, digipay_enabled)")
        .order("discount_percentage", { ascending: false });
      if (error) throw error;
      return ((data || []) as unknown as DiscountRow[]).filter((r) => r.courses && r.courses.is_active !== false);
    },
    staleTime: 10 * 60 * 1000,
  });

  const { data: gateways = {} } = useQuery<GatewayInstallmentSettings>({
    queryKey: ["bf-installment-gateways"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("admin_settings")
        .select("snapppay_enabled, rafieipay_snapppay_enabled, digipay_enabled, snapppay_max_amount_toman, digipay_max_amount_toman")
        .eq("id", 1).single();
      if (error) throw error;
      return (data || {}) as GatewayInstallmentSettings;
    },
    staleTime: 10 * 60 * 1000,
  });

  const { data: services = [] } = useQuery({
    queryKey: ["campaign-services", "yalda"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("black_friday_services").select("id, title, description, url, discount_percentage, discount_code, original_price")
        .eq("is_active", true).eq("campaign", "yalda").order("sort_order").order("created_at");
      if (error) throw error;
      return (data || []) as Service[];
    },
    staleTime: 10 * 60 * 1000,
  });

  const [prices, setPrices] = useState<Record<string, number>>({});
  const onPrice = React.useCallback((id: string, p: number) => setPrices((m) => (m[id] === p ? m : { ...m, [id]: p })), []);
  const maxOff = useMemo(() => Math.max(0, ...rows.map((r) => r.discount_percentage), ...services.map((s) => s.discount_percentage)), [rows, services]);
  const hasInstallments = useMemo(() => rows.some((r) => {
    const p = prices[r.courses!.id] || 0;
    return !!courseInstallmentPlan(r.courses!, gateways, p * (1 - r.discount_percentage / 100));
  }), [rows, prices, gateways]);
  const notStarted = settings?.start_date && new Date(settings.start_date) > new Date();

  useEffect(() => { document.title = "جشنواره یلدا | آکادمی رفیعی"; }, []);

  if (isActive && campaign.type !== "yalda") return <Navigate to={campaign.path} replace />;

  return (
    <MainLayout>
      <div dir="rtl" className="bg-yalda-night text-yalda-cream">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="yalda-glow pointer-events-none absolute -top-40 right-0 h-[28rem] w-[36rem] rounded-full bg-yalda-ruby/30 blur-3xl" />
          {SEEDS.map((c, k) => <span key={k} aria-hidden className={`yalda-seed pointer-events-none absolute rounded-full bg-yalda-ruby ${c}`} style={{ animationDelay: `${k * 0.6}s` }} />)}
          <div className="container relative mx-auto grid items-center gap-10 py-12 md:grid-cols-2 md:py-20">
            <div className="text-center md:text-right">
              <span className="inline-flex items-center gap-2 rounded-full border border-yalda-gold/30 px-4 py-1.5 text-xs text-yalda-gold">
                <span className={`h-1.5 w-1.5 rounded-full bg-yalda-gold ${live ? "animate-pulse" : "opacity-50"}`} />
                {live ? "جشنواره یلدا شروع شده" : preview ? "پیش‌نمایش صفحه" : notStarted ? "به‌زودی" : "این جشنواره به پایان رسید"}
              </span>
              <h1 className="mt-6 text-6xl font-black leading-[1.1] text-yalda-cream sm:text-7xl md:text-8xl">
                شب <span className="bg-gradient-to-l from-yalda-gold to-yalda-ruby bg-clip-text text-transparent">یلدا</span>
              </h1>
              <p className="mt-5 text-xl font-bold text-yalda-cream md:text-2xl">بلندترین شب سال، بلندترین تخفیف آکادمی</p>
              <p className="mx-auto mt-3 max-w-md text-sm leading-8 text-yalda-cream/65 md:mx-0 md:text-base">
                یلدا یک دقیقه بلندتر است. همان یک دقیقه را برای شروع مسیرت بگذار
                {maxOff > 0 && <>؛ تا <b className="text-yalda-gold">{fa(maxOff)}٪</b> تخفیف روی دوره‌ها و سرویس‌های گروه رفیعی</>}.
              </p>
              {show && !t.done && (
                <div className="mt-8 flex justify-center gap-2 sm:gap-3 md:justify-start" dir="rtl">
                  <CountBlock v={t.days} l="روز" /><CountBlock v={t.hours} l="ساعت" /><CountBlock v={t.minutes} l="دقیقه" /><CountBlock v={t.seconds} l="ثانیه" />
                </div>
              )}
              <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
                <a href="#courses" className="inline-flex items-center gap-2 rounded-full bg-yalda-ruby px-7 py-3.5 text-sm font-bold text-yalda-cream transition-transform hover:scale-[1.03]">
                  دیدن تخفیف‌های یلدا <ArrowLeft className="h-4 w-4" />
                </a>
                <a href="#fal" className="inline-flex items-center gap-2 rounded-full border border-yalda-gold/40 px-6 py-3.5 text-sm font-bold text-yalda-gold">فال حافظ</a>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-sm md:max-w-md">
              <div className="absolute -inset-3 rounded-t-full rounded-b-[2.5rem] border border-yalda-gold/30" aria-hidden />
              <div className="relative aspect-[3/4] overflow-hidden rounded-t-full rounded-b-[2rem] border border-yalda-gold/40">
                <img src={heroArt.url} alt="سفره شب یلدا با انار، هندوانه، شمع و دیوان حافظ" className="h-full w-full object-cover" style={{ objectPosition: "42% 60%" }} />
                <div className="absolute inset-0 bg-gradient-to-t from-yalda-night/70 via-transparent to-transparent" />
              </div>
              {maxOff > 0 && (
                <span className="absolute -right-2 bottom-8 flex h-24 w-24 rotate-[-8deg] flex-col items-center justify-center rounded-full bg-yalda-ruby leading-none text-yalda-cream shadow-2xl ring-4 ring-yalda-night">
                  <span className="text-[11px]">تا</span><b className="text-3xl font-black">{fa(maxOff)}٪</b><span className="text-[11px] font-bold">تخفیف</span>
                </span>
              )}
            </div>
          </div>
        </section>

        {/* Strip */}
        <div className="overflow-hidden border-y border-yalda-gold/20 bg-yalda-ruby py-3" dir="ltr" aria-hidden>
          <div className="bf-marquee flex w-max flex-nowrap items-center whitespace-nowrap">
            {Array.from({ length: 2 }).map((_, k) => (
              <div key={k} className="flex shrink-0 items-center" dir="rtl">
                {Array.from({ length: 8 }).map((_, j) => (
                  <span key={j} className="mx-5 flex shrink-0 items-center gap-5 text-sm font-black text-yalda-cream md:text-base">یلدا مبارک<span>🍉</span>تا {fa(maxOff || 50)}٪ تخفیف<span className="h-2 w-2 rounded-full bg-yalda-gold" />پرداخت اقساطی<span className="h-2 w-2 rounded-full bg-yalda-gold" /></span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Courses */}
        <section id="courses" className="scroll-mt-28 py-14 md:py-24">
          <div className="container mx-auto">
            <SectionHead eyebrow="دوره‌های آکادمی" title="دوره‌های یلدایی" sub={hasInstallments ? "قیمت‌ها فقط تا پایان جشنواره؛ دوره‌های واجد شرایط را می‌توانی قسطی شروع کنی." : "قیمت‌های ویژه فقط تا پایان جشنواره."} />
            {!show ? (
              <p className="rounded-3xl border border-yalda-gold/20 p-10 text-center text-yalda-cream/65">
                {notStarted ? "قیمت‌های ویژه با شروع جشنواره نمایش داده می‌شوند." : "این جشنواره به پایان رسیده است."}
              </p>
            ) : rows.length === 0 ? (
              <p className="rounded-3xl border border-yalda-gold/20 p-10 text-center text-yalda-cream/65">به‌زودی…</p>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
                {rows.map((r) => <CourseTile key={r.courses!.id} row={r} showPrices={show} gateways={gateways} onPrice={onPrice} />)}
              </div>
            )}
            {show && hasInstallments && (
              <div className="mt-8 flex flex-col items-center gap-3 rounded-[2rem] border border-yalda-gold/25 bg-yalda-plum p-6 text-center md:flex-row md:text-right">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-yalda-gold text-yalda-night"><CreditCard className="h-6 w-6" /></span>
                <div>
                  <h3 className="text-lg font-extrabold text-yalda-cream">پرداخت اقساطی هم داریم</h3>
                  <p className="mt-1 text-sm leading-7 text-yalda-cream/65">در صفحه ثبت‌نام، پرداخت قسطی را انتخاب کن و با قسط اول آموزش را شروع کن.</p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Fal */}
        <section id="fal" className="scroll-mt-28 pb-14 md:pb-24">
          <div className="container mx-auto"><HafezFal /></div>
        </section>

        {/* Services */}
        {show && services.length > 0 && (
          <section className="pb-24">
            <div className="container mx-auto">
              <SectionHead eyebrow="گروه رفیعی" title="یلدای سرویس‌های گروه رفیعی" sub="تخفیف یلدا فقط برای دوره‌ها نیست." />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-3">
                {services.map((s) => <ServiceTile key={s.id} s={s} />)}
              </div>
            </div>
          </section>
        )}
      </div>
    </MainLayout>
  );
};

export default YaldaLanding;
