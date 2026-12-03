import React, {useState} from 'react';
import {Download, Share, PlusSquare, X, WifiOff} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export const PWAInstallButton: React.FC<{compact?: boolean}> = ({compact = false}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSModal, setShowIOSModal] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="btn-native inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#6D1B3B] text-[#FFFDFB] text-xs font-semibold shadow-sm hover:bg-[#57142E] whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5 text-[#E5C573]" />
        <span>{compact ? 'Instalar' : 'Instalar app'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSModal(true)}
          className="btn-native inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl border border-[#C9A24B]/50 bg-[#FFFDFB] text-[#6D1B3B] text-xs font-semibold shadow-sm hover:bg-[#FDE7F0] whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-[#C2185B]" />
          <span>{compact ? 'Instalar' : 'Instalar en iPhone'}</span>
        </button>

        {showIOSModal && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#3D0D20]/60 backdrop-blur-sm p-4"
            onClick={() => setShowIOSModal(false)}
          >
            <div
              className="w-full max-w-sm rounded-[20px] bg-[#FFFDFB] p-6 shadow-2xl border border-[#F8C8DC]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#6D1B3B]">
                    Instala la app en tu iPhone
                  </h3>
                  <p className="text-xs text-[#6D1B3B]/75 mt-1">
                    Accede rápido a tus reservas desde tu pantalla de inicio.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSModal(false)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#6D1B3B]/70 hover:bg-[#FDE7F0]"
                  aria-label="Cerrar instrucciones"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <ol className="mt-4 space-y-3 text-sm text-[#6D1B3B]">
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#FDE7F0] text-[#C2185B] font-semibold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>
                    Toca el botón{' '}
                    <strong className="inline-flex items-center gap-1 text-[#C2185B]">
                      Compartir <Share className="w-4 h-4 inline" />
                    </strong>{' '}
                    en la barra inferior de Safari.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#FDE7F0] text-[#C2185B] font-semibold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>
                    Desliza hacia abajo y selecciona{' '}
                    <strong className="inline-flex items-center gap-1 text-[#C2185B]">
                      Añadir a pantalla de inicio <PlusSquare className="w-4 h-4 inline" />
                    </strong>
                    .
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSModal(false)}
                className="btn-native mt-5 w-full min-h-[44px] rounded-xl bg-[#C2185B] text-white text-sm font-semibold hover:bg-[#A6134D]"
              >
                ¡Entendido!
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="mx-auto max-w-6xl px-4 pt-2"
    >
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#6D1B3B] text-[#FFFDFB] px-4 py-2.5 text-xs shadow-md">
        <div className="flex items-center gap-2.5">
          <WifiOff className="w-4 h-4 text-[#E5C573] shrink-0" />
          <span>
            <strong>Sin conexión a internet.</strong> Puedes ver tus servicios y citas guardadas; al volver la señal sincronizaremos tus cambios.
          </span>
        </div>
      </div>
    </div>
  );
};
