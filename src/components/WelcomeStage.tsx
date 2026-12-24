import { motion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../config/birthdayConfig';

interface WelcomeStageProps {
  onStart: () => void;
  reducedMotion: boolean;
}

export function WelcomeStage({ onStart, reducedMotion }: WelcomeStageProps) {
  const headlineWords = BIRTHDAY_CONFIG.welcomeHeadline.split(' ');

  return (
    <section
      aria-label="Birthday welcome"
      className="relative z-10 min-h-[100svh] w-full flex flex-col items-center justify-center px-4 sm:px-6 py-12 sm:py-16 text-center"
    >
      <motion.div
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-3xl mx-auto"
      >
        <p className="font-cinzel text-xs sm:text-sm tracking-[0.28em] text-[#f3d28f]/90 mb-5">
          {BIRTHDAY_CONFIG.birthday.displayDate} · A Celebration of {BIRTHDAY_CONFIG.friendName}
        </p>

        <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-semibold leading-[1.15] text-[#fff6fa] tracking-tight mb-6">
          {headlineWords.map((word, index) => (
            <motion.span
              key={`${word}-${index}`}
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: reducedMotion ? 0 : 0.08 + index * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`inline-block mr-[0.28em] ${
                index === 1 ? 'font-script text-5xl sm:text-7xl lg:text-8xl text-gold-gradient font-normal px-1 align-baseline' : ''
              }`}
            >
              {word}
            </motion.span>
          ))}
        </h1>

        <motion.p
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: reducedMotion ? 0 : 0.55 }}
          className="font-body text-base sm:text-lg text-[#e9dcf5]/85 max-w-xl mx-auto leading-relaxed mb-10"
        >
          {BIRTHDAY_CONFIG.welcomeSubline}
        </motion.p>

        <motion.div
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: reducedMotion ? 0 : 0.72 }}
        >
          <button
            type="button"
            onClick={onStart}
            className="btn-champagne inline-flex items-center gap-3 px-8 py-4 rounded-full font-cinzel text-sm sm:text-base font-semibold tracking-wider cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Start the Surprise</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </motion.div>

        <p className="mt-8 text-xs text-[#cbb8e2]/65 tracking-wide">
          Best experienced with sound on · Music controls stay tucked in the corner
        </p>
      </motion.div>
    </section>
  );
}
