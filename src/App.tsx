import { useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { BIRTHDAY_CONFIG } from './config/birthdayConfig';
import { musicBox } from './utils/audioEngine';
import { UniverseCanvas, type UniverseMood } from './components/UniverseCanvas';
import { CelebrationCanvas, type CelebrationHandle } from './components/CelebrationCanvas';
import { SparkleCursor } from './components/SparkleCursor';
import { WelcomeStage } from './components/WelcomeStage';
import { CardStage } from './components/CardStage';
import { CakeStage } from './components/CakeStage';
import { PhotoMemoriesSection } from './components/PhotoMemoriesSection';
import { GiftBoxSection } from './components/GiftBoxSection';
import { SecretLetterSection } from './components/SecretLetterSection';
import { ReasonsSection } from './components/ReasonsSection';
import { MakeAWishSection } from './components/MakeAWishSection';
import { FinaleSection } from './components/FinaleSection';
import { HiddenSurpriseModal } from './components/HiddenSurpriseModal';
import { AudioDock } from './components/AudioDock';

type ExperienceStage = 'welcome' | 'card' | 'cake' | 'universe';

function getInitialStage(): ExperienceStage {
  if (typeof window === 'undefined') return 'welcome';
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1' ? 'universe' : 'welcome';
}

export default function App() {
  const [stage, setStage] = useState<ExperienceStage>(getInitialStage);
  const memories = BIRTHDAY_CONFIG.memories;
  const [hiddenOpen, setHiddenOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicMuted, setMusicMuted] = useState(false);
  const [mood, setMood] = useState<UniverseMood>(() =>
    getInitialStage() === 'universe' ? 'universe' : 'welcome'
  );

  const celebrationRef = useRef<CelebrationHandle>(null);

  useEffect(() => {
    document.body.dataset.state = stage;
  }, [stage]);

  useEffect(() => {
    return () => {
      musicBox.dispose();
    };
  }, []);

  const handleToggleMusic = () => {
    if (musicPlaying) {
      musicBox.pause();
      setMusicPlaying(false);
    } else {
      const ok = musicBox.start();
      if (ok) {
        musicBox.setMuted(musicMuted);
        setMusicPlaying(true);
      }
    }
  };

  const handleToggleMute = () => {
    const next = !musicMuted;
    setMusicMuted(next);
    musicBox.setMuted(next);
  };

  const handleStartSurprise = () => {
    if (!musicPlaying) {
      const ok = musicBox.start();
      if (ok) setMusicPlaying(true);
    }
    musicBox.playSparkleChime();
    celebrationRef.current?.petalsShower(36);
    setStage('card');
    setMood('card');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCard = () => {
    musicBox.playSparkleChime();
    celebrationRef.current?.petalsShower(52);
    celebrationRef.current?.confettiBurst(0.5, 0.5, 85);
  };

  const handleGoToCake = () => {
    setStage('cake');
    setMood('cake');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBlowCandles = () => {
    musicBox.playCelebrateFanfare();
    celebrationRef.current?.fireworksShow(5);
    celebrationRef.current?.confettiBurst(0.5, 0.45, 110);
  };

  const handleUnlockMemories = () => {
    musicBox.playCelebrateFanfare();
    celebrationRef.current?.confettiBurst(0.5, 0.4, 120);
    celebrationRef.current?.heartsFloat(28);
    setStage('universe');
    setMood('universe');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleTriggerFinaleCelebration = () => {
    setMood('finale');
    musicBox.playCelebrateFanfare();
    celebrationRef.current?.fireworksShow(6);
    celebrationRef.current?.confettiBurst(0.5, 0.42, 130);
    celebrationRef.current?.heartsFloat(30);
  };

  const handleReplayJourney = () => {
    setStage('welcome');
    setMood('welcome');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <div className={`relative min-h-screen overflow-x-hidden ${reducedMotion ? 'reduced-motion' : ''}`}>
        {/* Persistent Three.js Dreamy Birthday Universe */}
        <UniverseCanvas mood={mood} reducedMotion={reducedMotion} />

        {/* Celebratory Confetti / Petals / Fireworks Overlay */}
        <CelebrationCanvas ref={celebrationRef} reducedMotion={reducedMotion} />

        {/* Custom Sparkle Cursor */}
        <SparkleCursor reducedMotion={reducedMotion} />

        {/* Minimal 3-Zone Top Bar once unlocked */}
        {stage === 'universe' && (
          <header className="fixed top-0 inset-x-0 z-30 bg-[#110824]/92 border-b border-[#f3d28f]/18 px-3 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-8">
            <a
              href="#memories"
              className="font-script text-xl sm:text-3xl text-gold-gradient whitespace-nowrap shrink min-w-0"
            >
              For {BIRTHDAY_CONFIG.friendName}
            </a>

            <nav
              aria-label="Birthday chapters"
              className="hidden md:flex items-center gap-6 text-sm text-[#e8d9f7]/82"
            >
              <a href="#memories" className="hover:text-[#f3d28f] transition-colors whitespace-nowrap shrink-0">
                Memories
              </a>
              <a href="#gift" className="hover:text-[#f3d28f] transition-colors whitespace-nowrap shrink-0">
                Gift
              </a>
              <a href="#letter" className="hover:text-[#f3d28f] transition-colors whitespace-nowrap shrink-0">
                Letter
              </a>
              <a href="#wish" className="hover:text-[#f3d28f] transition-colors whitespace-nowrap shrink-0">
                Wish
              </a>
            </nav>

            <a
              href="#finale"
              onClick={handleTriggerFinaleCelebration}
              className="btn-champagne px-3 sm:px-4 py-2 rounded-full font-cinzel text-[10px] sm:text-xs font-semibold tracking-wider whitespace-nowrap shrink-0"
            >
              Finale
            </a>
          </header>
        )}

        {/* Active Experience Stages */}
        <main className={`relative z-10 ${stage === 'universe' ? 'pt-16' : ''}`}>
          {stage === 'welcome' && (
            <WelcomeStage onStart={handleStartSurprise} reducedMotion={reducedMotion} />
          )}

          {stage === 'card' && (
            <CardStage
              onOpenCard={handleOpenCard}
              onContinue={handleGoToCake}
              reducedMotion={reducedMotion}
            />
          )}

          {stage === 'cake' && (
            <CakeStage
              onBlowCandles={handleBlowCandles}
              onContinue={handleUnlockMemories}
              reducedMotion={reducedMotion}
            />
          )}

          {stage === 'universe' && (
            <>
              <PhotoMemoriesSection
                memories={memories}
                reducedMotion={reducedMotion}
              />

              <GiftBoxSection
                onOpenGift={() => {
                  musicBox.playSparkleChime();
                  celebrationRef.current?.confettiBurst(0.38, 0.52, 80);
                }}
                reducedMotion={reducedMotion}
              />

              <SecretLetterSection
                onOpenLetter={() => {
                  musicBox.playSparkleChime();
                  celebrationRef.current?.petalsShower(28);
                }}
                reducedMotion={reducedMotion}
              />

              <ReasonsSection reducedMotion={reducedMotion} />

              <MakeAWishSection
                onSendWish={() => {
                  musicBox.playSparkleChime();
                  celebrationRef.current?.risingWishParticles(0.5, 0.52, 140);
                }}
                reducedMotion={reducedMotion}
              />

              <FinaleSection
                memories={memories}
                onTriggerFireworks={handleTriggerFinaleCelebration}
                onReplayJourney={handleReplayJourney}
                onOpenHiddenSurprise={() => {
                  musicBox.playSparkleChime();
                  setHiddenOpen(true);
                }}
              />

              {/* Subtle floating corner star button for hidden surprise discovery */}
              <button
                type="button"
                onClick={() => {
                  musicBox.playSparkleChime();
                  setHiddenOpen(true);
                }}
                aria-label="Discover hidden surprise"
                title="Secret star"
                className="fixed bottom-5 left-5 z-30 w-9 h-9 rounded-full bg-[#1a1033]/75 border border-[#f3d28f]/30 text-[#f3d28f]/75 hover:text-[#fff3c2] hover:border-[#f3d28f] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </>
          )}
        </main>

        <HiddenSurpriseModal open={hiddenOpen} onClose={() => setHiddenOpen(false)} />

        <AudioDock
          reducedMotion={reducedMotion}
          onToggleReducedMotion={() => setReducedMotion((v) => !v)}
          musicPlaying={musicPlaying}
          onToggleMusic={handleToggleMusic}
          musicMuted={musicMuted}
          onToggleMute={handleToggleMute}
        />
      </div>
    </MotionConfig>
  );
}
