import {Appointment, BlockedDate, BusinessSettings, WeekdayKey} from '../types/booking';

const LIMA_TIMEZONE = 'America/Lima';

const WEEKDAY_MAP: WeekdayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export const WEEKDAY_LABELS_ES: Record<WeekdayKey, string> = {
  mon: 'Lunes',
  tue: 'Martes',
  wed: 'Miércoles',
  thu: 'Jueves',
  fri: 'Viernes',
  sat: 'Sábado',
  sun: 'Domingo',
};

/** Obtiene la fecha actual en Lima en formato YYYY-MM-DD */
export function getLimaTodayISO(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: LIMA_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date());
}

/** Obtiene los minutos transcurridos desde medianoche en Lima */
export function getLimaNowMinutes(): number {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: LIMA_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const [hh, mm] = formatter.format(new Date()).split(':').map(Number);
  return hh * 60 + mm;
}

/** Suma días a una fecha ISO YYYY-MM-DD */
export function addDaysISO(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

/** Convierte "HH:mm" a minutos desde medianoche */
export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

/** Convierte minutos desde medianoche a "HH:mm" */
export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Formatea hora 24h a formato amigable 12h Perú (ej. "3:30 p. m.") */
export function formatTime12h(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const suffix = h >= 12 ? 'p. m.' : 'a. m.';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

/** Obtiene la clave del día de la semana (mon..sun) para una fecha YYYY-MM-DD */
export function getWeekdayKey(isoDate: string): WeekdayKey {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return WEEKDAY_MAP[dt.getUTCDay()];
}

/** Formatea fecha ISO YYYY-MM-DD en español elegante */
export function formatDateES(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const formatted = new Intl.DateTimeFormat('es-PE', {
    timeZone: LIMA_TIMEZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dt);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

/** Formatea fecha corta (ej. "Sáb 14 dic") */
export function formatShortDateES(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat('es-PE', {
    timeZone: LIMA_TIMEZONE,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(dt);
}

/** Formatea monto en Soles peruanos */
export function formatPEN(amount: number): string {
  return `S/ ${Number(amount).toFixed(0)}`;
}

/** Formatea duración en minutos de forma natural (ej. "1 hora", "1 h 30 min", "2 horas") */
export function formatDurationES(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  if (rem === 0) {
    return hrs === 1 ? '1 hora' : `${hrs} horas`;
  }
  return `${hrs} h ${rem} min`;
}

/** Valida número de WhatsApp peruano (9 dígitos, empieza con 9) */
export function normalizePeruvianWhatsApp(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.startsWith('51') && digits.length === 11) {
    return digits.slice(2);
  }
  return digits;
}

export function isValidPeruvianWhatsApp(input: string): boolean {
  const clean = normalizePeruvianWhatsApp(input);
  return /^9\d{8}$/.test(clean);
}

/** Verifica si una fecha está bloqueada o no es laborable */
export function isDateUnavailable(
  isoDate: string,
  settings: BusinessSettings,
  blockedDates: BlockedDate[]
): {unavailable: boolean; reason?: string} {
  const today = getLimaTodayISO();
  if (isoDate < today) {
    return {unavailable: true, reason: 'Fecha pasada'};
  }
  const blocked = blockedDates.find((b) => b.blockedDate === isoDate);
  if (blocked) {
    return {unavailable: true, reason: blocked.reason || 'Día bloqueado'};
  }
  const dayKey = getWeekdayKey(isoDate);
  const schedule = settings.weeklySchedule[dayKey];
  if (!schedule || !schedule.enabled) {
    return {unavailable: true, reason: 'Día no laborable'};
  }
  return {unavailable: false};
}

/**
 * Calcula los horarios disponibles ("HH:mm") para una fecha y duración dadas,
 * evitando cruces con citas no canceladas y respetando el tiempo de descanso entre citas.
 */
export function calculateAvailableSlots(params: {
  date: string;
  durationMinutes: number;
  settings: BusinessSettings;
  appointments: Appointment[];
  blockedDates: BlockedDate[];
  ignoreAppointmentId?: string;
}): string[] {
  const {date, durationMinutes, settings, appointments, blockedDates, ignoreAppointmentId} = params;
  if (!date || durationMinutes <= 0) return [];

  const availability = isDateUnavailable(date, settings, blockedDates);
  if (availability.unavailable) return [];

  const dayKey = getWeekdayKey(date);
  const schedule = settings.weeklySchedule[dayKey];
  if (!schedule || !schedule.enabled) return [];

  const openMin = timeToMinutes(schedule.open);
  const closeMin = timeToMinutes(schedule.close);
  const buffer = Math.max(0, settings.bufferMinutes);
  const step = 30; // intervalos cada 30 min para selección clara en móvil

  const todayISO = getLimaTodayISO();
  const nowMinutes = getLimaNowMinutes();
  // Si es hoy, pedimos al menos 60 min de anticipación
  const minAllowedStart = date === todayISO ? nowMinutes + 60 : openMin;

  const activeAppointments = appointments.filter(
    (apt) =>
      apt.appointmentDate === date &&
      apt.status !== 'cancelada' &&
      apt.id !== ignoreAppointmentId
  );

  const slots: string[] = [];
  for (let start = openMin; start + durationMinutes <= closeMin; start += step) {
    if (start < minAllowedStart) continue;
    const end = start + durationMinutes;

    const hasOverlap = activeAppointments.some((apt) => {
      const aptStart = timeToMinutes(apt.startTime);
      const aptEndWithBuffer = timeToMinutes(apt.endTime) + buffer;
      const candidateEndWithBuffer = end + buffer;
      // Dos intervalos [start, candidateEndWithBuffer) y [aptStart, aptEndWithBuffer) se cruzan si:
      return start < aptEndWithBuffer && candidateEndWithBuffer > aptStart;
    });

    if (!hasOverlap) {
      slots.push(minutesToTime(start));
    }
  }

  return slots;
}

/** Construye enlace wa.me para Perú (+51) */
export function buildWhatsAppUrl(phone9Digits: string, message: string): string {
  const clean = normalizePeruvianWhatsApp(phone9Digits);
  return `https://wa.me/51${clean}?text=${encodeURIComponent(message)}`;
}

/** Genera y descarga un archivo .ics compatible con Google Calendar y Apple Calendar */
export function downloadAppointmentICS(
  appointment: Appointment,
  businessName: string,
  studioAddress: string
): void {
  const dateCompact = appointment.appointmentDate.replace(/-/g, '');
  const startCompact = appointment.startTime.replace(':', '') + '00';
  const endCompact = appointment.endTime.replace(':', '') + '00';

  const locationText =
    appointment.locationType === 'estudio'
      ? `Estudio: ${studioAddress}`
      : `A domicilio: ${appointment.address}`;

  const summary = `Cita de Maquillaje - ${businessName}`;
  const description = [
    `Código de reserva: ${appointment.bookingCode}`,
    `Servicios: ${appointment.serviceNames}`,
    `Clienta: ${appointment.clientName}`,
    `Monto estimado: S/ ${appointment.totalPricePen.toFixed(0)}`,
    appointment.notes ? `Nota: ${appointment.notes}` : '',
  ]
    .filter(Boolean)
    .join('\\n');

  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Agenda Maquillaje//PE//ES',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${appointment.id}@maquillaje-pwa`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=America/Lima:${dateCompact}T${startCompact}`,
    `DTEND;TZID=America/Lima:${dateCompact}T${endCompact}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${locationText}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], {type: 'text/calendar;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `cita-${appointment.bookingCode.toLowerCase()}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
