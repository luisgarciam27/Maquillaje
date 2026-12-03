import React, {useMemo, useState} from 'react';
import {
  Bell,
  CalendarPlus,
  CheckCircle2,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import {useBooking} from '../context/BookingContext';
import {Appointment} from '../types/booking';
import {
  buildWhatsAppUrl,
  downloadAppointmentICS,
  formatDateES,
  formatPEN,
  formatTime12h,
} from '../utils/limaTime';

interface BookingSuccessProps {
  appointment: Appointment;
  onGoMyAppointments: () => void;
  onGoHome: () => void;
}

export const BookingSuccess: React.FC<BookingSuccessProps> = ({
  appointment,
  onGoMyAppointments,
  onGoHome,
}) => {
  const {settings} = useBooking();
  const [reminderSaved, setReminderSaved] = useState(false);

  const confettiPieces = useMemo(
    () =>
      Array.from({length: 26}, (_, i) => ({
        id: i,
        left: `${(i * 3.8 + 4) % 96}%`,
        delay: `${(i % 6) * 0.16}s`,
        color:
          i % 3 === 0 ? '#C9A24B' : i % 3 === 1 ? '#C2185B' : '#F8C8DC',
      })),
    []
  );

  const whatsappMessage = [
    `¡Hola ${settings.businessName}! Acabo de reservar mi cita ✨`,
    `• Código: ${appointment.bookingCode}`,
    `• Clienta: ${appointment.clientName}`,
    `• Servicio: ${appointment.serviceNames}`,
    `• Fecha: ${formatDateES(appointment.appointmentDate)}`,
    `• Hora: ${formatTime12h(appointment.startTime)}`,
    `• Lugar: ${
      appointment.locationType === 'estudio'
        ? 'En el estudio'
        : `A domicilio (${appointment.address})`
    }`,
    appointment.notes ? `• Nota: ${appointment.notes}` : '',
    '¡Por favor confírmame mi horario!',
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappUrl = buildWhatsAppUrl(
    settings.businessWhatsapp,
    whatsappMessage
  );

  const handleEnableReminder = async () => {
    if (!('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      setReminderSaved(true);
      new Notification(`${settings.businessName} · Cita registrada`, {
        body: `${appointment.serviceNames} el ${formatDateES(
          appointment.appointmentDate
        )} a las ${formatTime12h(appointment.startTime)}.`,
        icon: '/pwa-192x192.png',
      });
    }
  };

  return (
    <div className="relative max-w-xl mx-auto pb-12 overflow-hidden">
      {/* Animación sutil de confeti dorado y rosa */}
      <div
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
        aria-hidden="true"
      >
        {confettiPieces.map((c) => (
          <span
            key={c.id}
            className="animate-confetti absolute top-0 w-2.5 h-3.5 rounded-sm"
            style={{
              left: c.left,
              animationDelay: c.delay,
              backgroundColor: c.color,
            }}
          />
        ))}
      </div>

      <div className="card-glam p-6 sm:p-8 border border-[#C9A24B]/45 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-[#FDE7F0] border-2 border-[#C9A24B] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9 text-[#C2185B]" />
        </div>

        <div>
          <span className="text-xs font-semibold text-[#C9A24B] tracking-wide">
            Código {appointment.bookingCode}
          </span>
          <h2 className="font-display text-4xl font-bold text-[#6D1B3B] mt-1">
            ¡Tu cita está reservada!
          </h2>
          <p className="mt-1.5 text-sm text-[#6D1B3B]/80">
            Confirma por WhatsApp para finalizar la coordinación con nuestro estudio.
          </p>
        </div>

        <div className="rounded-2xl bg-[#FDE7F0]/65 p-4 text-left text-sm text-[#6D1B3B] space-y-2 border border-[#F8C8DC]">
          <p>
            <strong>Servicio:</strong> {appointment.serviceNames}
          </p>
          <p>
            <strong>Fecha:</strong> {formatDateES(appointment.appointmentDate)}
          </p>
          <p className="tabular-nums">
            <strong>Hora:</strong> {formatTime12h(appointment.startTime)} (
            {appointment.totalDurationMinutes} min)
          </p>
          <p>
            <strong>Lugar:</strong>{' '}
            {appointment.locationType === 'estudio'
              ? `En el estudio (${settings.studioAddress})`
              : `A domicilio (${appointment.address})`}
          </p>
          <p className="tabular-nums">
            <strong>Monto estimado:</strong>{' '}
            <span className="text-[#C2185B] font-bold">
              {formatPEN(appointment.totalPricePen)}
            </span>
          </p>
        </div>

        {settings.depositEnabled && (
          <div className="rounded-2xl bg-[#FFFDFB] p-4 border border-[#C9A24B]/40 text-xs text-left text-[#6D1B3B]/85">
            <p className="font-semibold text-[#6D1B3B] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#C9A24B]" />
              Adelanto Yape / Plin ({formatPEN(settings.depositAmountPen)})
            </p>
            <p className="mt-1">{settings.depositInstructions}</p>
          </div>
        )}

        <div className="space-y-3 pt-1">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-native w-full min-h-[48px] rounded-[20px] bg-[#C2185B] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-lg hover:bg-[#AD1457]"
          >
            <MessageCircle className="w-5 h-5" />
            <span>Confirmar por WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() =>
              downloadAppointmentICS(
                appointment,
                settings.businessName,
                settings.studioAddress
              )
            }
            className="btn-native w-full min-h-[46px] rounded-[20px] border border-[#C9A24B]/60 bg-[#FFFDFB] text-[#6D1B3B] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#FDE7F0]"
          >
            <CalendarPlus className="w-4 h-4 text-[#C2185B]" />
            <span>Agregar a mi calendario (.ics)</span>
          </button>

          {'Notification' in window && (
            <button
              type="button"
              onClick={handleEnableReminder}
              disabled={reminderSaved}
              className="btn-native w-full min-h-[44px] rounded-[20px] text-xs font-medium text-[#6D1B3B]/80 hover:bg-[#FDE7F0] flex items-center justify-center gap-1.5"
            >
              <Bell className="w-3.5 h-3.5 text-[#C9A24B]" />
              <span>
                {reminderSaved
                  ? 'Recordatorio activado en este dispositivo'
                  : 'Activar recordatorio en este navegador'}
              </span>
            </button>
          )}
        </div>

        <div className="pt-2 flex items-center justify-center gap-4 text-xs font-semibold text-[#C2185B]">
          <button type="button" onClick={onGoMyAppointments} className="min-h-[40px] px-3">
            Ver mis citas
          </button>
          <span aria-hidden="true" className="text-[#C9A24B]">·</span>
          <button type="button" onClick={onGoHome} className="min-h-[40px] px-3">
            Volver al inicio
          </button>
        </div>
      </div>
    </div>
  );
};
