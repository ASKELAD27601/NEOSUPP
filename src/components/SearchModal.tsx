import React, { useState, useEffect } from 'react';
import { Product, ClassTicket } from '../types';
import { Search, Ticket, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  tickets: ClassTicket[];
  onSelectProduct: (id: string) => void;
  onSelectTicket: () => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  products,
  tickets,
  onSelectProduct,
  onSelectTicket,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.subtitle.toLowerCase().includes(query.toLowerCase()) ||
      p.category.toLowerCase().includes(query.toLowerCase()) ||
      p.flavors?.some((f) => f.toLowerCase().includes(query.toLowerCase())) ||
      p.benefits.some((b) => b.title.toLowerCase().includes(query.toLowerCase()))
  );

  const filteredTickets = tickets.filter(
    (t) =>
      t.title.toLowerCase().includes(query.toLowerCase()) ||
      t.features.some((f) => f.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center pt-16 sm:pt-24 p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/35 backdrop-blur-[3px]"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="bg-white text-[#111111] w-full max-w-2xl rounded-[28px] shadow-[0_30px_70px_rgba(0,0,0,0.18)] overflow-hidden relative z-10"
          >
            {/* Search Input Bar */}
            <div className="px-6 py-5 border-b border-[#EFEFEF] flex items-center gap-3">
              <Search className="w-5 h-5 text-[#9CA3AF] shrink-0" strokeWidth={1.8} />
              <input
                type="text"
                autoFocus
                placeholder="Buscar suplementos, marcas o pases..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 bg-transparent text-[#111111] text-sm font-medium placeholder-[#9CA3AF] focus:outline-none min-w-0"
              />
              <button
                onClick={onClose}
                aria-label="Cerrar búsqueda"
                className="p-1.5 rounded-full text-[#9CA3AF] hover:text-[#111111] hover:bg-[#F3F4F6] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Results Container */}
            <div className="max-h-[420px] overflow-y-auto p-5 space-y-5">
              <div>
                <span className="text-[11px] text-[#8E939C] uppercase tracking-[0.16em] block mb-3 px-2 font-medium">
                  Productos ({filteredProducts.length})
                </span>
                {filteredProducts.length === 0 && filteredTickets.length === 0 ? (
                  <p className="text-sm text-[#8E939C] py-8 text-center">
                    No se encontraron resultados para "{query}"
                  </p>
                ) : (
                  <div className="space-y-1">
                    {filteredProducts.map((prod) => (
                      <button
                        key={prod.id}
                        onClick={() => {
                          onSelectProduct(prod.id);
                          onClose();
                        }}
                        className="w-full text-left p-3 rounded-2xl hover:bg-[#F8F9FA] transition-colors flex items-center justify-between gap-4 group cursor-pointer"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-12 h-12 rounded-xl bg-[#F8F9FA] group-hover:bg-white p-1.5 flex items-center justify-center shrink-0">
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className={`w-full h-full object-contain ${prod.soldOut ? 'grayscale opacity-55' : ''}`}
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-[#111111] group-hover:text-[#3B82F6] transition-colors truncate uppercase">
                                {prod.name}
                              </span>
                              {prod.soldOut && (
                                <span className="text-[9px] font-bold tracking-wider uppercase bg-[#111111] text-white px-2 py-0.5 rounded-full shrink-0">
                                  Sold Out
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#8E939C] truncate">
                              {prod.subtitle}
                            </p>
                          </div>
                        </div>

                        <span className="text-sm font-bold text-[#111111] tabular-nums shrink-0">
                          {prod.currency === 'Bs.'
                            ? `${prod.price} Bs.`
                            : `${prod.currency}${prod.price.toFixed(2)}`}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Tickets Results */}
              {filteredTickets.length > 0 && (
                <div className="border-t border-[#EFEFEF] pt-4">
                  <span className="text-[11px] text-[#8E939C] uppercase tracking-[0.16em] block mb-3 px-2 font-medium">
                    Pases SDC ({filteredTickets.length})
                  </span>
                  <div className="space-y-1">
                    {filteredTickets.map((tkt) => (
                      <button
                        key={tkt.id}
                        onClick={() => {
                          onSelectTicket();
                          onClose();
                        }}
                        className="w-full text-left p-3 rounded-2xl hover:bg-[#F8F9FA] transition-colors flex items-center justify-between group cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <Ticket className="w-5 h-5 text-[#3B82F6]" strokeWidth={1.6} />
                          <div>
                            <span className="text-sm font-bold text-[#111111] group-hover:text-[#3B82F6] transition-colors">
                              {tkt.title} ({tkt.classesCount} clases)
                            </span>
                            <p className="text-xs text-[#8E939C]">
                              Acceso instantáneo con QR digital
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#111111] tabular-nums">
                            {tkt.price} {tkt.currency}
                          </span>
                          <ArrowRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#111111]" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
