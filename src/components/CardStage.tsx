import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, ArrowRight, RotateCcw } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../config/birthdayConfig';

interface CardStageProps {
  onOpenCard: () => void;
  onContinue: () => void;
  reducedMotion: boolean;
}

export function CardStage({ onOpenCard, onContinue, reducedMotion }: CardStageProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleToggleOpen = () => {
    if (!isOpen) {
      setIsOpen(true);
      onOpenCard();
    } else {
      setIsOpen(false);
    }
  };

  return (
    <section
      aria-label="3D Birthday Greeting Card"
      className="relative z-10 min-h-screen w-full flex flex-col items-center justify-center px-5 py-14"
    >
      <div className="text-center mb-10 max-w-xl">
        <p className="font-cinzel text-xs tracking-[0.26em] text-[#f3d28f]/90 mb-2">
          Chapter One · Your Greeting Card
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#fff5f9]">
          {isOpen ? 'A Message From the Heart' : 'Click the Card to Unfold Your Wish'}
        </h2>
      </div>

      {/* Realistic 2-Page 3D Folding Card */}
      <div className="perspective-1600 w-full flex justify-center">
        <div
          data-card-open={isOpen ? 'true' : 'false'}
          className="relative w-[calc(100vw-40px)] max-w-[300px] sm:w-[340px] sm:max-w-none h-[460px] sm:h-[470px] preserve-3d"
          style={{
            transition: reducedMotion
              ? 'none'
              : 'transform 1050ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Inside Right Page (stationary base) */}
          <div className="hidden sm:flex absolute inset-0 rounded-r-2xl bg-[#fff8f2] text-[#2a1736] shadow-[0_28px_70px_rgba(6,2,18,0.65)] border border-[#e7c587]/65 p-7 flex-col justify-between overflow-hidden">
            <div>
              <p className="font-cinzel text-[11px] tracking-[0.22em] text-[#9f6e2d] mb-2.5">
                {BIRTHDAY_CONFIG.birthday.displayDate}
              </p>
              <h3 className="font-script text-[38px] text-[#7c2d68] leading-[1.08] mb-3.5">
                {BIRTHDAY_CONFIG.cardInsideGreeting}
              </h3>
              <p className="font-body text-[14px] leading-[1.68] text-[#3a2448]">
                {BIRTHDAY_CONFIG.cardInsideBody}
              </p>
            </div>
            <div className="pt-3.5 border-t border-[#d8b06c]/35 flex items-end justify-between gap-3">
              <div>
                <p className="font-body text-xs text-[#6d507d]">
                  {BIRTHDAY_CONFIG.cardInsideSignOff}
                </p>
                <p className="font-script text-[28px] text-[#8d5d1f] leading-tight">
                  {BIRTHDAY_CONFIG.senderName}
                </p>
              </div>
              <Heart className="w-5 h-5 text-[#db6a9b] fill-[#f9a8d4]/60 shrink-0" aria-hidden="true" />
            </div>
          </div>

          {/* Mobile Open Message Card (replaces side-by-side spread on narrow screens) */}
          <div
            className={`sm:hidden absolute inset-0 rounded-2xl bg-[#fff8f2] text-[#2a1736] shadow-[0_28px_70px_rgba(6,2,18,0.65)] border border-[#e7c587]/65 p-4 flex flex-col justify-between overflow-y-auto transition-opacity duration-500 ${
              isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
          >
            <div>
              <div className="w-full h-[150px] mb-3 rounded-xl overflow-hidden border-4 border-white bg-[#f7eefc] shadow-[0_10px_24px_rgba(62,28,82,0.18)]">
                <img
                  src={BIRTHDAY_CONFIG.memories[0].src}
                  alt={BIRTHDAY_CONFIG.memories[0].title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <p className="font-cinzel text-[10px] tracking-[0.22em] text-[#9f6e2d] mb-2">
                {BIRTHDAY_CONFIG.birthday.displayDate}
              </p>
              <h3 className="font-script text-[30px] text-[#7c2d68] leading-[1.06] mb-2">
                {BIRTHDAY_CONFIG.cardInsideGreeting}
              </h3>
              <p className="font-body text-[12.5px] leading-[1.48] text-[#3a2448]">
                {BIRTHDAY_CONFIG.cardInsideBody}
              </p>
            </div>
            <div className="pt-3 border-t border-[#d8b06c]/35 flex items-end justify-between">
              <div>
                <p className="font-body text-xs text-[#6d507d]">
                  {BIRTHDAY_CONFIG.cardInsideSignOff}
                </p>
                <p className="font-script text-2xl text-[#8d5d1f] leading-tight">
                  {BIRTHDAY_CONFIG.senderName}
                </p>
              </div>
              <Heart className="w-5 h-5 text-[#db6a9b] fill-[#f9a8d4]/60 shrink-0" aria-hidden="true" />
            </div>
          </div>

          {/* Hinged Front Cover (folds open to become the left inside spread page!) */}
          <button
            type="button"
            onClick={handleToggleOpen}
            aria-label={isOpen ? 'Close greeting card' : 'Open greeting card'}
            aria-expanded={isOpen}
            className={`absolute inset-0 w-full h-full preserve-3d cursor-pointer text-left focus-visible:ring-2 focus-visible:ring-[#f3d28f] rounded-2xl ${
              isOpen ? 'sm:block hidden' : 'block'
            }`}
            style={{
              transformOrigin: 'left center',
              transform: isOpen ? 'rotateY(-179deg)' : 'rotateY(0deg)',
              transition: reducedMotion
                ? 'none'
                : 'transform 1050ms cubic-bezier(0.22, 1, 0.36, 1)',
              zIndex: isOpen ? 3 : 5,
            }}
          >
            {/* Outer Cover Front */}
            <div className="absolute inset-0 backface-hidden rounded-2xl bg-gradient-to-br from-[#2b1448] via-[#401d5c] to-[#1a1338] border border-[#f3d28f]/65 shadow-[0_30px_70px_rgba(6,2,18,0.68)] p-6 flex flex-col items-center justify-between text-center">
              <div className="w-full h-full rounded-xl border border-[#f3d28f]/35 p-6 flex flex-col items-center justify-between">
                <p className="font-cinzel text-[11px] tracking-[0.28em] text-[#f3d28f]">
                  {BIRTHDAY_CONFIG.cardCoverSubtitle}
                </p>

                <div>
                  <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-gradient-to-br from-[#fce4ab] via-[#e2b45d] to-[#b57f2d] flex items-center justify-center shadow-[0_8px_24px_rgba(243,210,143,0.45)]">
                    <Heart className="w-7 h-7 text-[#2d1444] fill-[#2d1444]/85" aria-hidden="true" />
                  </div>
                  <h3 className="font-script text-5xl text-gold-gradient leading-tight mb-2">
                    {BIRTHDAY_CONFIG.cardCoverTitle}
                  </h3>
                  <p className="font-body text-xs text-[#e9d5ff]/80 tracking-wide">
                    Sealed with stardust & gratitude
                  </p>
                </div>

                <span className="font-cinzel text-[11px] tracking-[0.2em] text-[#fde7b6]/90 underline underline-offset-4 decoration-[#f3d28f]/50">
                  Tap to Open Card
                </span>
              </div>
            </div>

            {/* Inner Left Spread Page (back face of front cover) */}
            <div
              className="absolute inset-0 backface-hidden rounded-l-2xl bg-gradient-to-br from-[#fdf2f8] via-[#f7eefc] to-[#fff7e8] border border-[#e7c587]/65 border-r-[#d4a650]/35 p-7 flex flex-col items-center justify-center text-center shadow-[0_28px_70px_rgba(6,2,18,0.45)]"
              style={{ transform: 'rotateY(180deg)' }}
            >
              <div className="w-40 h-48 rounded-lg overflow-hidden border-[5px] border-white shadow-[0_14px_32px_rgba(62,28,82,0.18)] -rotate-3 mb-6">
                <img
                  src={BIRTHDAY_CONFIG.memories[0].src}
                  alt={BIRTHDAY_CONFIG.memories[0].title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <p className="font-script text-4xl text-[#7c2d68] mb-2">
                Forever Golden
              </p>
              <p className="font-body text-xs text-[#5d4270] max-w-[210px] leading-relaxed">
                May every sunrise this year carry the warmth of your favorite laugh.
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Action Controls Below Card */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.25 }}
        className="relative z-20 mt-12 flex flex-wrap items-center justify-center gap-4"
      >
        <button
          type="button"
          onClick={handleToggleOpen}
          className="btn-outline-gold inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium cursor-pointer whitespace-nowrap"
        >
          {isOpen ? (
            <>
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Fold Card</span>
            </>
          ) : (
            <span>Open Your Card</span>
          )}
        </button>

        <button
          type="button"
          onClick={onContinue}
          className="btn-champagne inline-flex items-center gap-2.5 px-7 py-3 rounded-full font-cinzel text-sm font-semibold tracking-wider cursor-pointer whitespace-nowrap"
        >
          <span>Continue to Your Cake</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </motion.div>
    </section>
  );
}
