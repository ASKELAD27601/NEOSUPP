import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface LoadingScreenProps {
  onComplete: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [revealWord, setRevealWord] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // After ~0.45s fade/zoom + ~0.43s pause -> slide N+ left & reveal NEOSUPP
    const revealTimer = window.setTimeout(() => {
      setRevealWord(true);
    }, 860);

    // Total duration ~1.85s before fading out smoothly into the app
    const finishTimer = window.setTimeout(() => {
      setExiting(true);
    }, 1820);

    const unmountTimer = window.setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      onComplete();
    }, 2120);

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
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          className="fixed inset-0 z-[100] bg-[#F7F7F6] flex items-center justify-center select-none px-6"
          aria-label="Cargando NEOSUPP"
        >
          {/* Lockup container: flexbox automatically glides N+ left while keeping the full logo centered */}
          <div className="flex items-center justify-center">
            {/* Bold Black Sans-Serif Symbol "N+" */}
            <motion.span
              initial={{ opacity: 0, scale: 0.86 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
              className="font-display font-extrabold text-[#111111] text-[44px] sm:text-[54px] md:text-[62px] tracking-[-0.045em] leading-none shrink-0 flex items-center"
            >
              <span>N</span>
              <span className="text-[0.82em] -ml-[0.02em] -translate-y-[0.04em]">+</span>
            </motion.span>

            {/* Invisible Mask Revealing "NEOSUPP" progressively to the right */}
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: revealWord ? 'auto' : 0 }}
              transition={{ duration: 0.62, ease: [0.65, 0, 0.35, 1] }}
              className="overflow-hidden flex items-center"
            >
              <motion.span
                initial={{ opacity: 0, x: -16 }}
                animate={{
                  opacity: revealWord ? 1 : 0,
                  x: revealWord ? 0 : -16,
                }}
                transition={{ duration: 0.56, ease: [0.65, 0, 0.35, 1] }}
                className="pl-4 sm:pl-6 text-[13px] sm:text-[16px] md:text-[18px] font-medium uppercase tracking-[0.34em] text-[#7A7E85] whitespace-nowrap leading-none"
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
