import React from 'react';

interface FooterProps {
  onSelectCategory: (cat: string) => void;
  onOpenTickets: () => void;
  onOpenAthletes: () => void;
  onOpenAbout: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectCategory,
  onOpenTickets,
  onOpenAthletes,
  onOpenAbout,
}) => {
  return (
    <footer className="bg-white border-t border-[#EFEFEF] text-[#111111]">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-14 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-3">
            <div className="font-display text-2xl font-extrabold tracking-tighter text-[#111111]">
              N+ <span className="tracking-[0.16em] text-sm font-bold ml-1">NEOSUPP</span>
            </div>
            <p className="text-xs text-[#8E939C] leading-relaxed max-w-sm">
              Suplementos deportivos de grado clínico y pases de entrenamiento. Pureza verificada en laboratorio y transparencia total en cada fórmula.
            </p>
          </div>

          {/* Quick Links: Suplementos */}
          <div className="space-y-3 text-xs">
            <div className="text-[#111111] font-bold uppercase tracking-[0.16em]">
              Suplementos
            </div>
            <ul className="space-y-2 text-[#6B7280]">
              <li>
                <button
                  onClick={() => onSelectCategory('creatine')}
                  className="hover:text-[#111111] transition-colors cursor-pointer"
                >
                  Creatinas
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('isolate')}
                  className="hover:text-[#111111] transition-colors cursor-pointer"
                >
                  Proteínas Isoladas
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('protein')}
                  className="hover:text-[#111111] transition-colors cursor-pointer"
                >
                  Whey Protein
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('pre-workout')}
                  className="hover:text-[#111111] transition-colors cursor-pointer"
                >
                  Pre-entrenos
                </button>
              </li>
            </ul>
          </div>

          {/* Explore */}
          <div className="space-y-3 text-xs">
            <div className="text-[#111111] font-bold uppercase tracking-[0.16em]">
              Comunidad
            </div>
            <ul className="space-y-2 text-[#6B7280]">
              <li>
                <button onClick={onOpenAthletes} className="hover:text-[#111111] transition-colors cursor-pointer">
                  Promociones del Mes
                </button>
              </li>
              <li>
                <button onClick={onOpenTickets} className="hover:text-[#111111] transition-colors cursor-pointer">
                  Pases SDC
                </button>
              </li>
              <li>
                <button onClick={onOpenAbout} className="hover:text-[#111111] transition-colors cursor-pointer">
                  Manifiesto de Calidad
                </button>
              </li>
              <li>
                <button onClick={onOpenAbout} className="hover:text-[#111111] transition-colors cursor-pointer">
                  Certificación HPLC
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter Box */}
          <div className="space-y-3 text-xs">
            <div className="text-[#111111] font-bold uppercase tracking-[0.16em]">
              Newsletter
            </div>
            <p className="text-[#8E939C] text-[11px] leading-relaxed">
              Avisos de lanzamientos y códigos exclusivos.
            </p>
            <div className="space-y-2.5">
              <input
                type="email"
                placeholder="Tu correo electrónico"
                className="w-full bg-[#F8F9FA] border border-[#E5E7EB] rounded-full px-4 py-2.5 text-xs text-[#111111] placeholder-[#9CA3AF] focus:border-[#111111] focus:bg-white focus:outline-none transition-colors"
              />
              <button className="w-full py-2.5 rounded-full bg-[#111111] text-white font-semibold text-xs hover:bg-[#3B82F6] transition-colors cursor-pointer">
                Suscribirse
              </button>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="border-t border-[#F0F1F3] pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-[11px] text-[#9CA3AF]">
          <div>© 2026 NEOSUPP by Neo Nutrition. Todos los derechos reservados.</div>
          <div className="flex items-center gap-4">
            <span className="hover:text-[#111111] cursor-pointer">Términos</span>
            <span>·</span>
            <span className="hover:text-[#111111] cursor-pointer">Privacidad</span>
            <span>·</span>
            <span className="hover:text-[#111111] cursor-pointer">Lab Specs</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
