import React, {useMemo, useState} from 'react';
import {Check, Clock, Plus, Sparkles, ArrowRight} from 'lucide-react';
import {useBooking} from '../context/BookingContext';
import {Service, ServiceCategory} from '../types/booking';
import {formatPEN} from '../utils/limaTime';
import {BrushTitle} from './BrandMotifs';

interface ServicesViewProps {
  initialCategory?: ServiceCategory | 'all';
  onStartBooking: (serviceIds: string[]) => void;
  onInspectService: (service: Service) => void;
}

const CATEGORIES: {key: ServiceCategory | 'all'; label: string}[] = [
  {key: 'all', label: 'Todos'},
  {key: 'promocion', label: 'Promoción'},
  {key: 'quinceaneras', label: 'Quinceañeras'},
  {key: 'novias', label: 'Novias'},
  {key: 'eventos', label: 'Social'},
  {key: 'peinado', label: 'Peinado'},
];

export const ServicesView: React.FC<ServicesViewProps> = ({
  initialCategory = 'all',
  onStartBooking,
  onInspectService,
}) => {
  const {services} = useBooking();
  const [category, setCategory] = useState<ServiceCategory | 'all'>(initialCategory);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const activeServices = useMemo(
    () =>
      services
        .filter((s) => s.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [services]
  );

  const filtered = useMemo(() => {
    if (category === 'all') return activeServices;
    return activeServices.filter((s) => s.category === category);
  }, [activeServices, category]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedSummary = useMemo(() => {
    const picked = activeServices.filter((s) => selectedIds.includes(s.id));
    return {
      count: picked.length,
      duration: picked.reduce((acc, s) => acc + s.durationMinutes, 0),
      price: picked.reduce((acc, s) => acc + s.pricePen, 0),
    };
  }, [activeServices, selectedIds]);

  return (
    <div className="space-y-6 pb-24">
      <BrushTitle
        title="Carta de Servicios"
        subtitle="Elige uno o combina varios servicios para tu evento especial"
      />

      {/* Filtros horizontales táctiles */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {CATEGORIES.map((cat) => {
          const active = category === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => setCategory(cat.key)}
              className={`btn-native min-h-[42px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#C2185B] text-white shadow-sm'
                  : 'bg-[#FFFDFB] text-[#6D1B3B] border border-[#F8C8DC] hover:bg-[#FDE7F0]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="card-glam p-8 text-center">
          <Sparkles className="w-8 h-8 text-[#C9A24B] mx-auto" />
          <p className="mt-2 text-sm text-[#6D1B3B]/80">
            No hay servicios activos en esta categoría por ahora.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filtered.map((srv) => {
            const isSelected = selectedIds.includes(srv.id);
            return (
              <article
                key={srv.id}
                className={`card-glam overflow-hidden flex flex-col justify-between transition-all ${
                  isSelected
                    ? 'ring-2 ring-[#C2185B] border border-[#C2185B]'
                    : 'border border-[#F8C8DC]'
                }`}
              >
                <div>
                  <button
                    type="button"
                    onClick={() => onInspectService(srv)}
                    className="w-full text-left group"
                  >
                    <div className="relative aspect-[4/3] bg-[#FDE7F0] overflow-hidden">
                      <img
                        src={srv.imageUrl}
                        alt={srv.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#380B1D]/80 to-transparent" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                        <span className="text-xs font-medium inline-flex items-center gap-1 text-[#F8C8DC] tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-[#E5C573]" />
                          {srv.durationMinutes} min
                        </span>
                        <span className="text-base font-bold tabular-nums">
                          {formatPEN(srv.pricePen)}
                        </span>
                      </div>
                    </div>
                  </button>

                  <div className="p-5">
                    <h3 className="font-semibold text-base text-[#6D1B3B]">
                      {srv.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#6D1B3B]/80 leading-relaxed">
                      {srv.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-1 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleSelect(srv.id)}
                    className={`btn-native flex-1 min-h-[44px] rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#6D1B3B] text-white'
                        : 'bg-[#FDE7F0] text-[#6D1B3B] hover:bg-[#F8C8DC]'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="w-4 h-4 text-[#E5C573]" />
                        <span>Seleccionado</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 text-[#C2185B]" />
                        <span>Elegir servicio</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartBooking([srv.id])}
                    className="btn-native min-h-[44px] px-4 rounded-xl bg-[#C2185B] text-white text-xs font-semibold hover:bg-[#AD1457] whitespace-nowrap"
                  >
                    Reservar ya
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Barra flotante cuando selecciona varios servicios */}
      {selectedSummary.count > 0 && (
        <div className="fixed bottom-20 left-4 right-4 z-30 mx-auto max-w-2xl">
          <div className="rounded-[20px] bg-[#6D1B3B] text-white p-3.5 sm:px-5 shadow-2xl border border-[#C9A24B]/40 flex items-center justify-between gap-3">
            <div className="tabular-nums">
              <p className="text-xs text-[#F8C8DC]">
                {selectedSummary.count}{' '}
                {selectedSummary.count === 1 ? 'servicio' : 'servicios'} ·{' '}
                {selectedSummary.duration} min
              </p>
              <p className="text-base font-bold text-white">
                Total: {formatPEN(selectedSummary.price)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartBooking(selectedIds)}
              className="btn-native min-h-[44px] px-5 rounded-xl bg-[#C2185B] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-[#AD1457] whitespace-nowrap"
            >
              <span>Continuar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
