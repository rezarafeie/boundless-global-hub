import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useCountdown } from '@/hooks/useCountdown';
import { useBlackFridayContext } from '@/contexts/BlackFridayContext';

interface BlackFridayBannerProps {
  endDate: string;
}

const fa = (n: number) => new Intl.NumberFormat('fa-IR', { minimumIntegerDigits: 2 }).format(n);

/** Slim site-wide campaign strip; its look follows the active campaign. */
const BlackFridayBanner: React.FC<BlackFridayBannerProps> = ({ endDate }) => {
  const t = useCountdown(endDate);
  const { campaign } = useBlackFridayContext();
  if (t.done) return null;
  const clock = `${fa(t.days)}:${fa(t.hours)}:${fa(t.minutes)}:${fa(t.seconds)}`;

  if (campaign.type === 'yalda') {
    return (
      <Link
        to="/yalda"
        dir="rtl"
        className="sticky top-16 z-40 block w-full bg-gradient-to-l from-yalda-deep via-yalda-ruby to-yalda-deep text-yalda-cream transition-opacity hover:opacity-95"
      >
        <div className="container mx-auto flex h-10 items-center justify-center gap-3 px-4 text-xs sm:text-sm">
          <span aria-hidden>🍉</span>
          <span className="font-black">جشنواره یلدا</span>
          <span className="hidden opacity-50 sm:inline">|</span>
          <span className="hidden opacity-90 sm:inline">بلندترین شب سال، بلندترین تخفیف آکادمی</span>
          <span className="opacity-50">|</span>
          <span className="font-semibold tabular-nums text-yalda-gold" dir="ltr">{clock}</span>
          <ArrowLeft className="h-3.5 w-3.5 opacity-80" />
        </div>
      </Link>
    );
  }

  return (
    <Link
      to="/blackfriday"
      dir="rtl"
      className="sticky top-16 z-40 block w-full bg-foreground text-background hover:opacity-95 transition-opacity"
    >
      <div className="container mx-auto px-4 h-10 flex items-center justify-center gap-3 text-xs sm:text-sm">
        <span className="font-black tracking-[0.2em]" dir="ltr">BLACK FRIDAY</span>
        <span className="hidden sm:inline opacity-40">|</span>
        <span className="hidden sm:inline opacity-80">تخفیف ویژه دوره‌ها</span>
        <span className="opacity-40">|</span>
        <span className="font-semibold tabular-nums" dir="ltr">{clock}</span>
        <ArrowLeft className="h-3.5 w-3.5 opacity-70" />
      </div>
    </Link>
  );
};

export default BlackFridayBanner;
