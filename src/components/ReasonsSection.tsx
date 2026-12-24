import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Smile,
  Sun,
  Sparkles,
  Star,
  Compass,
} from 'lucide-react';
import { BIRTHDAY_CONFIG, type AmazingReason } from '../config/birthdayConfig';
import { getNextIndex, getPrevIndex } from '../utils/birthdayLogic';

interface ReasonsSectionProps {
  reducedMotion: boolean;
}

const ICON_MAP: Record<AmazingReason['symbol'], typeof Heart> = {
  kindness: Heart,
  smile: Smile,
  energy: Sun,
  humor: Sparkles,
  loyalty: Star,
  dreamer: Compass,
};

export function ReasonsSection({ reducedMotion }: ReasonsSectionProps) {
  const reasons = BIRTHDAY_CONFIG.amazingReasons;
  const [index, setIndex] = useState(0);
  const current = reasons[index];
  const Icon = ICON_MAP[current.symbol];

  return (
    <section id="reasons" className="relative z-10 py-24 px-5 sm:px-8 max-w-4xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <p className="font-cinzel text-xs tracking-[0.26em] text-[#f3d28f]/90 mb-3">
          Chapter Five · Just A Few Reminders
        </p>
        <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#fff5f9] mb-3">
          Reasons Why You Are Amazing
        </h2>
        <p className="font-body text-sm sm:text-base text-[#e3d3f3]/80">
          Reveal one heartfelt compliment at a time — though there are honestly a thousand more.
        </p>
      </div>

      <div className="flex flex-col items-center">
        <div className="w-full max-w-xl min-h-[300px] relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 22, rotate: -1.5 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, y: -18, rotate: 1.5 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="surface-rose rounded-3xl p-8 sm:p-11 text-center"
            >
              <div className="w-14 h-14 mx-auto mb-5 rounded-full bg-gradient-to-br from-[#f3d28f]/28 to-[#f9a8d4]/25 border border-[#f3d28f]/50 flex items-center justify-center">
                <Icon className="w-6 h-6 text-[#f3d28f]" aria-hidden="true" />
              </div>

              <p className="font-cinzel text-[11px] tracking-[0.24em] text-[#f3d28f]/90 mb-3">
                {current.subtitle}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#fff5f9] mb-4">
                {current.title}
              </h3>
              <p className="font-body text-sm sm:text-base text-[#eadcf8]/88 leading-[1.8]">
                {current.description}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-8 flex items-center gap-5">
          <button
            type="button"
            onClick={() => setIndex((i) => getPrevIndex(i, reasons.length))}
            aria-label="Previous reason"
            className="btn-outline-gold p-3 rounded-full cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <span className="font-body text-xs text-[#e3d2f4]/80 tabular-nums min-w-[72px] text-center">
            {index + 1} of {reasons.length}
          </span>

          <button
            type="button"
            onClick={() => setIndex((i) => getNextIndex(i, reasons.length))}
            aria-label="Next reason"
            className="btn-champagne p-3 rounded-full cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
