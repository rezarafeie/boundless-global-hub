import { useCallback, useEffect, useRef, useState } from "react";
import {
  Maximize, Minimize, Pause, Play, RotateCcw, RotateCw, Settings, SkipForward, Volume2, VolumeX, PictureInPicture2, Loader2,
} from "lucide-react";
import { fa, mmss } from "../data";

type Props = {
  src: string;
  poster?: string;
  startAt?: number;
  onProgress?: (t: number, d: number) => void;
  onEnded?: () => void;
  nextTitle?: string;
  onNext?: () => void;
};

const SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2];
const SPEED_KEY = "rafiei-v2-speed";

export default function VideoPlayer({ src, poster, startAt = 0, onProgress, onEnded, nextTitle, onNext }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const v = useRef<HTMLVideoElement>(null);
  const hideT = useRef<number>();
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const [d, setD] = useState(0);
  const [buf, setBuf] = useState(0);
  const [muted, setMuted] = useState(false);
  const [vol, setVol] = useState(1);
  const [speed, setSpeed] = useState(() => Number(localStorage.getItem(SPEED_KEY)) || 1);
  const [menu, setMenu] = useState(false);
  const [fs, setFs] = useState(false);
  const [ui, setUi] = useState(true);
  const [waiting, setWaiting] = useState(false);
  const [ended, setEnded] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [flash, setFlash] = useState<string | null>(null);

  // reset on source change
  useEffect(() => {
    setEnded(false);
    setCountdown(5);
    setT(0);
    setBuf(0);
  }, [src]);

  useEffect(() => {
    if (v.current) v.current.playbackRate = speed;
    localStorage.setItem(SPEED_KEY, String(speed));
  }, [speed, src]);

  const poke = useCallback(() => {
    setUi(true);
    window.clearTimeout(hideT.current);
    hideT.current = window.setTimeout(() => {
      if (v.current && !v.current.paused) { setUi(false); setMenu(false); }
    }, 2600);
  }, []);

  const toggle = useCallback(() => {
    const el = v.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {}); else el.pause();
    poke();
  }, [poke]);

  const seekBy = useCallback((s: number) => {
    const el = v.current;
    if (!el) return;
    el.currentTime = Math.min(Math.max(0, el.currentTime + s), el.duration || 0);
    setFlash(s > 0 ? `+${fa(s)}` : `−${fa(-s)}`);
    window.setTimeout(() => setFlash(null), 500);
    poke();
  }, [poke]);

  const toggleFs = useCallback(() => {
    const el = wrap.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null;
    const vid = v.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    else if (vid?.webkitEnterFullscreen) vid.webkitEnterFullscreen(); // iOS
  }, []);

  useEffect(() => {
    const on = () => setFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);

  // keyboard shortcuts (RTL-aware: ArrowLeft = forward on screen? keep standard media semantics)
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === " " || e.key === "k") { e.preventDefault(); toggle(); }
      else if (e.key === "ArrowRight" || e.key === "l") seekBy(10);
      else if (e.key === "ArrowLeft" || e.key === "j") seekBy(-10);
      else if (e.key === "f") toggleFs();
      else if (e.key === "m") setMuted((m) => !m);
      else if (e.key === ">" ) setSpeed((s) => SPEEDS[Math.min(SPEEDS.indexOf(s) + 1, SPEEDS.length - 1)] ?? s);
      else if (e.key === "<" ) setSpeed((s) => SPEEDS[Math.max(SPEEDS.indexOf(s) - 1, 0)] ?? s);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [toggle, seekBy, toggleFs]);

  useEffect(() => { if (v.current) { v.current.muted = muted; v.current.volume = vol; } }, [muted, vol]);

  // autoplay-next countdown
  useEffect(() => {
    if (!ended || !onNext) return;
    if (countdown <= 0) { onNext(); return; }
    const id = window.setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(id);
  }, [ended, countdown, onNext]);

  // double-tap seeking for touch
  const lastTap = useRef(0);
  const onTap = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "touch") { toggle(); return; }
    const now = Date.now();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (now - lastTap.current < 300) {
      seekBy(x > rect.width / 2 ? 10 : -10);
      lastTap.current = 0;
    } else {
      lastTap.current = now;
      if (!ui) poke(); else window.setTimeout(() => { if (lastTap.current === now) toggle(); }, 300);
    }
  };

  const pct = d ? (t / d) * 100 : 0;
  const bufPct = d ? (buf / d) * 100 : 0;

  return (
    <div
      ref={wrap}
      dir="ltr"
      className={`relative bg-black select-none overflow-hidden group ${fs ? "w-screen h-screen" : "w-full aspect-video"} ${ui ? "" : "cursor-none"}`}
      onPointerMove={poke}
      onMouseLeave={() => playing && setUi(false)}
    >
      <video
        ref={v}
        src={src}
        poster={poster}
        playsInline
        preload="metadata"
        className="absolute inset-0 w-full h-full object-contain"
        onLoadedMetadata={(e) => {
          const el = e.currentTarget;
          setD(el.duration);
          el.playbackRate = speed;
          if (startAt > 5 && startAt < el.duration - 5) el.currentTime = startAt;
        }}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          setT(el.currentTime);
          if (el.buffered.length) setBuf(el.buffered.end(el.buffered.length - 1));
          onProgress?.(el.currentTime, el.duration);
        }}
        onProgress={(e) => { const el = e.currentTarget; if (el.buffered.length) setBuf(el.buffered.end(el.buffered.length - 1)); }}
        onPlay={() => { setPlaying(true); setEnded(false); poke(); }}
        onPause={() => { setPlaying(false); setUi(true); }}
        onWaiting={() => setWaiting(true)}
        onPlaying={() => setWaiting(false)}
        onCanPlay={() => setWaiting(false)}
        onEnded={() => { setPlaying(false); setEnded(true); setUi(true); onEnded?.(); }}
      />

      {/* tap layer */}
      <div className="absolute inset-0" onPointerUp={onTap} onDoubleClick={(e) => { if (e.nativeEvent instanceof MouseEvent) toggleFs(); }} />

      {waiting && <Loader2 className="absolute top-1/2 left-1/2 -ml-6 -mt-6 w-12 h-12 text-white animate-spin pointer-events-none" />}

      {flash && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/60 text-white rounded-full px-5 py-3 text-lg font-bold pointer-events-none" dir="rtl">
          {flash} ثانیه
        </div>
      )}

      {!playing && !ended && !waiting && (
        <button onClick={toggle} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 grid place-items-center w-20 h-20 rounded-full bg-[rgb(var(--brand))] text-[rgb(var(--brand-ink))] shadow-[0_0_0_12px_rgba(255,193,7,.25)] hover:scale-105 transition" aria-label="پخش">
          <Play className="w-9 h-9 ml-1 fill-current" />
        </button>
      )}

      {ended && (
        <div className="absolute inset-0 bg-black/80 grid place-items-center text-white text-center p-6" dir="rtl">
          <div>
            {onNext ? (
              <>
                <div className="text-[13px] text-zinc-400">جلسه بعد تا {fa(countdown)} ثانیه دیگر</div>
                <div className="mt-2 text-xl font-extrabold">{nextTitle}</div>
                <div className="mt-5 flex gap-3 justify-center">
                  <button onClick={onNext} className="v2-btn-brand"><SkipForward className="w-5 h-5" /> پخش جلسه بعد</button>
                  <button onClick={() => { setEnded(false); setCountdown(5); v.current && (v.current.currentTime = 0); }} className="v2-btn bg-white/10 text-white">تماشای دوباره</button>
                </div>
              </>
            ) : (
              <>
                <div className="text-2xl font-extrabold">🎉 تبریک! دوره را تمام کردی</div>
                <button onClick={() => { setEnded(false); v.current && (v.current.currentTime = 0); }} className="mt-5 v2-btn bg-white/10 text-white">تماشای دوباره</button>
              </>
            )}
          </div>
        </div>
      )}

      {/* controls */}
      <div className={`absolute inset-x-0 bottom-0 pt-16 pb-2 px-3 bg-gradient-to-t from-black/85 via-black/40 to-transparent transition-opacity duration-300 ${ui || !playing ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
        {/* seek bar */}
        <div className="relative h-4 flex items-center group/seek">
          <div className="absolute inset-x-0 h-1 group-hover/seek:h-1.5 transition-all rounded-full bg-white/20 overflow-hidden">
            <div className="absolute inset-y-0 left-0 bg-white/35" style={{ width: `${bufPct}%` }} />
            <div className="absolute inset-y-0 left-0 bg-[rgb(var(--brand))]" style={{ width: `${pct}%` }} />
          </div>
          <input
            type="range"
            min={0}
            max={d || 0}
            step={0.1}
            value={t}
            aria-label="زمان"
            onChange={(e) => { if (v.current) v.current.currentTime = Number(e.target.value); setT(Number(e.target.value)); poke(); }}
            className="absolute inset-x-0 w-full h-4 opacity-0 cursor-pointer"
          />
          <div className="absolute w-3.5 h-3.5 -ml-[7px] rounded-full bg-[rgb(var(--brand))] pointer-events-none shadow" style={{ left: `${pct}%` }} />
        </div>

        <div className="mt-1 flex items-center gap-1 sm:gap-2 text-white">
          <button onClick={toggle} className="p-2 hover:bg-white/10 rounded-lg" aria-label={playing ? "توقف" : "پخش"}>
            {playing ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
          </button>
          <button onClick={() => seekBy(-10)} className="p-2 hover:bg-white/10 rounded-lg" aria-label="۱۰ ثانیه عقب"><RotateCcw className="w-5 h-5" /></button>
          <button onClick={() => seekBy(10)} className="p-2 hover:bg-white/10 rounded-lg" aria-label="۱۰ ثانیه جلو"><RotateCw className="w-5 h-5" /></button>
          <div className="hidden sm:flex items-center group/vol">
            <button onClick={() => setMuted((m) => !m)} className="p-2 hover:bg-white/10 rounded-lg" aria-label="صدا">
              {muted || vol === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <input type="range" min={0} max={1} step={0.05} value={muted ? 0 : vol} aria-label="بلندی صدا"
              onChange={(e) => { setVol(Number(e.target.value)); setMuted(Number(e.target.value) === 0); }}
              className="v2-range w-0 opacity-0 group-hover/vol:w-20 group-hover/vol:opacity-100 transition-all duration-300" />
          </div>
          <span className="text-[12px] sm:text-[13px] tabular-nums px-1">{mmss(t)} / {mmss(d)}</span>

          <div className="ml-auto flex items-center gap-1">
            {onNext && (
              <button onClick={onNext} className="p-2 hover:bg-white/10 rounded-lg" aria-label="جلسه بعد"><SkipForward className="w-5 h-5" /></button>
            )}
            <div className="relative">
              <button onClick={() => setMenu((m) => !m)} className="h-9 px-2 hover:bg-white/10 rounded-lg flex items-center gap-1 text-[13px] font-bold" aria-label="سرعت پخش">
                <Settings className="w-4 h-4" /> {fa(speed)}x
              </button>
              {menu && (
                <div className="absolute bottom-11 right-0 bg-zinc-900/95 rounded-xl p-1.5 min-w-[130px] shadow-xl" dir="rtl">
                  <div className="px-3 py-1.5 text-[11px] text-zinc-400">سرعت پخش</div>
                  {SPEEDS.map((s) => (
                    <button key={s} onClick={() => { setSpeed(s); setMenu(false); }}
                      className={`w-full text-right px-3 py-2 rounded-lg text-[13px] hover:bg-white/10 ${s === speed ? "text-[rgb(var(--brand))] font-bold" : ""}`}>
                      {s === 1 ? "عادی" : `${fa(s)}x`}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {"pictureInPictureEnabled" in document && (
              <button onClick={() => { const el = v.current; if (!el) return; document.pictureInPictureElement ? document.exitPictureInPicture() : el.requestPictureInPicture?.().catch(() => {}); }}
                className="hidden sm:block p-2 hover:bg-white/10 rounded-lg" aria-label="تصویر در تصویر"><PictureInPicture2 className="w-5 h-5" /></button>
            )}
            <button onClick={toggleFs} className="p-2 hover:bg-white/10 rounded-lg" aria-label="تمام‌صفحه">
              {fs ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
