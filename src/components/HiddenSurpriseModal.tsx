import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../config/birthdayConfig';

interface HiddenSurpriseModalProps {
  open: boolean;
  onClose: () => void;
}

export function HiddenSurpriseModal({ open, onClose }: HiddenSurpriseModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#070312]/88 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={BIRTHDAY_CONFIG.hiddenSurprise.title}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="surface-velvet relative max-w-xl w-full max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl border border-[#f3d28f]/55"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close hidden surprise"
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-[#130a26]/85 border border-[#f3d28f]/45 text-white flex items-center justify-center hover:bg-[#f3d28f] hover:text-[#180d29] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="aspect-[16/10] w-full overflow-hidden">
              <img
                src={BIRTHDAY_CONFIG.hiddenSurprise.imageSrc}
                alt={BIRTHDAY_CONFIG.hiddenSurprise.caption}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="p-7 sm:p-9 text-center">
              <div className="inline-flex items-center gap-1.5 text-xs font-cinzel tracking-[0.2em] text-[#f3d28f] mb-2">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Secret Memory Unlocked</span>
              </div>
              <h3 className="font-script text-4xl sm:text-5xl text-gold-gradient mb-2">
                {BIRTHDAY_CONFIG.hiddenSurprise.title}
              </h3>
              <p className="font-body text-xs text-[#fbcfe8] mb-4">
                {BIRTHDAY_CONFIG.hiddenSurprise.caption}
              </p>
              <p className="font-body text-sm sm:text-base text-[#ede1fa]/90 leading-[1.75] mb-6">
                {BIRTHDAY_CONFIG.hiddenSurprise.message}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="btn-champagne px-7 py-2.5 rounded-full font-cinzel text-xs font-semibold tracking-wider cursor-pointer"
              >
                Keep This Memory Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
