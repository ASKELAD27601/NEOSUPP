import React, { useState } from 'react';
import { CLASS_TICKETS, GENERAL_RULES } from '../data/products';
import { ClassTicket } from '../types';
import { Ticket, CreditCard, DollarSign, CheckCircle2, ChevronDown, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import TextAnimation from './TextAnimation';

interface ClassTicketsSectionProps {
  onAddTicketToCart: (ticket: ClassTicket) => void;
  onInstantBuyTicket: (ticket: ClassTicket) => void;
}

export const ClassTicketsSection: React.FC<ClassTicketsSectionProps> = ({
  onAddTicketToCart,
  onInstantBuyTicket,
}) => {
  const [expandedRule, setExpandedRule] = useState<string | null>('r3');
  const [selectedTicketId, setSelectedTicketId] = useState<string>('ticket-20');

  return (
    <div className="relative w-full bg-white dark:bg-[#0B0B0D] text-[#111111] dark:text-[#F5F5F7] overflow-hidden transition-colors duration-200">
      <div
        aria-hidden="true"
        className="editorial-vertical-word absolute left-4 md:left-[8%] top-28 text-[96px] md:text-[170px] z-0 opacity-75"
      >
        PASSES
      </div>

      <div className="relative z-10 max-w-[1320px] mx-auto px-5 md:px-10 py-14 md:py-20 space-y-16">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#8E939C] dark:text-[#9CA3AF] block">
              Pases oficiales · SDC Studio
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#111111] dark:text-[#F5F5F7] uppercase tracking-tight">
              <TextAnimation divideBy="word">Class Tickets</TextAnimation>
            </h1>
            <p className="text-sm text-[#525866] dark:text-[#9CA3AF] leading-relaxed">
              Pases de acceso a clases maestras de fuerza, calistenia, movilidad y baile urbano en SDC Studio. Emisión instantánea con QR digital.
            </p>
          </div>
          <div className="flex items-center gap-3 bg-[#F8F9FA] dark:bg-[#141418] border border-transparent dark:border-[#26262E] rounded-full px-5 py-3 text-xs text-[#111111] dark:text-[#F5F5F7] shrink-0 w-fit">
            <Ticket className="w-4 h-4 text-[#3B82F6]" />
            <span className="font-medium">QR digital instantáneo al confirmar</span>
          </div>
        </div>

        {/* Ticket Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CLASS_TICKETS.map((ticket) => {
            const isPopular = ticket.isPopular;
            const isSelected = selectedTicketId === ticket.id;

            return (
              <div
                key={ticket.id}
                onClick={() => setSelectedTicketId(ticket.id)}
                className={`rounded-[26px] p-7 flex flex-col justify-between gap-6 transition-all cursor-pointer border ${
                  isPopular
                    ? 'bg-[#111111] dark:bg-[#1A1A22] text-white border-[#111111] dark:border-[#3B82F6]/60 shadow-[0_24px_50px_rgba(17,17,17,0.18)] dark:shadow-[0_24px_50px_rgba(0,0,0,0.5)]'
                    : isSelected
                    ? 'bg-[#F8F9FA] dark:bg-[#141418] text-[#111111] dark:text-[#F5F5F7] border-[#111111] dark:border-[#F5F5F7]'
                    : 'bg-[#F8F9FA] dark:bg-[#141418] text-[#111111] dark:text-[#F5F5F7] border-transparent dark:border-[#23232A] hover:border-[#D4D7DD] dark:hover:border-[#3F3F46]'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-[10px] uppercase tracking-[0.18em] font-semibold">
                    <span className={isPopular ? 'text-[#3B82F6] dark:text-[#60A5FA]' : 'text-[#8E939C] dark:text-[#9CA3AF]'}>
                      {isPopular ? 'Más popular' : 'Season Pass'}
                    </span>
                    <span className={isPopular ? 'text-white/40' : 'text-[#B5B9C0] dark:text-[#52525B]'}>
                      {ticket.classesCount} clases
                    </span>
                  </div>

                  <div className="font-display text-3xl font-bold uppercase tracking-tight">
                    {ticket.title}
                  </div>

                  <ul className="space-y-2.5 text-xs pt-2">
                    {ticket.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isPopular ? 'text-[#3B82F6] dark:text-[#60A5FA]' : 'text-[#111111] dark:text-[#F5F5F7]'
                          }`}
                        />
                        <span className={isPopular ? 'text-white/80' : 'text-[#525866] dark:text-[#A1A1AA]'}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={`pt-5 border-t space-y-3 ${isPopular ? 'border-white/10' : 'border-[#E5E7EB] dark:border-[#26262E]'}`}>
                  <div className="font-display text-3xl font-bold tabular-nums">
                    {ticket.price.toLocaleString('es-ES')} {ticket.currency}
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onInstantBuyTicket(ticket);
                    }}
                    className="editorial-blue-pill w-full py-3 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Comprar pase</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddTicketToCart(ticket);
                    }}
                    className={`w-full py-2 text-xs font-medium transition-colors cursor-pointer ${
                      isPopular
                        ? 'text-white/65 hover:text-white'
                        : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7]'
                    }`}
                  >
                    + Añadir al carrito
                  </button>
                </div>
              </div>
            );
          })}
        </section>

        {/* Payment methods */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-[#EFEFEF] dark:border-[#232329] pt-12">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-[#F8F9FA] dark:bg-[#141418] flex items-center justify-center shrink-0">
              <DollarSign className="w-5 h-5 text-[#111111] dark:text-[#F5F5F7]" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider">Efectivo en estudio</div>
              <div className="text-xs text-[#8E939C] dark:text-[#9CA3AF]">Pago presencial al ingresar</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-[#F8F9FA] dark:bg-[#141418] flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5 text-[#111111] dark:text-[#F5F5F7]" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider">Tarjetas / QR</div>
              <div className="text-xs text-[#8E939C] dark:text-[#9CA3AF]">Visa, Mastercard, QR directo</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-[#F8F9FA] dark:bg-[#141418] flex items-center justify-center shrink-0">
              <Ticket className="w-5 h-5 text-[#3B82F6]" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider">Acceso digital</div>
              <div className="text-xs text-[#8E939C] dark:text-[#9CA3AF]">Confirmación inmediata</div>
            </div>
          </div>
        </section>

        {/* General rules */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#111111] dark:text-[#F5F5F7]">
            Reglamento general
          </h2>

          <div className="divide-y divide-[#EFEFEF] dark:divide-[#23232A] border-t border-b border-[#EFEFEF] dark:border-[#23232A]">
            {GENERAL_RULES.map((rule, index) => {
              const isOpen = expandedRule === rule.id;
              return (
                <div key={rule.id}>
                  <button
                    onClick={() => setExpandedRule(isOpen ? null : rule.id)}
                    className="w-full py-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-xs font-semibold text-[#B5B9C0] dark:text-[#52525B] tabular-nums">
                        0{index + 1}
                      </span>
                      <span className="text-sm font-bold uppercase tracking-wide text-[#111111] dark:text-[#F5F5F7]">
                        {rule.title}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[#8E939C] transition-transform shrink-0 ${
                        isOpen ? 'rotate-180 text-[#111111] dark:text-[#F5F5F7]' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <div className="pb-5 pl-8 text-xs sm:text-sm text-[#525866] dark:text-[#9CA3AF] leading-relaxed space-y-2">
                          <p>{rule.content}</p>
                          {rule.highlight && (
                            <p className="text-xs text-[#991B1B] dark:text-[#FCA5A5] font-medium">
                              Importante: cancelaciones con menos de 3 horas de antelación se contabilizan como sesión consumida.
                            </p>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
