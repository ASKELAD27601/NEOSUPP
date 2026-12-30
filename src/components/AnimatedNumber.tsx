import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface AnimatedNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  format?: (val: number) => string;
}

const DigitColumn: React.FC<{ digit: string; direction: number }> = ({ digit, direction }) => {
  const isNumeric = /\d/.test(digit);

  if (!isNumeric) {
    return <span className="inline-block">{digit}</span>;
  }

  return (
    <span className="relative inline-flex overflow-hidden h-[1.08em] leading-[1.08em] align-bottom">
      <AnimatePresence mode="popLayout" initial={false} custom={direction}>
        <motion.span
          key={digit}
          custom={direction}
          initial={{ y: direction >= 0 ? '85%' : '-85%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: direction >= 0 ? '-85%' : '85%', opacity: 0 }}
          transition={{
            type: 'spring',
            stiffness: 420,
            damping: 32,
            mass: 0.7,
          }}
          className="inline-block will-change-transform"
        >
          {digit}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  prefix = '',
  suffix = '',
  className = '',
  format,
}) => {
  const prevValueRef = useRef<number>(value);
  const direction = value >= prevValueRef.current ? 1 : -1;

  useEffect(() => {
    prevValueRef.current = value;
  }, [value]);

  const formatted = format ? format(value) : String(Math.round(value));
  const chars = formatted.split('');

  return (
    <span className={`inline-flex items-baseline tabular-nums ${className}`} aria-live="polite">
      {prefix && <span>{prefix}</span>}
      <span className="inline-flex items-center">
        {chars.map((char, index) => (
          <DigitColumn
            key={`${chars.length - index}`}
            digit={char}
            direction={direction}
          />
        ))}
      </span>
      {suffix && <span>{suffix}</span>}
    </span>
  );
};
