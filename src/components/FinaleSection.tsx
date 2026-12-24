import { Sparkles, PartyPopper, RotateCcw } from 'lucide-react';
import { BIRTHDAY_CONFIG, type MemoryPhoto } from '../config/birthdayConfig';

interface FinaleSectionProps {
  memories: MemoryPhoto[];
  onTriggerFireworks: () => void;
  onReplayJourney: () => void;
  onOpenHiddenSurprise: () => void;
}

export function FinaleSection({
  memories,
  onTriggerFireworks,
  onReplayJourney,
  onOpenHiddenSurprise,
}: FinaleSectionProps) {
  const featured = memories.slice(0, 4);

  return (
    <section
      id="finale"
      className="relative z-10 min-h-screen flex flex-col items-center justify-center py-24 px-5 sm:px-8 max-w-6xl mx-auto text-center"
    >
      <p className="font-cinzel text-xs sm:text-sm tracking-[0.32em] text-[#f3d28f] mb-4">
        The Grand Finale · {BIRTHDAY_CONFIG.birthday.displayDate}
      </p>

      <h2 className="font-cinzel text-4xl sm:text-6xl lg:text-7xl font-bold tracking-[0.08em] text-gold-gradient drop-shadow-[0_0_32px_rgba(243,210,143,0.35)] mb-3">
        {BIRTHDAY_CONFIG.finaleTitle}
      </h2>

      <p className="font-script text-5xl sm:text-6xl text-[#fbcfe8] mb-10">
        Dear {BIRTHDAY_CONFIG.friendName}
      </p>

      {/* Best Photos Showcase Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 w-full mb-12">
        {featured.map((photo, idx) => (
          <div
            key={photo.id}
            style={{ transform: `rotate(${idx % 2 === 0 ? -2 : 2}deg)` }}
            className="bg-[#fff9f3] p-2 pb-4 rounded-md shadow-[0_18px_40px_rgba(5,2,16,0.58)] border border-[#f3d28f]/40"
          >
            <img
              src={photo.src}
              alt={photo.title}
              referrerPolicy="no-referrer"
              className="w-full aspect-[4/3] object-contain rounded-sm"
            />
          </div>
        ))}
      </div>

      {/* Emotional Closing Message */}
      <div className="surface-velvet rounded-3xl p-8 sm:p-12 max-w-3xl mx-auto mb-10">
        <p className="font-display text-lg sm:text-2xl leading-[1.65] text-[#fff6fa] mb-5">
          “{BIRTHDAY_CONFIG.finaleMessage}”
        </p>
        <p className="font-script text-3xl text-gold-gradient">
          — {BIRTHDAY_CONFIG.senderName}
        </p>
        <p className="font-body text-xs text-[#d6c2ee]/72 mt-3">
          {BIRTHDAY_CONFIG.finaleSubnote}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={onTriggerFireworks}
          className="btn-champagne inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full font-cinzel text-sm font-semibold tracking-wider cursor-pointer whitespace-nowrap"
        >
          <PartyPopper className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Launch Fireworks & Confetti</span>
        </button>

        <button
          type="button"
          onClick={onReplayJourney}
          className="btn-outline-gold inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-medium cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Replay From Start</span>
        </button>
      </div>

      {/* Discreet Hidden Surprise Trigger */}
      <div className="mt-14">
        <button
          type="button"
          onClick={onOpenHiddenSurprise}
          aria-label="Open hidden birthday surprise"
          className="inline-flex items-center gap-2 text-xs text-[#f3d28f]/75 hover:text-[#fde6a6] transition-colors cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Psst… there is one secret star left here</span>
        </button>
      </div>
    </section>
  );
}
