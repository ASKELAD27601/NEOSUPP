import React, { useState } from 'react';
import { usePWAInstall } from './usePWAInstall';
import { Download, X } from 'lucide-react';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        onClick={install}
        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F3F4F6] dark:bg-[#1E1E24] hover:bg-[#111111] dark:hover:bg-[#F5F5F7] text-[#111111] dark:text-[#F5F5F7] hover:text-white dark:hover:text-[#0B0B0D] px-4 py-1.5 text-[11px] font-semibold tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Instalar app</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F3F4F6] dark:bg-[#1E1E24] hover:bg-[#111111] dark:hover:bg-[#F5F5F7] text-[#111111] dark:text-[#F5F5F7] hover:text-white dark:hover:text-[#0B0B0D] px-4 py-1.5 text-[11px] font-semibold tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Instalar app</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-[28px] bg-white dark:bg-[#141418] dark:border dark:border-[#26262E] p-7 shadow-2xl relative text-[#111111] dark:text-[#F5F5F7] text-sm space-y-4">
              <button
                onClick={() => setShowIOSGuide(false)}
                className="absolute top-4 right-4 p-1.5 text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <h3 className="font-display text-xl font-bold uppercase flex items-center gap-2">
                <Download className="w-5 h-5 text-[#3B82F6]" />
                <span>Instalar en iOS</span>
              </h3>
              <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
                Para instalar <strong className="text-[#111111] dark:text-[#F5F5F7]">NEOSUPP</strong> en tu iPhone o iPad:
              </p>
              <ol className="list-decimal list-inside space-y-2.5 text-xs text-[#374151] dark:text-[#D1D5DB]">
                <li>Toca el botón <strong>Compartir</strong> en la barra de Safari.</li>
                <li>Selecciona <strong>"Agregar a Inicio"</strong>.</li>
              </ol>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="editorial-blue-pill w-full py-2.5 text-xs font-semibold cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
