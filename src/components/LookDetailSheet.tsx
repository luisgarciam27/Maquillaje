import React from 'react';
import {Clock, Sparkles, X, CalendarHeart} from 'lucide-react';
import {GalleryItem, Service} from '../types/booking';
import {formatDurationES, formatPEN} from '../utils/limaTime';

interface LookDetailSheetProps {
  service: Service | null;
  galleryItem: GalleryItem | null;
  onClose: () => void;
  onReserveService: (serviceId: string) => void;
  onReserveAny: () => void;
}

export const LookDetailSheet: React.FC<LookDetailSheetProps> = ({
  service,
  galleryItem,
  onClose,
  onReserveService,
  onReserveAny,
}) => {
  if (!service && !galleryItem) return null;

  const title = service ? service.name : galleryItem!.title;
  const image = service ? service.imageUrl : galleryItem!.imageUrl;
  const description = service ? service.description : galleryItem!.description;
  const kicker = service
    ? service.highlightNote || 'Servicio profesional'
    : galleryItem!.occasion;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#380B1D]/65 backdrop-blur-sm sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-t-[24px] sm:rounded-[20px] bg-[#FFFDFB] overflow-hidden shadow-2xl border border-[#F8C8DC] max-h-[90dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-60 sm:h-72 bg-[#6D1B3B] shrink-0">
          <img
            src={image}
            alt={title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#380B1D]/85 via-transparent to-black/25" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar vista previa"
            className="btn-native absolute top-3 right-3 min-h-[44px] min-w-[44px] rounded-full bg-black/45 text-white flex items-center justify-center backdrop-blur-md hover:bg-black/65"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-5 right-5 text-white">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E5C573]">
              <Sparkles className="w-3.5 h-3.5" />
              {kicker}
            </span>
            <h3 className="font-display text-3xl font-bold leading-tight mt-0.5">
              {title}
            </h3>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          {service && (
            <div className="flex items-center gap-4 text-sm text-[#6D1B3B] tabular-nums pb-3 border-b border-[#F8C8DC]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="w-4 h-4 text-[#C9A24B]" />
                Duración: {formatDurationES(service.durationMinutes)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-bold text-[#C2185B] text-base">
                {formatPEN(service.pricePen)}
              </span>
            </div>
          )}

          <p className="text-sm text-[#6D1B3B]/85 leading-relaxed">{description}</p>

          <div className="rounded-2xl bg-[#FDE7F0]/65 p-4 border border-[#F8C8DC] text-xs text-[#6D1B3B]/85 space-y-1">
            <p className="font-semibold text-[#6D1B3B]">Incluye en tu experiencia:</p>
            <p>
              Preparación hidratante de piel, fijación profesional de larga duración y
              asesoría personalizada según tu vestido.
            </p>
          </div>
        </div>

        <div className="p-4 sm:p-5 border-t border-[#F8C8DC] bg-[#FFFDFB] flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (service) onReserveService(service.id);
              else onReserveAny();
              onClose();
            }}
            className="btn-native flex-1 min-h-[48px] rounded-[20px] bg-[#C2185B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#AD1457] shadow-md"
          >
            <CalendarHeart className="w-4 h-4 text-[#E5C573]" />
            <span>
              {service
                ? `Reservar (${formatPEN(service.pricePen)})`
                : '¡Reservar este estilo!'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
