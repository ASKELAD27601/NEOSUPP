import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface LoadingScreenProps {
  onComplete: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [revealWord, setRevealWord] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [centerOffset, setCenterOffset] = useState(64);
  const wordRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (wordRef.current) {
      setCenterOffset(Math.round(wordRef.current.offsetWidth / 2));
    }
  }, []);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // After ~0.45s fade/zoom + ~0.4s pause -> slide N+ left & reveal NEOSUPP
    const revealTimer = window.setTimeout(() => {
      setRevealWord(true);
    }, 840);

    // Total duration ~1.8s before fading out smoothly into the app
    const finishTimer = window.setTimeout(() => {
      setExiting(true);
    }, 1800);

    const unmountTimer = window.setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      onComplete();
    }, 2080);

    return () => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(finishTimer);
      window.clearTimeout(unmountTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div
          key="neosupp-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
          className="fixed inset-0 z-[100] bg-[#F7F7F6] dark:bg-[#0B0B0D] flex items-center justify-center select-none px-6"
          aria-label="Cargando NEOSUPP"
        >
          {/* Lockup container: smoothly slides N+ left and clips NEOSUPP without width layout reflow */}
          <div className="flex items-center justify-center">
            {/* Bold Black Sans-Serif Symbol "N+" */}
            <motion.span
              initial={{ opacity: 0, scale: 0.88, x: centerOffset }}
              animate={{
                opacity: 1,
                scale: 1,
                x: revealWord ? 0 : centerOffset,
              }}
              transition={{
                opacity: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
                scale: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
                x: { duration: 0.54, ease: [0.65, 0, 0.35, 1] },
              }}
              className="font-display font-extrabold text-[#111111] dark:text-[#F5F5F7] text-[44px] sm:text-[54px] md:text-[62px] tracking-[-0.045em] leading-none shrink-0 flex items-center will-change-transform"
            >
              <span>N</span>
              <span className="text-[0.82em] -ml-[0.02em] -translate-y-[0.04em]">+</span>
            </motion.span>

            {/* Invisible Mask Revealing "NEOSUPP" progressively to the right */}
            <motion.div
              ref={wordRef}
              initial={{ clipPath: 'inset(0 100% 0 0)', opacity: 0 }}
              animate={{
                clipPath: revealWord ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)',
                opacity: revealWord ? 1 : 0,
              }}
              transition={{ duration: 0.54, ease: [0.65, 0, 0.35, 1] }}
              className="flex items-center will-change-transform"
            >
              <motion.span
                initial={{ x: -14 }}
                animate={{ x: revealWord ? 0 : -14 }}
                transition={{ duration: 0.54, ease: [0.65, 0, 0.35, 1] }}
                className="pl-4 sm:pl-6 text-[13px] sm:text-[16px] md:text-[18px] font-medium uppercase tracking-[0.34em] text-[#7A7E85] dark:text-[#9CA3AF] whitespace-nowrap leading-none will-change-transform"
              >
                NEOSUPP
              </motion.span>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
