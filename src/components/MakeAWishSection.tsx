import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Star, Sparkles } from 'lucide-react';
import { sanitizeWishText } from '../utils/birthdayLogic';

interface MakeAWishSectionProps {
  onSendWish: () => void;
  reducedMotion: boolean;
}

export function MakeAWishSection({ onSendWish, reducedMotion }: MakeAWishSectionProps) {
  const [wishInput, setWishInput] = useState('');
  const [sentWish, setSentWish] = useState<string | null>(null);
  const [wishError, setWishError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeWishText(wishInput);
    if (!cleaned) {
      setWishError('Whisper a wish in the box first before sending it to the stars.');
      return;
    }
    setWishError(null);
    setSentWish(cleaned);
    setWishInput('');
    onSendWish();
  };

  return (
    <section id="wish" className="relative z-10 py-24 px-5 sm:px-8 max-w-4xl mx-auto text-center">
      <p className="font-cinzel text-xs tracking-[0.26em] text-[#f3d28f]/90 mb-3">
        Chapter Six · Make a Wish
      </p>
      <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#fff5f9] mb-4">
        Send a Birthday Wish Into the Sky
      </h2>
      <p className="font-body text-sm sm:text-base text-[#e3d3f3]/80 max-w-xl mx-auto mb-10">
        Write something close to your heart and click the golden star to release glowing stardust upward into the night.
      </p>

      <div className="surface-velvet rounded-3xl p-8 sm:p-11 max-w-2xl mx-auto">
        <button
          type="button"
          onClick={() => {
            if (wishInput.trim()) {
              const cleaned = sanitizeWishText(wishInput);
              setSentWish(cleaned);
              setWishInput('');
              setWishError(null);
              onSendWish();
            } else {
              onSendWish();
            }
          }}
          aria-label="Tap the magical wish star"
          className="group relative w-28 h-28 mx-auto mb-7 rounded-full flex items-center justify-center bg-gradient-to-br from-[#fff5cf]/25 via-[#f3d28f]/20 to-[#f9a8d4]/15 border border-[#f3d28f]/55 cursor-pointer hover:scale-105 transition-transform duration-300 shadow-[0_0_50px_rgba(243,210,143,0.3)]"
        >
          <Star
            className="w-12 h-12 text-[#f3d28f] fill-[#f3d28f]/85 group-hover:rotate-12 transition-transform duration-300"
            aria-hidden="true"
          />
        </button>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label htmlFor="birthday-wish" className="sr-only">
            Write your birthday wish
          </label>
          <textarea
            id="birthday-wish"
            rows={3}
            value={wishInput}
            onChange={(e) => {
              setWishInput(e.target.value);
              setWishError(null);
            }}
            placeholder="Write a secret wish for the year ahead…"
            className="w-full rounded-2xl bg-[#120b26] border border-[#f3d28f]/35 px-5 py-3.5 text-sm sm:text-base text-[#fff5f9] placeholder:text-[#cbb7e2]/50 focus:border-[#f3d28f] focus:ring-1 focus:ring-[#f3d28f] resize-none"
          />

          {wishError && (
            <p role="alert" className="text-xs text-[#fda4af]">
              {wishError}
            </p>
          )}

          <button
            type="submit"
            className="btn-champagne inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full font-cinzel text-sm font-semibold tracking-wider cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Release My Wish</span>
          </button>
        </form>

        {sentWish && (
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 pt-6 border-t border-[#f3d28f]/20"
          >
            <p className="font-cinzel text-[11px] tracking-[0.22em] text-[#f3d28f] mb-1.5">
              Carried Into the Night Sky
            </p>
            <p className="font-script text-3xl text-[#fbcfe8] leading-snug">
              “{sentWish}”
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
}
