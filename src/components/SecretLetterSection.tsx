import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, MailOpen, Heart } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../config/birthdayConfig';

interface SecretLetterSectionProps {
  onOpenLetter: () => void;
  reducedMotion: boolean;
}

export function SecretLetterSection({
  onOpenLetter,
  reducedMotion,
}: SecretLetterSectionProps) {
  const [opened, setOpened] = useState(false);

  const handleOpen = () => {
    if (!opened) {
      setOpened(true);
      onOpenLetter();
    } else {
      setOpened(false);
    }
  };

  return (
    <section id="letter" className="relative z-10 py-24 px-5 sm:px-8 max-w-4xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <p className="font-cinzel text-xs tracking-[0.26em] text-[#f3d28f]/90 mb-3">
          Chapter Three · Secret Message
        </p>
        <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#fff5f9] mb-3">
          A Handwritten Note Just For You
        </h2>
        <p className="font-body text-sm sm:text-base text-[#e3d3f3]/80">
          Break the golden seal to unfold a quiet letter written straight from the heart.
        </p>
      </div>

      <div className="flex flex-col items-center">
        <AnimatePresence mode="wait">
          {!opened ? (
            <motion.button
              key="envelope-closed"
              type="button"
              onClick={handleOpen}
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.4 }}
              className="group relative w-full max-w-[460px] aspect-[16/10] rounded-2xl bg-gradient-to-br from-[#351b52] via-[#271440] to-[#1a1030] border border-[#f3d28f]/55 shadow-[0_28px_64px_rgba(6,2,16,0.65)] overflow-hidden cursor-pointer flex items-center justify-center focus-visible:ring-2 focus-visible:ring-[#f3d28f]"
              aria-label="Open sealed secret envelope"
            >
              {/* Diagonal envelope fold lines */}
              <svg
                aria-hidden="true"
                viewBox="0 0 400 250"
                className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
                preserveAspectRatio="none"
              >
                <path
                  d="M0,0 L200,138 L400,0"
                  fill="rgba(243,210,143,0.08)"
                  stroke="#f3d28f"
                  strokeWidth="1.2"
                />
                <path
                  d="M0,250 L155,112 M400,250 L245,112"
                  stroke="#f3d28f"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                />
              </svg>

              {/* Golden Wax Seal */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#fce5b0] via-[#d9a94e] to-[#a97227] flex items-center justify-center shadow-[0_10px_28px_rgba(243,210,143,0.45)] group-hover:scale-110 transition-transform duration-300">
                  <Mail className="w-7 h-7 text-[#2a133d]" aria-hidden="true" />
                </div>
                <p className="font-script text-3xl text-gold-gradient mt-4">
                  For {BIRTHDAY_CONFIG.friendName}’s Eyes Only
                </p>
                <span className="font-cinzel text-[11px] tracking-[0.2em] text-[#fde7b6]/85 mt-1">
                  Click to Unseal Letter
                </span>
              </div>
            </motion.button>
          ) : (
            <motion.article
              key="envelope-open"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 24, rotateX: -12 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-2xl max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl bg-[#fff8f0] text-[#2a1834] border border-[#e3bf7b] shadow-[0_32px_78px_rgba(5,2,16,0.68)] p-5 sm:p-12"
            >
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#d8b06c]/35">
                <span className="font-cinzel text-xs tracking-[0.22em] text-[#9b6b2b]">
                  Secret Letter · {BIRTHDAY_CONFIG.birthday.displayDate}
                </span>
                <Heart className="w-5 h-5 text-[#d46195] fill-[#f9a8d4]/60" aria-hidden="true" />
              </div>

              <h3 className="font-script text-4xl sm:text-5xl text-[#7a2c66] mb-6">
                {BIRTHDAY_CONFIG.secretLetterGreeting}
              </h3>

              <div className="space-y-5 font-body text-[15px] sm:text-base leading-[1.85] text-[#3a2444]">
                {BIRTHDAY_CONFIG.secretLetterParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="mt-8 pt-5 border-t border-[#d8b06c]/35 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-body text-xs text-[#6e517d]">
                    {BIRTHDAY_CONFIG.secretLetterSignOff}
                  </p>
                  <p className="font-script text-3xl text-[#8d5d1f] leading-tight">
                    {BIRTHDAY_CONFIG.senderName}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleOpen}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#c79948]/50 text-xs font-medium text-[#6e4615] hover:bg-[#f3d28f]/25 transition-colors cursor-pointer"
                >
                  <MailOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Seal Envelope Again</span>
                </button>
              </div>
            </motion.article>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
