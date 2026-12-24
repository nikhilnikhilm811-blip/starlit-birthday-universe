import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  X,
  Play,
  Pause,
  Image as ImageIcon,
  Box,
  LayoutGrid,
  SlidersHorizontal,
} from 'lucide-react';
import type { MemoryPhoto } from '../config/birthdayConfig';
import { getNextIndex, getPrevIndex } from '../utils/birthdayLogic';

type MemoryView = 'polaroids' | 'cube' | 'slideshow' | 'gallery';

interface PhotoMemoriesSectionProps {
  memories: MemoryPhoto[];
  reducedMotion: boolean;
}

export function PhotoMemoriesSection({
  memories,
  reducedMotion,
}: PhotoMemoriesSectionProps) {
  const [view, setView] = useState<MemoryView>('polaroids');
  const [slideIndex, setSlideIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<MemoryPhoto | null>(null);
  const [cubeRotation, setCubeRotation] = useState({ x: -12, y: 24 });

  useEffect(() => {
    if (view !== 'slideshow' || !autoPlay || reducedMotion || memories.length <= 1) return;
    const id = window.setInterval(() => {
      setSlideIndex((prev) => getNextIndex(prev, memories.length));
    }, 4500);
    return () => window.clearInterval(id);
  }, [view, autoPlay, reducedMotion, memories.length]);

  const cubeFaces = Array.from({ length: 6 }, (_, i) => memories[i % memories.length]);
  const currentSlide = memories[slideIndex] ?? memories[0];

  const tabs: Array<{ id: MemoryView; label: string; icon: typeof ImageIcon }> = [
    { id: 'polaroids', label: 'Polaroids', icon: ImageIcon },
    { id: 'cube', label: '3D Cube', icon: Box },
    { id: 'slideshow', label: 'Slideshow', icon: SlidersHorizontal },
    { id: 'gallery', label: 'Gallery', icon: LayoutGrid },
  ];

  return (
    <section id="memories" className="relative z-10 py-16 sm:py-24 px-4 sm:px-8 max-w-6xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <p className="font-cinzel text-xs tracking-[0.26em] text-[#f3d28f]/90 mb-3">
          Chapter One · Photo Memories
        </p>
        <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#fff5f9] mb-4">
          Every Frame Holds a Thousand Laughs
        </h2>
        <p className="font-body text-sm sm:text-base text-[#e3d3f3]/80 leading-relaxed">
          Explore our favorite chapters as floating Polaroids, a rotating 3D cube, a cinematic slideshow, or a full gallery.
        </p>
      </div>

      {/* Interactive View Switcher */}
      <div className="flex flex-wrap items-center justify-center gap-3 mb-8 sm:mb-12">
        <div
          role="tablist"
          aria-label="Photo memory view modes"
          className="w-full max-w-sm grid grid-cols-2 sm:w-auto sm:max-w-none sm:inline-flex items-center gap-1 p-1.5 rounded-2xl sm:rounded-full bg-[#1a1031]/90 border border-[#f3d28f]/25"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setView(tab.id)}
                className={`inline-flex items-center justify-center gap-2 px-2 sm:px-4 py-2.5 rounded-xl sm:rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#f3d28f] text-[#1a0f2a]'
                    : 'text-[#e8d8f8]/80 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mode Views */}
      <AnimatePresence mode="wait">
        {view === 'polaroids' && (
          <motion.div
            key="polaroids"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10 pt-4"
          >
            {memories.map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setSelectedPhoto(photo)}
                style={{ '--base-rot': `${photo.tiltDeg}deg` } as React.CSSProperties}
                className={`group text-left bg-[#fff9f3] text-[#281635] p-3.5 pb-6 rounded-md shadow-[0_24px_48px_rgba(7,2,18,0.52)] border border-[#f3d28f]/35 hover:scale-[1.04] hover:z-10 transition-transform duration-300 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#f3d28f] ${
                  reducedMotion ? '' : 'animate-float-gentle'
                }`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-sm bg-[#e9daf4] mb-4">
                  <img
                    src={photo.src}
                    alt={photo.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <p className="font-script text-3xl text-[#7a2c66] leading-none mb-1.5">
                  {photo.caption}
                </p>
                <p className="font-body text-xs text-[#694c79] flex items-center gap-1.5">
                  <span>{photo.title}</span>
                  <span aria-hidden="true">·</span>
                  <span>{photo.location}</span>
                </p>
                <span className="sr-only">Open memory {idx + 1}</span>
              </button>
            ))}
          </motion.div>
        )}

        {view === 'cube' && (
          <motion.div
            key="cube"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center justify-center py-10"
          >
            <div className="cube-viewport perspective-1600 w-[min(260px,calc(100vw-48px))] h-[min(260px,calc(100vw-48px))] sm:w-[300px] sm:h-[300px] mb-12">
              <div
                className={`relative w-full h-full preserve-3d transition-transform duration-700 ease-out ${
                  reducedMotion ? '' : 'animate-cube-spin'
                }`}
                style={
                  reducedMotion
                    ? {
                        transform: `rotateX(${cubeRotation.x}deg) rotateY(${cubeRotation.y}deg)`,
                      }
                    : undefined
                }
              >
                {[
                  { transform: 'translateZ(var(--cube-depth))' },
                  { transform: 'rotateY(180deg) translateZ(var(--cube-depth))' },
                  { transform: 'rotateY(90deg) translateZ(var(--cube-depth))' },
                  { transform: 'rotateY(-90deg) translateZ(var(--cube-depth))' },
                  { transform: 'rotateX(90deg) translateZ(var(--cube-depth))' },
                  { transform: 'rotateX(-90deg) translateZ(var(--cube-depth))' },
                ].map((faceStyle, idx) => {
                  const photo = cubeFaces[idx];
                  return (
                    <button
                      key={`${photo.id}-${idx}`}
                      type="button"
                      onClick={() => setSelectedPhoto(photo)}
                      style={faceStyle}
                      className="absolute inset-0 w-full h-full rounded-xl overflow-hidden border-2 border-[#f3d28f]/70 shadow-[0_0_30px_rgba(243,210,143,0.28)] cursor-pointer bg-[#1c1033]"
                      aria-label={`Inspect ${photo.title}`}
                    >
                      <img
                        src={photo.src}
                        alt={photo.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-3 py-2.5 text-left block">
                        <span className="font-script text-xl text-[#fde7b6] block leading-tight">
                          {photo.caption}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {reducedMotion && (
              <div className="flex items-center gap-3 mb-4">
                <button
                  type="button"
                  onClick={() => setCubeRotation((r) => ({ ...r, y: r.y - 90 }))}
                  className="btn-outline-gold px-4 py-2 rounded-full text-xs cursor-pointer"
                >
                  Rotate Left
                </button>
                <button
                  type="button"
                  onClick={() => setCubeRotation((r) => ({ ...r, y: r.y + 90 }))}
                  className="btn-outline-gold px-4 py-2 rounded-full text-xs cursor-pointer"
                >
                  Rotate Right
                </button>
              </div>
            )}

            <p className="font-body text-xs text-[#dccbf0]/75 text-center">
              Six treasured memories orbiting together · Click any face to expand its story
            </p>
          </motion.div>
        )}

        {view === 'slideshow' && currentSlide && (
          <motion.div
            key="slideshow"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4 }}
            className="surface-velvet rounded-3xl p-4 sm:p-6 max-w-4xl mx-auto"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#120b26]">
              <img
                src={currentSlide.src}
                alt={currentSlide.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-all duration-700"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0d061c]/92 via-[#0d061c]/55 to-transparent p-3 sm:p-6 md:p-8">
                <p className="font-cinzel text-[11px] tracking-[0.22em] text-[#f3d28f] mb-1">
                  {currentSlide.dateLabel} · {currentSlide.location}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white mb-1.5">
                  {currentSlide.title}
                </h3>
                <p className="font-script text-2xl sm:text-3xl text-[#fbcfe8] mb-2">
                  {currentSlide.caption}
                </p>
                <p className="hidden sm:block font-body text-sm text-[#e8daf5]/88 max-w-2xl leading-relaxed">
                  {currentSlide.story}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 px-2">
              <span className="font-body text-xs text-[#dbc8f2]/75 tabular-nums">
                Slide {slideIndex + 1} of {memories.length}
              </span>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSlideIndex((i) => getPrevIndex(i, memories.length))}
                  aria-label="Previous memory slide"
                  className="btn-outline-gold p-2.5 rounded-full cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setAutoPlay((p) => !p)}
                  aria-label={autoPlay ? 'Pause slideshow' : 'Play slideshow'}
                  className="btn-outline-gold inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs cursor-pointer"
                >
                  {autoPlay ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Play</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIndex((i) => getNextIndex(i, memories.length))}
                  aria-label="Next memory slide"
                  className="btn-outline-gold p-2.5 rounded-full cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {view === 'gallery' && (
          <motion.div
            key="gallery"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {memories.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setSelectedPhoto(photo)}
                className="group surface-rose rounded-2xl overflow-hidden text-left cursor-pointer hover:border-[#f3d28f]/60 transition-colors"
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={photo.src}
                    alt={photo.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#f3d28f]/85 mb-1">
                    {photo.dateLabel} · {photo.location}
                  </p>
                  <h3 className="font-display text-lg font-semibold text-[#fff5f9] mb-1">
                    {photo.title}
                  </h3>
                  <p className="font-script text-2xl text-[#fbcfe8]">{photo.caption}</p>
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Memory Detail Lightbox */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#090414]/88 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={selectedPhoto.title}
            onClick={() => setSelectedPhoto(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.3 }}
              className="surface-velvet max-w-2xl w-full max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedPhoto(null)}
                aria-label="Close memory detail"
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-[#130a26]/85 border border-[#f3d28f]/40 text-[#fff5f9] flex items-center justify-center hover:bg-[#f3d28f] hover:text-[#180d29] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="aspect-[16/10] w-full overflow-hidden">
                <img
                  src={selectedPhoto.src}
                  alt={selectedPhoto.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 sm:p-8">
                <p className="text-xs text-[#f3d28f] mb-1">
                  {selectedPhoto.dateLabel} · {selectedPhoto.location}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#fff5f9] mb-1">
                  {selectedPhoto.title}
                </h3>
                <p className="font-script text-3xl text-[#fbcfe8] mb-3">
                  {selectedPhoto.caption}
                </p>
                <p className="font-body text-sm sm:text-base text-[#e6d6f6]/88 leading-relaxed">
                  {selectedPhoto.story}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
