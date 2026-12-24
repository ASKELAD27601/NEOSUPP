import React from 'react';
import { ATHLETES } from '../data/products';
import { Product } from '../types';
import { motion } from 'motion/react';
import TextAnimation from './TextAnimation';

interface AthletesSectionProps {
  products: Product[];
  onSelectProductByName: (name: string) => void;
}

export const AthletesSection: React.FC<AthletesSectionProps> = ({
  onSelectProductByName,
}) => {
  return (
    <div className="relative w-full bg-white text-[#111111] overflow-hidden">
      <div
        aria-hidden="true"
        className="editorial-vertical-word absolute left-4 md:left-[8%] top-28 text-[96px] md:text-[170px] z-0 opacity-75"
      >
        TEAM
      </div>

      <div className="relative z-10 max-w-[1320px] mx-auto px-5 md:px-10 py-14 md:py-20 space-y-14">
        <div className="space-y-3 max-w-2xl">
          <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#8E939C] block">
            Neo Elite Team · 2026
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#111111] uppercase tracking-tight">
            <TextAnimation divideBy="word">Neo Athletes Roster</TextAnimation>
          </h1>
          <p className="text-sm text-[#525866] leading-relaxed">
            Atletas de élite, campeones de calistenia, fisicoculturismo y danza urbana que confían su preparación en NEOSUPP.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {ATHLETES.map((athlete, idx) => (
            <motion.div
              key={athlete.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="group flex flex-col justify-between bg-white"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[24px] bg-[#F3F4F6]">
                <img
                  src={athlete.image}
                  alt={athlete.name}
                  className="w-full h-full object-cover grayscale contrast-110 group-hover:grayscale-0 transition-all duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-white/75 block">
                    {athlete.category} · {athlete.weightClass}
                  </span>
                  <h3 className="font-display text-2xl font-bold uppercase mt-0.5">
                    {athlete.name}
                  </h3>
                </div>
              </div>

              <div className="pt-5 space-y-4">
                <p className="text-xs text-[#525866] italic leading-relaxed">
                  "{athlete.quote}"
                </p>

                <div className="flex flex-wrap gap-2 pt-3 border-t border-[#EFEFEF]">
                  {athlete.stack.map((item, i) => (
                    <button
                      key={i}
                      onClick={() => onSelectProductByName(item)}
                      className="text-[11px] font-semibold px-3 py-1.5 rounded-full bg-[#F8F9FA] text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
