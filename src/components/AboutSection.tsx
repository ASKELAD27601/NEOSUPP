import React from 'react';
import { ShieldCheck, Award, Microscope, ArrowRight } from 'lucide-react';
import TextAnimation from './TextAnimation';

interface AboutSectionProps {
  onGoToShop: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onGoToShop }) => {
  return (
    <div className="relative w-full bg-white dark:bg-[#0B0B0D] text-[#111111] dark:text-[#F5F5F7] overflow-hidden transition-colors duration-200">
      <div
        aria-hidden="true"
        className="editorial-vertical-word absolute left-4 md:left-[10%] top-32 text-[96px] md:text-[170px] z-0 opacity-75"
      >
        ABOUT
      </div>

      <div className="relative z-10 max-w-[1200px] mx-auto px-5 md:px-10 py-14 md:py-20 space-y-16">
        {/* Manifesto Header */}
        <div className="space-y-5 max-w-3xl">
          <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#8E939C] dark:text-[#9CA3AF] block">
            NEOSUPP · Manifiesto
          </span>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-[#111111] dark:text-[#F5F5F7] uppercase tracking-tight leading-[1.02]">
            <TextAnimation divideBy="word">Rendimiento sin compromisos</TextAnimation>
          </h1>
          <p className="text-sm sm:text-base text-[#525866] dark:text-[#9CA3AF] leading-relaxed max-w-2xl">
            Somos nutricionistas deportivos enfocados en tu máximo rendimiento. NEOSUPP nació con una premisa clara: formular suplementación pura, verificada por HPLC, con dosificaciones transparentes y sin rellenos.
          </p>
        </div>

        {/* 3 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#F8F9FA] dark:bg-[#141418] rounded-[24px] p-8 space-y-4">
            <Microscope className="w-7 h-7 text-[#111111] dark:text-[#F5F5F7]" strokeWidth={1.6} />
            <h2 className="font-display text-lg font-bold text-[#111111] dark:text-[#F5F5F7] uppercase">
              100% Micronizado HPLC
            </h2>
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
              Reducción microscópica a malla 200 para absorción celular directa, biodisponibilidad máxima y solubilidad limpia.
            </p>
          </div>

          <div className="bg-[#F8F9FA] dark:bg-[#141418] rounded-[24px] p-8 space-y-4">
            <Award className="w-7 h-7 text-[#111111] dark:text-[#F5F5F7]" strokeWidth={1.6} />
            <h2 className="font-display text-lg font-bold text-[#111111] dark:text-[#F5F5F7] uppercase">
              Transparencia total
            </h2>
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
              Cada miligramo explicitado en etiqueta. Cero mezclas propietarias ocultas y cero sustancias prohibidas por WADA.
            </p>
          </div>

          <div className="bg-[#F8F9FA] dark:bg-[#141418] rounded-[24px] p-8 space-y-4">
            <ShieldCheck className="w-7 h-7 text-[#111111] dark:text-[#F5F5F7]" strokeWidth={1.6} />
            <h2 className="font-display text-lg font-bold text-[#111111] dark:text-[#F5F5F7] uppercase">
              Estándar cGMP &amp; Lab
            </h2>
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
              Elaborado bajo directrices cGMP con auditorías microbiológicas lote a lote antes de cada envase.
            </p>
          </div>
        </div>

        {/* Lab Specs Split */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center border-t border-[#EFEFEF] dark:border-[#232329] pt-14">
          <div className="space-y-5">
            <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#8E939C] dark:text-[#9CA3AF] block">
              Estándar químico certificado
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#111111] dark:text-[#F5F5F7] uppercase leading-tight">
              De la ciencia molecular a tu máximo récord
            </h2>
            <p className="text-sm text-[#525866] dark:text-[#9CA3AF] leading-relaxed">
              Nuestros bioquímicos seleccionan materias primas con pureza superior al 99.8% para acompañar cada ciclo de entrenamiento con consistencia real.
            </p>
            <button
              onClick={onGoToShop}
              className="editorial-blue-pill inline-flex items-center gap-2 px-8 py-3.5 text-xs font-semibold cursor-pointer"
            >
              <span>Ver catálogo oficial</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="divide-y divide-[#EFEFEF] dark:divide-[#23232A] border-t border-b border-[#EFEFEF] dark:border-[#23232A] text-xs">
            <div className="flex justify-between py-4 text-[#8E939C] dark:text-[#71717A] font-semibold uppercase tracking-wider">
              <span>Parámetro analítico</span>
              <span>Estándar Neo Labs</span>
            </div>
            <div className="flex justify-between py-4 text-[#111111] dark:text-[#F5F5F7]">
              <span>Pureza Creatina Monohidrato</span>
              <span className="font-bold">99.98% HPLC Tested</span>
            </div>
            <div className="flex justify-between py-4 text-[#111111] dark:text-[#F5F5F7]">
              <span>Metales Pesados (Pb, Cd, As)</span>
              <span className="font-bold">&lt; 0.01 PPM</span>
            </div>
            <div className="flex justify-between py-4 text-[#111111] dark:text-[#F5F5F7]">
              <span>Disolución en Agua Fría</span>
              <span className="font-bold">&lt; 4.2 Segundos</span>
            </div>
            <div className="flex justify-between py-4 text-[#111111] dark:text-[#F5F5F7]">
              <span>Certificación Libre de Dopaje</span>
              <span className="font-bold">WADA / Informed-Sport</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
