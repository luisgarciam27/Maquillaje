import React, {useMemo, useRef, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Home,
  MapPin,
  Sparkles,
  User,
} from 'lucide-react';
import {useBooking} from '../context/BookingContext';
import {Appointment, AppointmentLocation} from '../types/booking';
import {
  calculateAvailableSlots,
  formatDateES,
  formatDurationES,
  formatPEN,
  formatTime12h,
  getLimaTodayISO,
  isDateUnavailable,
  isValidPeruvianWhatsApp,
  normalizePeruvianWhatsApp,
} from '../utils/limaTime';
import {BrushTitle} from './BrandMotifs';

interface BookingWizardProps {
  initialServiceIds?: string[];
  onCompleted: (appointment: Appointment) => void;
  onCancel: () => void;
}

const MONTH_NAMES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const WEEK_HEADERS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export const BookingWizard: React.FC<BookingWizardProps> = ({
  initialServiceIds = [],
  onCompleted,
  onCancel,
}) => {
  const {services, appointments, settings, blockedDates, createAppointment} =
    useBooking();

  const activeServices = useMemo(
    () =>
      services
        .filter((s) => s.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [services]
  );

  const [step, setStep] = useState<number>(initialServiceIds.length > 0 ? 2 : 1);
  const [selectedServiceIds, setSelectedServiceIds] =
    useState<string[]>(initialServiceIds);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');

  // Mes visible en calendario mensual
  const todayISO = getLimaTodayISO();
  const [todayYear, todayMonth] = todayISO.split('-').map(Number);
  const [calYear, setCalYear] = useState(todayYear);
  const [calMonth, setCalMonth] = useState(todayMonth - 1); // 0-indexed

  // Paso 4: Datos de la clienta
  const [clientName, setClientName] = useState('');
  const [clientWhatsapp, setClientWhatsapp] = useState('');
  const [locationType, setLocationType] = useState<AppointmentLocation>('estudio');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Gesto básico de deslizar a la derecha para volver al paso anterior
  const touchStartX = useRef<number | null>(null);

  const selectedServices = useMemo(
    () => activeServices.filter((s) => selectedServiceIds.includes(s.id)),
    [activeServices, selectedServiceIds]
  );

  const totalDuration = useMemo(
    () => selectedServices.reduce((acc, s) => acc + s.durationMinutes, 0),
    [selectedServices]
  );

  const totalPrice = useMemo(
    () => selectedServices.reduce((acc, s) => acc + s.pricePen, 0),
    [selectedServices]
  );

  const availableSlots = useMemo(() => {
    if (!selectedDate || totalDuration <= 0) return [];
    return calculateAvailableSlots({
      date: selectedDate,
      durationMinutes: totalDuration,
      settings,
      appointments,
      blockedDates,
    });
  }, [selectedDate, totalDuration, settings, appointments, blockedDates]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(Date.UTC(calYear, calMonth, 1));
    const daysInMonth = new Date(Date.UTC(calYear, calMonth + 1, 0)).getUTCDate();
    // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
    const startOffset = (firstDay.getUTCDay() + 6) % 7;

    const cells: ({iso: string; day: number} | null)[] = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(
        d
      ).padStart(2, '0')}`;
      cells.push({iso, day: d});
    }
    return cells;
  }, [calYear, calMonth]);

  const goPrevMonth = () => {
    if (calYear === todayYear && calMonth <= todayMonth - 1) return;
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const toggleService = (id: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setSelectedTime('');
  };

  const handleBack = () => {
    setErrorMsg('');
    if (step > 1) setStep((s) => s - 1);
    else onCancel();
  };

  const handleNext = () => {
    setErrorMsg('');
    if (step === 1 && selectedServiceIds.length === 0) {
      setErrorMsg('Selecciona al menos un servicio para continuar.');
      return;
    }
    if (step === 2 && !selectedDate) {
      setErrorMsg('Elige una fecha disponible en el calendario.');
      return;
    }
    if (step === 3 && !selectedTime) {
      setErrorMsg('Elige un horario disponible para tu cita.');
      return;
    }
    if (step === 4) {
      if (clientName.trim().length < 3) {
        setErrorMsg('Ingresa tu nombre completo.');
        return;
      }
      if (!isValidPeruvianWhatsApp(clientWhatsapp)) {
        setErrorMsg(
          'Ingresa un número de WhatsApp peruano válido (9 dígitos, empieza con 9).'
        );
        return;
      }
      if (locationType === 'domicilio' && address.trim().length < 6) {
        setErrorMsg('Ingresa tu dirección exacta y referencia para ir a domicilio.');
        return;
      }
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const handleConfirm = async () => {
    setErrorMsg('');
    setSubmitting(true);
    const res = await createAppointment({
      clientName,
      clientWhatsapp: normalizePeruvianWhatsApp(clientWhatsapp),
      serviceIds: selectedServiceIds,
      appointmentDate: selectedDate,
      startTime: selectedTime,
      locationType,
      address,
      notes,
      source: 'web',
    });
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    try {
      localStorage.setItem('glam_last_whatsapp', res.appointment.clientWhatsapp);
    } catch {
      // ignore
    }
    onCompleted(res.appointment);
  };

  const stepTitles = [
    '1. Elige tus servicios',
    '2. Selecciona la fecha',
    '3. Horarios disponibles',
    '4. Tus datos de reserva',
    '5. Resumen y confirmación',
  ];

  return (
    <div
      className="max-w-3xl mx-auto space-y-5 pb-10"
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (delta > 85) handleBack();
      }}
    >
      {/* Cabecera de progreso */}
      <div className="card-glam p-4 sm:p-6 border border-[#F8C8DC]">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleBack}
            className="btn-native min-h-[44px] px-3 rounded-xl text-xs font-semibold text-[#6D1B3B] hover:bg-[#FDE7F0] inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{step === 1 ? 'Volver' : 'Anterior'}</span>
          </button>
          <span className="text-xs font-semibold text-[#C2185B] tabular-nums">
            Paso {step} de 5
          </span>
        </div>

        <div className="mt-3 h-2 w-full rounded-full bg-[#FDE7F0] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#C2185B] to-[#C9A24B] transition-all duration-300"
            style={{width: `${(step / 5) * 100}%`}}
          />
        </div>

        <div className="mt-4">
          <BrushTitle title={stepTitles[step - 1]} />
        </div>
      </div>

      {/* Contenido por paso */}
      <div className="card-glam p-5 sm:p-7 border border-[#F8C8DC] space-y-5">
        {step === 1 && (
          <div className="space-y-3">
            <p className="text-xs text-[#6D1B3B]/80">
              Puedes elegir uno o combinar varios servicios. Calcularemos la duración exacta de tu sesión.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeServices.map((srv) => {
                const picked = selectedServiceIds.includes(srv.id);
                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => toggleService(srv.id)}
                    className={`btn-native text-left p-4 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                      picked
                        ? 'border-[#C2185B] bg-[#FDE7F0]/75 ring-2 ring-[#C2185B]/30'
                        : 'border-[#F8C8DC] bg-[#FFFDFB] hover:bg-[#FDE7F0]/35'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#6D1B3B]">
                        {srv.name}
                      </p>
                      <p className="text-xs text-[#6D1B3B]/75 mt-1 tabular-nums">
                        {formatDurationES(srv.durationMinutes)} ·{' '}
                        <strong className="text-[#C2185B]">
                          {formatPEN(srv.pricePen)}
                        </strong>
                      </p>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        picked
                          ? 'bg-[#C2185B] text-white'
                          : 'border border-[#C9A24B]/60 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedServices.length > 0 && (
              <div className="rounded-2xl bg-[#FDE7F0]/70 px-4 py-3 flex items-center justify-between text-xs sm:text-sm text-[#6D1B3B] tabular-nums">
                <span>
                  Duración total: <strong>{formatDurationES(totalDuration)}</strong>
                </span>
                <span>
                  Subtotal: <strong className="text-[#C2185B]">{formatPEN(totalPrice)}</strong>
                </span>
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={goPrevMonth}
                disabled={calYear === todayYear && calMonth <= todayMonth - 1}
                className="btn-native min-h-[44px] min-w-[44px] rounded-xl border border-[#F8C8DC] flex items-center justify-center text-[#6D1B3B] disabled:opacity-35 hover:bg-[#FDE7F0]"
                aria-label="Mes anterior"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h3 className="font-semibold text-base text-[#6D1B3B]">
                {MONTH_NAMES_ES[calMonth]} {calYear}
              </h3>
              <button
                type="button"
                onClick={goNextMonth}
                className="btn-native min-h-[44px] min-w-[44px] rounded-xl border border-[#F8C8DC] flex items-center justify-center text-[#6D1B3B] hover:bg-[#FDE7F0]"
                aria-label="Mes siguiente"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-[#6D1B3B]/65">
              {WEEK_HEADERS.map((h) => (
                <div key={h} className="py-1">
                  {h}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {calendarCells.map((cell, idx) => {
                if (!cell) return <div key={`empty-${idx}`} />;
                const check = isDateUnavailable(cell.iso, settings, blockedDates);
                const isSelected = selectedDate === cell.iso;
                const isToday = cell.iso === todayISO;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={check.unavailable}
                    title={check.reason}
                    onClick={() => {
                      setSelectedDate(cell.iso);
                      setSelectedTime('');
                    }}
                    className={`btn-native min-h-[44px] rounded-xl text-sm font-medium tabular-nums flex flex-col items-center justify-center transition-colors ${
                      isSelected
                        ? 'bg-[#C2185B] text-white shadow-md'
                        : check.unavailable
                        ? 'bg-[#FDE7F0]/35 text-[#6D1B3B]/30 cursor-not-allowed line-through'
                        : isToday
                        ? 'border-2 border-[#C9A24B] bg-[#FFFDFB] text-[#6D1B3B] hover:bg-[#FDE7F0]'
                        : 'bg-[#FFFDFB] border border-[#F8C8DC] text-[#6D1B3B] hover:bg-[#FDE7F0]'
                    }`}
                  >
                    <span>{cell.day}</span>
                  </button>
                );
              })}
            </div>

            {selectedDate && (
              <p className="text-xs text-[#6D1B3B] bg-[#FDE7F0]/70 rounded-xl px-4 py-2.5">
                Fecha elegida: <strong>{formatDateES(selectedDate)}</strong>
              </p>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6D1B3B]/80 bg-[#FDE7F0]/60 px-4 py-2.5 rounded-xl">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="w-4 h-4 text-[#C2185B]" />
                {formatDateES(selectedDate)}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Clock className="w-4 h-4 text-[#C9A24B]" />
                Duración: {formatDurationES(totalDuration)}
              </span>
            </div>

            {availableSlots.length === 0 ? (
              <div className="p-6 text-center rounded-2xl bg-[#FDE7F0]/50 border border-[#F8C8DC] space-y-3">
                <p className="text-sm font-medium text-[#6D1B3B]">
                  No quedan horarios disponibles para esta duración en el día seleccionado.
                </p>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="btn-native min-h-[44px] px-5 rounded-xl bg-[#6D1B3B] text-white text-xs font-semibold"
                >
                  Elegir otra fecha
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                {availableSlots.map((slot) => {
                  const active = selectedTime === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedTime(slot)}
                      className={`btn-native min-h-[46px] px-3 rounded-xl text-xs sm:text-sm font-semibold tabular-nums transition-colors ${
                        active
                          ? 'bg-[#C2185B] text-white shadow-md'
                          : 'bg-[#FFFDFB] border border-[#F8C8DC] text-[#6D1B3B] hover:bg-[#FDE7F0]'
                      }`}
                    >
                      {formatTime12h(slot)}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#6D1B3B] mb-1.5">
                Nombre completo *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#C9A24B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ej. Valeria Mendoza"
                  className="w-full min-h-[46px] pl-10 pr-4 rounded-xl border border-[#F8C8DC] bg-[#FFFDFB] text-sm text-[#6D1B3B] focus:outline-none focus:ring-2 focus:ring-[#C2185B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6D1B3B] mb-1.5">
                Número de WhatsApp (Perú) *
              </label>
              <div className="flex items-center gap-2">
                <span className="min-h-[46px] px-3.5 rounded-xl border border-[#F8C8DC] bg-[#FDE7F0]/60 text-sm font-semibold text-[#6D1B3B] flex items-center tabular-nums">
                  +51
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={9}
                  value={clientWhatsapp}
                  onChange={(e) =>
                    setClientWhatsapp(e.target.value.replace(/\D/g, '').slice(0, 9))
                  }
                  placeholder="987654321"
                  className="flex-1 min-h-[46px] px-4 rounded-xl border border-[#F8C8DC] bg-[#FFFDFB] text-sm text-[#6D1B3B] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C2185B]"
                />
              </div>
              <p className="mt-1 text-[11px] text-[#6D1B3B]/70">
                9 dígitos, debe empezar con 9. Lo usarás para consultar o reprogramar tu cita.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6D1B3B] mb-1.5">
                ¿Dónde te atendemos? *
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setLocationType('estudio')}
                  className={`btn-native min-h-[52px] p-3 rounded-xl border text-left flex items-center gap-2.5 ${
                    locationType === 'estudio'
                      ? 'border-[#C2185B] bg-[#FDE7F0]/75 text-[#6D1B3B] ring-2 ring-[#C2185B]/25'
                      : 'border-[#F8C8DC] bg-[#FFFDFB] text-[#6D1B3B]/80'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-[#C2185B] shrink-0" />
                  <div>
                    <p className="text-xs font-semibold">En el estudio</p>
                    <p className="text-[11px] opacity-75">Atención en cabina</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setLocationType('domicilio')}
                  className={`btn-native min-h-[52px] p-3 rounded-xl border text-left flex items-center gap-2.5 ${
                    locationType === 'domicilio'
                      ? 'border-[#C2185B] bg-[#FDE7F0]/75 text-[#6D1B3B] ring-2 ring-[#C2185B]/25'
                      : 'border-[#F8C8DC] bg-[#FFFDFB] text-[#6D1B3B]/80'
                  }`}
                >
                  <Home className="w-4 h-4 text-[#C2185B] shrink-0" />
                  <div>
                    <p className="text-xs font-semibold">A domicilio</p>
                    <p className="text-[11px] opacity-75">Vamos a tu casa/hotel</p>
                  </div>
                </button>
              </div>
              {locationType === 'estudio' ? (
                <p className="mt-2 text-xs text-[#6D1B3B]/80 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C9A24B] shrink-0" />
                  <span>{settings.studioAddress}</span>
                </p>
              ) : (
                <div className="mt-3">
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Distrito, calle/avenida, número y referencia"
                    className="w-full min-h-[46px] px-4 rounded-xl border border-[#F8C8DC] bg-[#FFFDFB] text-sm text-[#6D1B3B] focus:outline-none focus:ring-2 focus:ring-[#C2185B]"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6D1B3B] mb-1.5">
                Nota o referencia (opcional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ej. Vestido rosa palo, quiero sombras doradas y ondas suaves"
                className="w-full p-3.5 rounded-xl border border-[#F8C8DC] bg-[#FFFDFB] text-sm text-[#6D1B3B] focus:outline-none focus:ring-2 focus:ring-[#C2185B]"
              />
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#FDE7F0]/60 p-4 sm:p-5 border border-[#F8C8DC] space-y-3 text-sm text-[#6D1B3B]">
              <div className="flex justify-between gap-4 border-b border-[#F8C8DC] pb-2.5">
                <span className="text-[#6D1B3B]/75">Servicios</span>
                <span className="font-semibold text-right">
                  {selectedServices.map((s) => s.name).join(' + ')}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#F8C8DC] pb-2.5">
                <span className="text-[#6D1B3B]/75">Fecha</span>
                <span className="font-semibold text-right">
                  {formatDateES(selectedDate)}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#F8C8DC] pb-2.5 tabular-nums">
                <span className="text-[#6D1B3B]/75">Hora y duración</span>
                <span className="font-semibold">
                  {formatTime12h(selectedTime)} ({formatDurationES(totalDuration)})
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#F8C8DC] pb-2.5">
                <span className="text-[#6D1B3B]/75">Clienta y WhatsApp</span>
                <span className="font-semibold text-right tabular-nums">
                  {clientName} · +51 {clientWhatsapp}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#F8C8DC] pb-2.5">
                <span className="text-[#6D1B3B]/75">Lugar</span>
                <span className="font-semibold text-right">
                  {locationType === 'estudio'
                    ? `En el estudio (${settings.studioAddress})`
                    : `A domicilio (${address})`}
                </span>
              </div>
              {notes && (
                <div className="flex justify-between gap-4 border-b border-[#F8C8DC] pb-2.5">
                  <span className="text-[#6D1B3B]/75">Nota</span>
                  <span className="text-right italic">{notes}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-1 tabular-nums">
                <span className="font-semibold text-base">Total estimado</span>
                <span className="text-xl font-bold text-[#C2185B]">
                  {formatPEN(totalPrice)}
                </span>
              </div>
            </div>

            {settings.depositEnabled && (
              <div className="rounded-2xl bg-[#FFFDFB] p-4 border border-[#C9A24B]/45 text-xs text-[#6D1B3B]/85 space-y-1">
                <p className="font-semibold text-[#6D1B3B]">
                  Anticipo sugerido: {formatPEN(settings.depositAmountPen)}
                </p>
                <p>{settings.depositInstructions}</p>
              </div>
            )}
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl bg-[#C2185B]/10 border border-[#C2185B]/35 px-4 py-3 text-xs font-medium text-[#6D1B3B]"
          >
            {errorMsg}
          </div>
        )}

        <div className="pt-2 flex items-center justify-end gap-3">
          {step < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              className="btn-native w-full sm:w-auto min-h-[48px] px-7 rounded-[20px] bg-[#C2185B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#AD1457] shadow-md"
            >
              <span>Continuar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleConfirm}
              className="btn-native w-full sm:w-auto min-h-[48px] px-8 rounded-[20px] bg-[#C2185B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#AD1457] shadow-lg disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4 text-[#E5C573]" />
              <span>{submitting ? 'Guardando cita...' : '¡Confirmar mi cita!'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
