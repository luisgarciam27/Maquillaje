import React, {useMemo, useState} from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Search,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import {useBooking} from '../context/BookingContext';
import {Appointment, AppointmentStatus} from '../types/booking';
import {
  addDaysISO,
  calculateAvailableSlots,
  formatDateES,
  formatPEN,
  formatTime12h,
  getLimaTodayISO,
  isDateUnavailable,
  isValidPeruvianWhatsApp,
  normalizePeruvianWhatsApp,
} from '../utils/limaTime';
import {BrushTitle} from './BrandMotifs';

const STATUS_DISPLAY: Record<
  AppointmentStatus,
  {label: string; cls: string; icon: React.ReactNode}
> = {
  pendiente: {
    label: 'Pendiente por confirmar',
    cls: 'bg-[#FFF5E1] text-[#8C5B00] border-[#C9A24B]/50',
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  confirmada: {
    label: 'Confirmada',
    cls: 'bg-[#E9F9F0] text-[#146B3A] border-[#146B3A]/25',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  completada: {
    label: 'Completada',
    cls: 'bg-[#FDE7F0] text-[#6D1B3B] border-[#F8C8DC]',
    icon: <Sparkles className="w-3.5 h-3.5" />,
  },
  cancelada: {
    label: 'Cancelada',
    cls: 'bg-[#F5E6EA] text-[#8C2F4C] border-[#8C2F4C]/25',
    icon: <XCircle className="w-3.5 h-3.5" />,
  },
};

export const MyAppointmentsView: React.FC<{onStartBooking: () => void}> = ({
  onStartBooking,
}) => {
  const {
    appointments,
    settings,
    blockedDates,
    updateAppointmentStatus,
    rescheduleAppointment,
  } = useBooking();

  const [phoneInput, setPhoneInput] = useState<string>(() => {
    try {
      return localStorage.getItem('glam_last_whatsapp') || '';
    } catch {
      return '';
    }
  });
  const [searchedPhone, setSearchedPhone] = useState<string>(() => {
    try {
      return localStorage.getItem('glam_last_whatsapp') || '';
    } catch {
      return '';
    }
  });
  const [searchError, setSearchError] = useState('');

  // Modal de reprogramación
  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [rescheduleMsg, setRescheduleMsg] = useState('');
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError('');
    const clean = normalizePeruvianWhatsApp(phoneInput);
    if (!isValidPeruvianWhatsApp(clean)) {
      setSearchError(
        'Ingresa tu WhatsApp peruano de 9 dígitos empezando con 9 (ej. 987654321).'
      );
      return;
    }
    setSearchedPhone(clean);
    try {
      localStorage.setItem('glam_last_whatsapp', clean);
    } catch {
      // ignore
    }
  };

  const myAppointments = useMemo(() => {
    if (!searchedPhone) return [];
    return appointments
      .filter((a) => a.clientWhatsapp === searchedPhone)
      .sort((a, b) =>
        `${b.appointmentDate}${b.startTime}`.localeCompare(
          `${a.appointmentDate}${a.startTime}`
        )
      );
  }, [appointments, searchedPhone]);

  const upcomingDates = useMemo(() => {
    const today = getLimaTodayISO();
    return Array.from({length: 21}, (_, i) => addDaysISO(today, i)).filter(
      (d) => !isDateUnavailable(d, settings, blockedDates).unavailable
    );
  }, [settings, blockedDates]);

  const rescheduleSlots = useMemo(() => {
    if (!rescheduleTarget || !newDate) return [];
    return calculateAvailableSlots({
      date: newDate,
      durationMinutes: rescheduleTarget.totalDurationMinutes,
      settings,
      appointments,
      blockedDates,
      ignoreAppointmentId: rescheduleTarget.id,
    });
  }, [rescheduleTarget, newDate, settings, appointments, blockedDates]);

  const handleSaveReschedule = async () => {
    if (!rescheduleTarget || !newDate || !newTime) return;
    const res = await rescheduleAppointment(rescheduleTarget.id, newDate, newTime);
    if (!res.ok) {
      setRescheduleMsg(res.error);
      return;
    }
    setRescheduleTarget(null);
    setRescheduleMsg('');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-10">
      <BrushTitle
        title="Mis Citas"
        subtitle="Consulta el estado de tus reservas, reprograma o cancela con tu WhatsApp"
      />

      <form
        onSubmit={handleSearch}
        className="card-glam p-4 sm:p-5 border border-[#F8C8DC] space-y-3"
      >
        <label className="block text-xs font-semibold text-[#6D1B3B]">
          Tu número de WhatsApp (9 dígitos)
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="flex flex-1 items-center gap-2">
            <span className="min-h-[46px] px-3.5 rounded-xl border border-[#F8C8DC] bg-[#FDE7F0]/60 text-sm font-semibold text-[#6D1B3B] flex items-center tabular-nums">
              +51
            </span>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={9}
              value={phoneInput}
              onChange={(e) =>
                setPhoneInput(e.target.value.replace(/\D/g, '').slice(0, 9))
              }
              placeholder="Ej. 987654321"
              className="flex-1 min-h-[46px] px-4 rounded-xl border border-[#F8C8DC] bg-[#FFFDFB] text-sm text-[#6D1B3B] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C2185B]"
            />
          </div>
          <button
            type="submit"
            className="btn-native min-h-[46px] px-6 rounded-xl bg-[#C2185B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#AD1457]"
          >
            <Search className="w-4 h-4" />
            <span>Buscar citas</span>
          </button>
        </div>

        <p className="text-[11px] text-[#6D1B3B]/70">
          Para probar la demo puedes buscar <strong>987654321</strong> o{' '}
          <strong>945123789</strong>.
        </p>

        {searchError && (
          <p className="text-xs font-medium text-[#C2185B]">{searchError}</p>
        )}
      </form>

      {searchedPhone && myAppointments.length === 0 && (
        <div className="card-glam p-8 text-center border border-[#F8C8DC] space-y-3">
          <Sparkles className="w-8 h-8 text-[#C9A24B] mx-auto" />
          <p className="text-sm font-medium text-[#6D1B3B]">
            Aún no encontramos citas registradas para el número +51 {searchedPhone}.
          </p>
          <button
            type="button"
            onClick={onStartBooking}
            className="btn-native min-h-[44px] px-6 rounded-xl bg-[#C2185B] text-white text-xs font-semibold"
          >
            ¡Reserva tu primera cita!
          </button>
        </div>
      )}

      <div className="space-y-4">
        {myAppointments.map((apt) => {
          const st = STATUS_DISPLAY[apt.status];
          const canEdit = apt.status === 'pendiente' || apt.status === 'confirmada';

          return (
            <article
              key={apt.id}
              className="card-glam p-5 border border-[#F8C8DC] space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#C9A24B] tabular-nums">
                  {apt.bookingCode}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${st.cls}`}
                >
                  {st.icon}
                  {st.label}
                </span>
              </div>

              <div>
                <h3 className="font-semibold text-base text-[#6D1B3B]">
                  {apt.serviceNames}
                </h3>
                <p className="text-xs text-[#6D1B3B]/80 mt-1">
                  {formatDateES(apt.appointmentDate)} ·{' '}
                  <span className="tabular-nums font-medium">
                    {formatTime12h(apt.startTime)} - {formatTime12h(apt.endTime)}
                  </span>
                </p>
                <p className="text-xs text-[#6D1B3B]/75 mt-1">
                  {apt.locationType === 'estudio'
                    ? `En el estudio`
                    : `A domicilio: ${apt.address}`}
                  {' · '}
                  <strong className="text-[#C2185B] tabular-nums">
                    {formatPEN(apt.totalPricePen)}
                  </strong>
                </p>
              </div>

              {canEdit && (
                <div className="pt-2 border-t border-[#F8C8DC] flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setRescheduleTarget(apt);
                      setNewDate(apt.appointmentDate);
                      setNewTime('');
                      setRescheduleMsg('');
                    }}
                    className="btn-native min-h-[42px] px-4 rounded-xl bg-[#FDE7F0] text-[#6D1B3B] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#F8C8DC]"
                  >
                    <CalendarClock className="w-4 h-4 text-[#C2185B]" />
                    <span>Reprogramar</span>
                  </button>

                  {cancelTargetId === apt.id ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await updateAppointmentStatus(apt.id, 'cancelada');
                          setCancelTargetId(null);
                        }}
                        className="btn-native min-h-[42px] px-3.5 rounded-xl bg-[#C2185B] text-white text-xs font-semibold"
                      >
                        Sí, cancelar cita
                      </button>
                      <button
                        type="button"
                        onClick={() => setCancelTargetId(null)}
                        className="btn-native min-h-[42px] px-3 rounded-xl text-xs font-medium text-[#6D1B3B]"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCancelTargetId(apt.id)}
                      className="btn-native min-h-[42px] px-4 rounded-xl border border-[#F8C8DC] text-[#6D1B3B]/80 text-xs font-medium hover:bg-[#FDE7F0]"
                    >
                      Cancelar cita
                    </button>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Modal de Reprogramación */}
      {rescheduleTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#380B1D]/60 backdrop-blur-sm sm:p-4"
          onClick={() => setRescheduleTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-t-[24px] sm:rounded-[20px] bg-[#FFFDFB] p-6 space-y-4 shadow-2xl border border-[#F8C8DC] max-h-[85dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-bold text-[#6D1B3B]">
                Reprogramar cita
              </h3>
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-[#FDE7F0]"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#6D1B3B]/80">
              {rescheduleTarget.serviceNames} ({rescheduleTarget.totalDurationMinutes} min)
            </p>

            <div>
              <label className="block text-xs font-semibold text-[#6D1B3B] mb-1.5">
                Nueva fecha disponible
              </label>
              <select
                value={newDate}
                onChange={(e) => {
                  setNewDate(e.target.value);
                  setNewTime('');
                }}
                className="w-full min-h-[46px] px-3 rounded-xl border border-[#F8C8DC] bg-[#FFFDFB] text-sm text-[#6D1B3B]"
              >
                {upcomingDates.map((d) => (
                  <option key={d} value={d}>
                    {formatDateES(d)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6D1B3B] mb-1.5">
                Nuevo horario
              </label>
              {rescheduleSlots.length === 0 ? (
                <p className="text-xs text-[#C2185B]">
                  Sin horarios disponibles en esta fecha. Elige otro día.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {rescheduleSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setNewTime(slot)}
                      className={`btn-native min-h-[42px] rounded-xl text-xs font-semibold tabular-nums ${
                        newTime === slot
                          ? 'bg-[#C2185B] text-white'
                          : 'bg-[#FDE7F0]/70 text-[#6D1B3B] hover:bg-[#F8C8DC]'
                      }`}
                    >
                      {formatTime12h(slot)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {rescheduleMsg && (
              <p className="text-xs text-[#C2185B] font-medium">{rescheduleMsg}</p>
            )}

            <button
              type="button"
              disabled={!newTime}
              onClick={handleSaveReschedule}
              className="btn-native w-full min-h-[48px] rounded-[20px] bg-[#C2185B] text-white text-sm font-semibold disabled:opacity-45"
            >
              Guardar nuevo horario
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
