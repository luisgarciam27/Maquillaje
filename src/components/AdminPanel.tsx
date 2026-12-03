import React, {useMemo, useState} from 'react';
import {
  ArrowLeft,
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  Lock,
  MessageCircle,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Settings as SettingsIcon,
  Sparkles,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {BRAND_CONFIG} from '../config/brand';
import {useBooking} from '../context/BookingContext';
import {
  Appointment,
  AppointmentLocation,
  AppointmentStatus,
  BusinessSettings,
  GalleryItem,
  Service,
  ServiceCategory,
  WeekdayKey,
} from '../types/booking';
import {
  addDaysISO,
  buildWhatsAppUrl,
  calculateAvailableSlots,
  formatDateES,
  formatPEN,
  formatShortDateES,
  formatTime12h,
  getLimaTodayISO,
  getWeekdayKey,
  WEEKDAY_LABELS_ES,
} from '../utils/limaTime';
import {BrushTitle} from './BrandMotifs';

type AdminTab =
  | 'dashboard'
  | 'agenda'
  | 'citas'
  | 'servicios'
  | 'clientas'
  | 'config';

const WEEKDAYS_ORDER: WeekdayKey[] = [
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'sat',
  'sun',
];

const STATUS_STYLE: Record<
  AppointmentStatus,
  {label: string; cardCls: string; badgeCls: string}
> = {
  pendiente: {
    label: 'Pendiente',
    cardCls: 'bg-[#FFF5E1] border-[#C9A24B] text-[#6D4700]',
    badgeCls: 'bg-[#FFF5E1] text-[#8C5B00] border-[#C9A24B]/50',
  },
  confirmada: {
    label: 'Confirmada',
    cardCls: 'bg-[#E9F9F0] border-[#2E9E60] text-[#145932]',
    badgeCls: 'bg-[#E9F9F0] text-[#146B3A] border-[#146B3A]/25',
  },
  completada: {
    label: 'Completada',
    cardCls: 'bg-[#FDE7F0] border-[#C2185B] text-[#6D1B3B]',
    badgeCls: 'bg-[#FDE7F0] text-[#6D1B3B] border-[#F8C8DC]',
  },
  cancelada: {
    label: 'Cancelada',
    cardCls: 'bg-[#F5E6EA] border-[#9E4B63] text-[#7D2B43] opacity-75',
    badgeCls: 'bg-[#F5E6EA] text-[#8C2F4C] border-[#8C2F4C]/25',
  },
};

const IMAGE_PRESETS = [
  {label: 'Promoción Glow', url: BRAND_CONFIG.assets.heroProm},
  {label: 'Novia Soft Glam', url: BRAND_CONFIG.assets.bridalGlam},
  {label: 'Quinceañera Princesa', url: BRAND_CONFIG.assets.quinceanera},
  {label: 'Social Noche', url: BRAND_CONFIG.assets.socialEvening},
  {label: 'Peinado Ondas', url: BRAND_CONFIG.assets.hairstyleWaves},
  {label: 'Estudio & Brochas', url: BRAND_CONFIG.assets.vanityStudio},
];

export const AdminPanel: React.FC<{onExitAdmin: () => void}> = ({
  onExitAdmin,
}) => {
  const {
    services,
    appointments,
    clients,
    settings,
    blockedDates,
    gallery,
    isSupabaseMode,
    createAppointment,
    updateAppointmentStatus,
    rescheduleAppointment,
    upsertService,
    toggleServiceActive,
    deleteService,
    updateSettings,
    addBlockedDate,
    removeBlockedDate,
    upsertGalleryItem,
    deleteGalleryItem,
    resetDemoData,
  } = useBooking();

  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [tab, setTab] = useState<AdminTab>('dashboard');

  // Agenda
  const todayISO = getLimaTodayISO();
  const [agendaMode, setAgendaMode] = useState<'day' | 'week'>('day');
  const [agendaDate, setAgendaDate] = useState(todayISO);

  // Filtros de lista de citas
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'all'>('all');
  const [dateFilter, setDateFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState('all');

  // Modal cita manual
  const [showManualModal, setShowManualModal] = useState(false);
  const [manName, setManName] = useState('');
  const [manWhatsapp, setManWhatsapp] = useState('');
  const [manServiceIds, setManServiceIds] = useState<string[]>([]);
  const [manDate, setManDate] = useState(todayISO);
  const [manTime, setManTime] = useState('10:00');
  const [manLoc, setManLoc] = useState<AppointmentLocation>('estudio');
  const [manAddress, setManAddress] = useState('');
  const [manNotes, setManNotes] = useState('');
  const [manStatus, setManStatus] = useState<AppointmentStatus>('confirmada');
  const [manError, setManError] = useState('');

  // Modal reprogramar desde Admin
  const [reTarget, setReTarget] = useState<Appointment | null>(null);
  const [reDate, setReDate] = useState(todayISO);
  const [reTime, setReTime] = useState('');
  const [reMsg, setReMsg] = useState('');

  // Modal Servicio
  const [editingService, setEditingService] = useState<Partial<Service> | null>(
    null
  );

  // Modal Galería
  const [editingGallery, setEditingGallery] = useState<Partial<GalleryItem> | null>(
    null
  );

  // Clienta seleccionada para ver historial
  const [selectedClientPhone, setSelectedClientPhone] = useState<string | null>(
    null
  );

  // Form configuración local
  const [draftSettings, setDraftSettings] = useState<BusinessSettings>(settings);
  const [newBlockedDate, setNewBlockedDate] = useState('');
  const [newBlockedReason, setNewBlockedReason] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  // Métricas del Dashboard
  const metrics = useMemo(() => {
    const weekEnd = addDaysISO(todayISO, 6);
    const currentMonthPrefix = todayISO.slice(0, 7);

    const todayCount = appointments.filter(
      (a) => a.appointmentDate === todayISO && a.status !== 'cancelada'
    ).length;

    const weekCount = appointments.filter(
      (a) =>
        a.appointmentDate >= todayISO &&
        a.appointmentDate <= weekEnd &&
        a.status !== 'cancelada'
    ).length;

    const pendingCount = appointments.filter(
      (a) => a.status === 'pendiente'
    ).length;

    const monthlyRevenue = appointments
      .filter(
        (a) =>
          a.appointmentDate.startsWith(currentMonthPrefix) &&
          a.status !== 'cancelada'
      )
      .reduce((sum, a) => sum + a.totalPricePen, 0);

    return {todayCount, weekCount, pendingCount, monthlyRevenue};
  }, [appointments, todayISO]);

  // Citas filtradas
  const filteredAppointments = useMemo(() => {
    return appointments
      .filter((a) => {
        if (statusFilter !== 'all' && a.status !== statusFilter) return false;
        if (dateFilter && a.appointmentDate !== dateFilter) return false;
        if (serviceFilter !== 'all' && !a.serviceIds.includes(serviceFilter))
          return false;
        return true;
      })
      .sort((a, b) =>
        `${a.appointmentDate}${a.startTime}`.localeCompare(
          `${b.appointmentDate}${b.startTime}`
        )
      );
  }, [appointments, statusFilter, dateFilter, serviceFilter]);

  const weekDates = useMemo(() => {
    // Generar 7 días empezando desde agendaDate
    return Array.from({length: 7}, (_, i) => addDaysISO(agendaDate, i));
  }, [agendaDate]);

  const reSlots = useMemo(() => {
    if (!reTarget || !reDate) return [];
    return calculateAvailableSlots({
      date: reDate,
      durationMinutes: reTarget.totalDurationMinutes,
      settings,
      appointments,
      blockedDates,
      ignoreAppointmentId: reTarget.id,
    });
  }, [reTarget, reDate, settings, appointments, blockedDates]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === settings.adminPin) {
      setUnlocked(true);
      setPinError('');
      setDraftSettings(settings);
    } else {
      setPinError('PIN incorrecto. Verifica e intenta nuevamente.');
    }
  };

  if (!unlocked) {
    return (
      <div className="min-h-[75dvh] flex items-center justify-center px-4">
        <div className="w-full max-w-sm card-glam p-6 sm:p-8 border border-[#F8C8DC] text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-[#FDE7F0] border border-[#C9A24B] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6 text-[#C2185B]" />
          </div>
          <div>
            <h2 className="font-display text-3xl font-bold text-[#6D1B3B]">
              Panel Administrativo
            </h2>
            <p className="text-xs text-[#6D1B3B]/75 mt-1">
              Ingresa tu PIN de acceso para gestionar citas, servicios y horarios.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-3 text-left">
            <input
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="PIN de acceso"
              className="w-full min-h-[48px] px-4 rounded-xl border border-[#F8C8DC] bg-[#FFFDFB] text-center text-lg tracking-widest text-[#6D1B3B] focus:outline-none focus:ring-2 focus:ring-[#C2185B]"
            />
            {pinError && (
              <p className="text-xs text-[#C2185B] font-medium text-center">
                {pinError}
              </p>
            )}
            <button
              type="submit"
              className="btn-native w-full min-h-[48px] rounded-[20px] bg-[#C2185B] text-white text-sm font-semibold hover:bg-[#AD1457]"
            >
              Ingresar al panel
            </button>
          </form>

          <p className="text-[11px] text-[#6D1B3B]/65">
            PIN demo por defecto: <strong>{BRAND_CONFIG.defaultAdminPin}</strong> (editable en Configuración)
          </p>

          <button
            type="button"
            onClick={onExitAdmin}
            className="btn-native inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2185B] min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al portal de clientas</span>
          </button>
        </div>
      </div>
    );
  }

  const handleSaveManual = async (e: React.FormEvent) => {
    e.preventDefault();
    setManError('');
    const res = await createAppointment({
      clientName: manName,
      clientWhatsapp: manWhatsapp,
      serviceIds: manServiceIds,
      appointmentDate: manDate,
      startTime: manTime,
      locationType: manLoc,
      address: manAddress,
      notes: manNotes,
      source: 'manual',
      status: manStatus,
    });
    if (!res.ok) {
      setManError(res.error);
      return;
    }
    setShowManualModal(false);
    setManName('');
    setManWhatsapp('');
    setManServiceIds([]);
    setManNotes('');
    setManAddress('');
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings(draftSettings);
    setSavedNotice('Configuración guardada correctamente.');
    setTimeout(() => setSavedNotice(''), 3000);
  };

  const clientWhatsAppHref = (apt: Appointment) => {
    const msg = `¡Hola ${apt.clientName}! Te escribimos de ${settings.businessName} sobre tu cita de ${apt.serviceNames} el ${formatDateES(apt.appointmentDate)} a las ${formatTime12h(apt.startTime)} (Código ${apt.bookingCode}).`;
    return buildWhatsAppUrl(apt.clientWhatsapp, msg);
  };

  const ADMIN_TABS: {key: AdminTab; label: string; icon: React.ReactNode}[] = [
    {key: 'dashboard', label: 'Resumen', icon: <Sparkles className="w-4 h-4" />},
    {key: 'agenda', label: 'Agenda', icon: <Calendar className="w-4 h-4" />},
    {key: 'citas', label: 'Citas', icon: <Clock className="w-4 h-4" />},
    {key: 'servicios', label: 'Servicios y Galería', icon: <ImageIcon className="w-4 h-4" />},
    {key: 'clientas', label: 'Clientas', icon: <Users className="w-4 h-4" />},
    {key: 'config', label: 'Configuración', icon: <SettingsIcon className="w-4 h-4" />},
  ];

  return (
    <div className="space-y-6 pb-16">
      {/* Header Admin */}
      <div className="card-glam p-4 sm:p-6 border border-[#F8C8DC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#C9A24B]">
            <span>Panel de Gestión</span>
            <span aria-hidden="true">·</span>
            <span>{isSupabaseMode ? 'Conectado a Supabase' : 'Modo Demo Local'}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#6D1B3B]">
            {settings.businessName}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setManServiceIds(services[0] ? [services[0].id] : []);
              setShowManualModal(true);
            }}
            className="btn-native min-h-[44px] px-4 rounded-xl bg-[#C2185B] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#AD1457]"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva cita manual</span>
          </button>
          <button
            type="button"
            onClick={onExitAdmin}
            className="btn-native min-h-[44px] px-4 rounded-xl border border-[#F8C8DC] text-[#6D1B3B] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#FDE7F0]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Ver sitio público</span>
          </button>
        </div>
      </div>

      {/* Pestañas Admin */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {ADMIN_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`btn-native min-h-[44px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${
              tab === t.key
                ? 'bg-[#6D1B3B] text-white shadow-sm'
                : 'bg-[#FFFDFB] text-[#6D1B3B] border border-[#F8C8DC] hover:bg-[#FDE7F0]'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: DASHBOARD */}
      {tab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card-glam p-5 border border-[#F8C8DC]">
              <p className="text-xs text-[#6D1B3B]/75">Citas de hoy</p>
              <p className="mt-2 text-3xl font-bold text-[#6D1B3B] tabular-nums">
                {metrics.todayCount}
              </p>
            </div>
            <div className="card-glam p-5 border border-[#F8C8DC]">
              <p className="text-xs text-[#6D1B3B]/75">Próximos 7 días</p>
              <p className="mt-2 text-3xl font-bold text-[#6D1B3B] tabular-nums">
                {metrics.weekCount}
              </p>
            </div>
            <div className="card-glam p-5 border border-[#C9A24B]/45">
              <p className="text-xs text-[#8C5B00]">Pendientes por confirmar</p>
              <p className="mt-2 text-3xl font-bold text-[#C2185B] tabular-nums">
                {metrics.pendingCount}
              </p>
            </div>
            <div className="card-glam p-5 border border-[#F8C8DC]">
              <p className="text-xs text-[#6D1B3B]/75">Ingresos est. del mes</p>
              <p className="mt-2 text-3xl font-bold text-[#6D1B3B] tabular-nums">
                {formatPEN(metrics.monthlyRevenue)}
              </p>
            </div>
          </div>

          <div className="card-glam p-5 sm:p-6 border border-[#F8C8DC] space-y-4">
            <div className="flex items-center justify-between">
              <BrushTitle title="Próximas citas por atender" />
              <button
                type="button"
                onClick={() => setTab('citas')}
                className="text-xs font-semibold text-[#C2185B]"
              >
                Ver todas
              </button>
            </div>
            <div className="space-y-3">
              {appointments
                .filter((a) => a.appointmentDate >= todayISO && a.status !== 'cancelada')
                .sort((a, b) =>
                  `${a.appointmentDate}${a.startTime}`.localeCompare(
                    `${b.appointmentDate}${b.startTime}`
                  )
                )
                .slice(0, 5)
                .map((apt) => (
                  <div
                    key={apt.id}
                    className="rounded-2xl bg-[#FDE7F0]/45 p-4 border border-[#F8C8DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-semibold text-[#C9A24B]">
                          {apt.bookingCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${STATUS_STYLE[apt.status].badgeCls}`}
                        >
                          {STATUS_STYLE[apt.status].label}
                        </span>
                      </div>
                      <p className="font-semibold text-sm text-[#6D1B3B] mt-1">
                        {apt.clientName} — {apt.serviceNames}
                      </p>
                      <p className="text-xs text-[#6D1B3B]/75 tabular-nums">
                        {formatShortDateES(apt.appointmentDate)} ·{' '}
                        {formatTime12h(apt.startTime)} · {formatPEN(apt.totalPricePen)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {apt.status === 'pendiente' && (
                        <button
                          type="button"
                          onClick={() =>
                            updateAppointmentStatus(apt.id, 'confirmada')
                          }
                          className="btn-native min-h-[40px] px-3.5 rounded-xl bg-[#146B3A] text-white text-xs font-semibold"
                        >
                          Confirmar
                        </button>
                      )}
                      <a
                        href={clientWhatsAppHref(apt)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-native min-h-[40px] px-3.5 rounded-xl bg-[#FFFDFB] border border-[#F8C8DC] text-[#6D1B3B] text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <MessageCircle className="w-4 h-4 text-[#C2185B]" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: AGENDA DÍA Y SEMANA */}
      {tab === 'agenda' && (
        <div className="card-glam p-5 sm:p-6 border border-[#F8C8DC] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 bg-[#FDE7F0] p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setAgendaMode('day')}
                className={`min-h-[38px] px-4 rounded-lg text-xs font-semibold ${
                  agendaMode === 'day'
                    ? 'bg-[#C2185B] text-white'
                    : 'text-[#6D1B3B]'
                }`}
              >
                Vista Día
              </button>
              <button
                type="button"
                onClick={() => setAgendaMode('week')}
                className={`min-h-[38px] px-4 rounded-lg text-xs font-semibold ${
                  agendaMode === 'week'
                    ? 'bg-[#C2185B] text-white'
                    : 'text-[#6D1B3B]'
                }`}
              >
                Vista Semana
              </button>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="date"
                value={agendaDate}
                onChange={(e) => setAgendaDate(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl border border-[#F8C8DC] bg-[#FFFDFB] text-xs font-medium text-[#6D1B3B]"
              />
              <button
                type="button"
                onClick={() => setAgendaDate(todayISO)}
                className="btn-native min-h-[42px] px-3 rounded-xl bg-[#FDE7F0] text-xs font-semibold text-[#6D1B3B]"
              >
                Hoy
              </button>
            </div>
          </div>

          {agendaMode === 'day' ? (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-[#6D1B3B]">
                {formatDateES(agendaDate)}
              </p>
              {appointments.filter((a) => a.appointmentDate === agendaDate).length ===
              0 ? (
                <p className="text-sm text-[#6D1B3B]/70 py-8 text-center bg-[#FDE7F0]/35 rounded-2xl">
                  No hay citas programadas para este día.
                </p>
              ) : (
                appointments
                  .filter((a) => a.appointmentDate === agendaDate)
                  .sort((a, b) => a.startTime.localeCompare(b.startTime))
                  .map((apt) => (
                    <div
                      key={apt.id}
                      className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${STATUS_STYLE[apt.status].cardCls}`}
                    >
                      <div>
                        <p className="text-xs font-bold tabular-nums">
                          {formatTime12h(apt.startTime)} — {formatTime12h(apt.endTime)} ·{' '}
                          {STATUS_STYLE[apt.status].label}
                        </p>
                        <p className="font-semibold text-base mt-0.5">
                          {apt.clientName}
                        </p>
                        <p className="text-xs opacity-90">{apt.serviceNames}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <a
                          href={clientWhatsAppHref(apt)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[40px] px-3 rounded-xl bg-white/80 text-[#6D1B3B] text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Chat</span>
                        </a>
                      </div>
                    </div>
                  ))
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
              {weekDates.map((d) => {
                const dayApts = appointments
                  .filter((a) => a.appointmentDate === d)
                  .sort((a, b) => a.startTime.localeCompare(b.startTime));
                const dayKey = getWeekdayKey(d);
                return (
                  <div
                    key={d}
                    className="rounded-2xl bg-[#FDE7F0]/45 border border-[#F8C8DC] p-3 space-y-2"
                  >
                    <div className="border-b border-[#F8C8DC] pb-1.5">
                      <p className="text-xs font-bold text-[#6D1B3B]">
                        {WEEKDAY_LABELS_ES[dayKey]}
                      </p>
                      <p className="text-[11px] text-[#6D1B3B]/75 tabular-nums">
                        {formatShortDateES(d)}
                      </p>
                    </div>
                    {dayApts.length === 0 ? (
                      <p className="text-[11px] text-[#6D1B3B]/50 py-2">Libre</p>
                    ) : (
                      dayApts.map((apt) => (
                        <div
                          key={apt.id}
                          className={`rounded-xl border p-2 text-[11px] space-y-0.5 ${STATUS_STYLE[apt.status].cardCls}`}
                        >
                          <p className="font-bold tabular-nums">
                            {formatTime12h(apt.startTime)}
                          </p>
                          <p className="font-semibold truncate">{apt.clientName}</p>
                          <p className="truncate opacity-85">{apt.serviceNames}</p>
                          <p className="font-medium">
                            {STATUS_STYLE[apt.status].label}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: LISTA DE CITAS CON FILTROS */}
      {tab === 'citas' && (
        <div className="space-y-4">
          <div className="card-glam p-4 border border-[#F8C8DC] grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as AppointmentStatus | 'all')
              }
              className="min-h-[44px] px-3 rounded-xl border border-[#F8C8DC] bg-[#FFFDFB] text-xs font-medium text-[#6D1B3B]"
            >
              <option value="all">Todos los estados</option>
              <option value="pendiente">Pendiente</option>
              <option value="confirmada">Confirmada</option>
              <option value="completada">Completada</option>
              <option value="cancelada">Cancelada</option>
            </select>

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="min-h-[44px] px-3 rounded-xl border border-[#F8C8DC] bg-[#FFFDFB] text-xs font-medium text-[#6D1B3B]"
            />

            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="min-h-[44px] px-3 rounded-xl border border-[#F8C8DC] bg-[#FFFDFB] text-xs font-medium text-[#6D1B3B]"
            >
              <option value="all">Todos los servicios</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter('')}
              className="text-xs font-semibold text-[#C2185B]"
            >
              Limpiar filtro de fecha ({dateFilter})
            </button>
          )}

          <div className="space-y-3">
            {filteredAppointments.length === 0 ? (
              <div className="card-glam p-8 text-center text-sm text-[#6D1B3B]/75">
                No hay citas que coincidan con los filtros seleccionados.
              </div>
            ) : (
              filteredAppointments.map((apt) => (
                <article
                  key={apt.id}
                  className="card-glam p-5 border border-[#F8C8DC] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-[#C9A24B] tabular-nums">
                        {apt.bookingCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#6D1B3B]/70">
                        {apt.source === 'manual' ? 'Registro manual' : 'Reserva web'}
                      </span>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold border ${STATUS_STYLE[apt.status].badgeCls}`}
                    >
                      {STATUS_STYLE[apt.status].label}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#6D1B3B]">
                    <div>
                      <p className="text-sm font-bold">{apt.clientName}</p>
                      <p className="tabular-nums text-[#6D1B3B]/80">
                        WhatsApp: +51 {apt.clientWhatsapp}
                      </p>
                      <p className="mt-1 font-medium">{apt.serviceNames}</p>
                    </div>
                    <div className="sm:text-right">
                      <p className="font-semibold">{formatDateES(apt.appointmentDate)}</p>
                      <p className="tabular-nums">
                        {formatTime12h(apt.startTime)} - {formatTime12h(apt.endTime)} (
                        {apt.totalDurationMinutes} min)
                      </p>
                      <p className="mt-1 font-bold text-[#C2185B] text-sm tabular-nums">
                        {formatPEN(apt.totalPricePen)}
                      </p>
                    </div>
                  </div>

                  {(apt.address || apt.notes) && (
                    <div className="rounded-xl bg-[#FDE7F0]/55 px-3.5 py-2.5 text-xs text-[#6D1B3B]/85 space-y-0.5">
                      {apt.address && (
                        <p>
                          <strong>Dirección:</strong> {apt.address}
                        </p>
                      )}
                      {apt.notes && (
                        <p>
                          <strong>Nota:</strong> {apt.notes}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="pt-2 border-t border-[#F8C8DC] flex flex-wrap items-center gap-2">
                    {apt.status !== 'confirmada' && apt.status !== 'completada' && (
                      <button
                        type="button"
                        onClick={() => updateAppointmentStatus(apt.id, 'confirmada')}
                        className="btn-native min-h-[40px] px-3 rounded-xl bg-[#146B3A] text-white text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Confirmar</span>
                      </button>
                    )}
                    {apt.status !== 'completada' && apt.status !== 'cancelada' && (
                      <button
                        type="button"
                        onClick={() => updateAppointmentStatus(apt.id, 'completada')}
                        className="btn-native min-h-[40px] px-3 rounded-xl bg-[#6D1B3B] text-white text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#E5C573]" />
                        <span>Completar</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setReTarget(apt);
                        setReDate(apt.appointmentDate);
                        setReTime('');
                        setReMsg('');
                      }}
                      className="btn-native min-h-[40px] px-3 rounded-xl bg-[#FDE7F0] text-[#6D1B3B] text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <CalendarClock className="w-3.5 h-3.5" />
                      <span>Reprogramar</span>
                    </button>
                    {apt.status !== 'cancelada' && (
                      <button
                        type="button"
                        onClick={() => updateAppointmentStatus(apt.id, 'cancelada')}
                        className="btn-native min-h-[40px] px-3 rounded-xl border border-[#F8C8DC] text-[#8C2F4C] text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancelar</span>
                      </button>
                    )}
                    <a
                      href={clientWhatsAppHref(apt)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-native min-h-[40px] px-3 rounded-xl border border-[#C9A24B]/50 bg-[#FFFDFB] text-[#6D1B3B] text-xs font-semibold inline-flex items-center gap-1 ml-auto"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#C2185B]" />
                      <span>Escribir WhatsApp</span>
                    </a>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: SERVICIOS Y GALERÍA */}
      {tab === 'servicios' && (
        <div className="space-y-8">
          <div className="card-glam p-5 sm:p-6 border border-[#F8C8DC] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <BrushTitle title="Gestión de Servicios" />
              <button
                type="button"
                onClick={() =>
                  setEditingService({
                    name: '',
                    description: '',
                    category: 'promocion',
                    durationMinutes: 60,
                    pricePen: 100,
                    imageUrl: BRAND_CONFIG.assets.heroProm,
                    featured: false,
                    isActive: true,
                    sortOrder: services.length + 1,
                  })
                }
                className="btn-native min-h-[44px] px-4 rounded-xl bg-[#C2185B] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Nuevo servicio</span>
              </button>
            </div>

            <div className="space-y-3">
              {services.map((srv) => (
                <div
                  key={srv.id}
                  className="rounded-2xl border border-[#F8C8DC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFFDFB]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={srv.imageUrl}
                      alt={srv.name}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#FDE7F0]"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-sm text-[#6D1B3B] truncate">
                          {srv.name}
                        </h3>
                        <span className="text-[11px] font-semibold text-[#6D1B3B]/70">
                          ({srv.isActive ? 'Activo' : 'Inactivo'})
                        </span>
                      </div>
                      <p className="text-xs text-[#6D1B3B]/75 tabular-nums mt-0.5">
                        {srv.durationMinutes} min · {formatPEN(srv.pricePen)} ·{' '}
                        {srv.category}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleServiceActive(srv.id)}
                      className={`btn-native min-h-[40px] px-3 rounded-xl text-xs font-semibold ${
                        srv.isActive
                          ? 'bg-[#E9F9F0] text-[#146B3A]'
                          : 'bg-[#FDE7F0] text-[#6D1B3B]'
                      }`}
                    >
                      {srv.isActive ? 'Desactivar' : 'Activar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingService(srv)}
                      className="btn-native min-h-[40px] px-3 rounded-xl border border-[#F8C8DC] text-[#6D1B3B] text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Editar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteService(srv.id)}
                      className="btn-native min-h-[40px] min-w-[40px] rounded-xl border border-[#F8C8DC] text-[#C2185B] flex items-center justify-center"
                      aria-label={`Eliminar ${srv.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Galería editable */}
          <div className="card-glam p-5 sm:p-6 border border-[#F8C8DC] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <BrushTitle
                title="Galería de Looks del Portal"
                subtitle="Edita las fotos e inspiraciones visibles en el inicio"
              />
              <button
                type="button"
                onClick={() =>
                  setEditingGallery({
                    title: '',
                    occasion: 'Promoción',
                    description: '',
                    imageUrl: BRAND_CONFIG.assets.heroProm,
                    sortOrder: gallery.length + 1,
                  })
                }
                className="btn-native min-h-[44px] px-4 rounded-xl bg-[#6D1B3B] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Agregar look</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {gallery.map((g) => (
                <div
                  key={g.id}
                  className="rounded-2xl border border-[#F8C8DC] overflow-hidden bg-[#FFFDFB] flex flex-col justify-between"
                >
                  <div>
                    <img
                      src={g.imageUrl}
                      alt={g.title}
                      className="w-full h-40 object-cover"
                    />
                    <div className="p-3.5">
                      <p className="text-[11px] font-semibold text-[#C9A24B]">
                        {g.occasion}
                      </p>
                      <p className="font-semibold text-sm text-[#6D1B3B]">
                        {g.title}
                      </p>
                    </div>
                  </div>
                  <div className="px-3.5 pb-3.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingGallery(g)}
                      className="btn-native flex-1 min-h-[38px] rounded-xl bg-[#FDE7F0] text-[#6D1B3B] text-xs font-semibold"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteGalleryItem(g.id)}
                      className="btn-native min-h-[38px] min-w-[38px] rounded-xl border border-[#F8C8DC] text-[#C2185B] flex items-center justify-center"
                      aria-label={`Eliminar ${g.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: CLIENTAS E HISTORIAL */}
      {tab === 'clientas' && (
        <div className="card-glam p-5 sm:p-6 border border-[#F8C8DC] space-y-4">
          <BrushTitle
            title="Directorio de Clientas"
            subtitle="Historial de citas y consumo por clienta"
          />

          <div className="space-y-3">
            {clients.map((cli) => {
              const cliApts = appointments.filter(
                (a) => a.clientWhatsapp === cli.whatsapp
              );
              const totalSpent = cliApts
                .filter((a) => a.status !== 'cancelada')
                .reduce((sum, a) => sum + a.totalPricePen, 0);
              const expanded = selectedClientPhone === cli.whatsapp;

              return (
                <div
                  key={cli.id}
                  className="rounded-2xl border border-[#F8C8DC] p-4 bg-[#FFFDFB] space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm text-[#6D1B3B]">
                        {cli.fullName}
                      </p>
                      <p className="text-xs text-[#6D1B3B]/75 tabular-nums">
                        +51 {cli.whatsapp} · {cliApts.length} citas · Total:{' '}
                        <strong className="text-[#C2185B]">
                          {formatPEN(totalSpent)}
                        </strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedClientPhone(expanded ? null : cli.whatsapp)
                      }
                      className="btn-native min-h-[40px] px-4 rounded-xl bg-[#FDE7F0] text-[#6D1B3B] text-xs font-semibold"
                    >
                      {expanded ? 'Ocultar historial' : 'Ver historial'}
                    </button>
                  </div>

                  {expanded && (
                    <div className="pt-2 border-t border-[#F8C8DC] space-y-2">
                      {cliApts.length === 0 ? (
                        <p className="text-xs text-[#6D1B3B]/70">
                          Sin citas registradas.
                        </p>
                      ) : (
                        cliApts.map((a) => (
                          <div
                            key={a.id}
                            className="text-xs flex flex-wrap justify-between gap-2 bg-[#FDE7F0]/45 p-2.5 rounded-xl"
                          >
                            <span>
                              <strong>{formatShortDateES(a.appointmentDate)}</strong> ·{' '}
                              {a.serviceNames}
                            </span>
                            <span className="tabular-nums font-semibold">
                              {STATUS_STYLE[a.status].label} ·{' '}
                              {formatPEN(a.totalPricePen)}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 6: CONFIGURACIÓN */}
      {tab === 'config' && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          <div className="card-glam p-5 sm:p-6 border border-[#F8C8DC] space-y-4">
            <BrushTitle title="Datos del Negocio y Acceso" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#6D1B3B] mb-1">
                  Nombre del negocio
                </label>
                <input
                  type="text"
                  value={draftSettings.businessName}
                  onChange={(e) =>
                    setDraftSettings({...draftSettings, businessName: e.target.value})
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#F8C8DC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6D1B3B] mb-1">
                  WhatsApp del negocio (9 dígitos Perú)
                </label>
                <input
                  type="tel"
                  maxLength={9}
                  value={draftSettings.businessWhatsapp}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      businessWhatsapp: e.target.value.replace(/\D/g, '').slice(0, 9),
                    })
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#F8C8DC] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6D1B3B] mb-1">
                  Dirección del estudio
                </label>
                <input
                  type="text"
                  value={draftSettings.studioAddress}
                  onChange={(e) =>
                    setDraftSettings({...draftSettings, studioAddress: e.target.value})
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#F8C8DC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6D1B3B] mb-1">
                  PIN de administrador
                </label>
                <input
                  type="text"
                  value={draftSettings.adminPin}
                  onChange={(e) =>
                    setDraftSettings({...draftSettings, adminPin: e.target.value})
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#F8C8DC] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6D1B3B] mb-1">
                  Descanso entre citas (minutos)
                </label>
                <select
                  value={draftSettings.bufferMinutes}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      bufferMinutes: Number(e.target.value),
                    })
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#F8C8DC] text-sm"
                >
                  {[0, 10, 15, 20, 30, 45, 60].map((m) => (
                    <option key={m} value={m}>
                      {m} minutos
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="card-glam p-5 sm:p-6 border border-[#F8C8DC] space-y-4">
            <BrushTitle title="Horario de Atención Semanal" />
            <div className="space-y-2.5">
              {WEEKDAYS_ORDER.map((day) => {
                const sch = draftSettings.weeklySchedule[day];
                return (
                  <div
                    key={day}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FDE7F0]/45 px-4 py-2.5 border border-[#F8C8DC]"
                  >
                    <label className="flex items-center gap-2.5 text-sm font-medium text-[#6D1B3B] min-w-[130px]">
                      <input
                        type="checkbox"
                        checked={sch.enabled}
                        onChange={(e) =>
                          setDraftSettings({
                            ...draftSettings,
                            weeklySchedule: {
                              ...draftSettings.weeklySchedule,
                              [day]: {...sch, enabled: e.target.checked},
                            },
                          })
                        }
                        className="w-4 h-4 accent-[#C2185B]"
                      />
                      <span>{WEEKDAY_LABELS_ES[day]}</span>
                    </label>
                    {sch.enabled ? (
                      <div className="flex items-center gap-2 text-xs">
                        <input
                          type="time"
                          value={sch.open}
                          onChange={(e) =>
                            setDraftSettings({
                              ...draftSettings,
                              weeklySchedule: {
                                ...draftSettings.weeklySchedule,
                                [day]: {...sch, open: e.target.value},
                              },
                            })
                          }
                          className="min-h-[38px] px-2.5 rounded-lg border border-[#F8C8DC] bg-white"
                        />
                        <span>a</span>
                        <input
                          type="time"
                          value={sch.close}
                          onChange={(e) =>
                            setDraftSettings({
                              ...draftSettings,
                              weeklySchedule: {
                                ...draftSettings.weeklySchedule,
                                [day]: {...sch, close: e.target.value},
                              },
                            })
                          }
                          className="min-h-[38px] px-2.5 rounded-lg border border-[#F8C8DC] bg-white"
                        />
                      </div>
                    ) : (
                      <span className="text-xs text-[#6D1B3B]/60">Cerrado</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card-glam p-5 sm:p-6 border border-[#F8C8DC] space-y-4">
            <BrushTitle title="Anticipo Opcional (Yape / Plin)" />
            <label className="flex items-center gap-2.5 text-sm font-medium text-[#6D1B3B]">
              <input
                type="checkbox"
                checked={draftSettings.depositEnabled}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    depositEnabled: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-[#C2185B]"
              />
              <span>Mostrar solicitud de adelanto al reservar</span>
            </label>
            {draftSettings.depositEnabled && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#6D1B3B] mb-1">
                    Monto de adelanto (S/)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={draftSettings.depositAmountPen}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        depositAmountPen: Number(e.target.value),
                      })
                    }
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#F8C8DC] text-sm tabular-nums"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#6D1B3B] mb-1">
                    Texto e instrucciones Yape / Plin
                  </label>
                  <input
                    type="text"
                    value={draftSettings.depositInstructions}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        depositInstructions: e.target.value,
                      })
                    }
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#F8C8DC] text-sm"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="card-glam p-5 sm:p-6 border border-[#F8C8DC] space-y-4">
            <BrushTitle title="Días Bloqueados y Feriados" />
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                type="date"
                value={newBlockedDate}
                onChange={(e) => setNewBlockedDate(e.target.value)}
                className="min-h-[44px] px-3 rounded-xl border border-[#F8C8DC] text-xs"
              />
              <input
                type="text"
                value={newBlockedReason}
                onChange={(e) => setNewBlockedReason(e.target.value)}
                placeholder="Motivo (ej. Feriado / Evento)"
                className="flex-1 min-w-[180px] min-h-[44px] px-3 rounded-xl border border-[#F8C8DC] text-xs"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!newBlockedDate) return;
                  await addBlockedDate(newBlockedDate, newBlockedReason);
                  setNewBlockedDate('');
                  setNewBlockedReason('');
                }}
                className="btn-native min-h-[44px] px-4 rounded-xl bg-[#6D1B3B] text-white text-xs font-semibold"
              >
                Bloquear fecha
              </button>
            </div>
            <div className="space-y-2">
              {blockedDates.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#FDE7F0]/55 px-3.5 py-2 text-xs"
                >
                  <span>
                    <strong>{formatDateES(b.blockedDate)}</strong> — {b.reason}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeBlockedDate(b.id)}
                    className="text-[#C2185B] font-semibold min-h-[36px] px-2"
                  >
                    Quitar
                  </button>
                </div>
              ))}
            </div>
          </div>

          {savedNotice && (
            <div className="rounded-xl bg-[#E9F9F0] border border-[#146B3A]/25 px-4 py-3 text-xs font-semibold text-[#146B3A]">
              {savedNotice}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={resetDemoData}
              className="btn-native min-h-[44px] px-4 rounded-xl border border-[#F8C8DC] text-xs font-semibold text-[#6D1B3B] inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restaurar datos demo</span>
            </button>
            <button
              type="submit"
              className="btn-native min-h-[48px] px-7 rounded-[20px] bg-[#C2185B] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-md hover:bg-[#AD1457]"
            >
              <Save className="w-4 h-4" />
              <span>Guardar configuración</span>
            </button>
          </div>
        </form>
      )}

      {/* MODAL CREAR CITA MANUAL */}
      {showManualModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#380B1D]/60 backdrop-blur-sm sm:p-4"
          onClick={() => setShowManualModal(false)}
        >
          <form
            onSubmit={handleSaveManual}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-t-[24px] sm:rounded-[20px] bg-[#FFFDFB] p-6 space-y-4 shadow-2xl max-h-[90dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-bold text-[#6D1B3B]">
                Registrar cita manual
              </h3>
              <button
                type="button"
                onClick={() => setShowManualModal(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={manName}
                onChange={(e) => setManName(e.target.value)}
                placeholder="Nombre de la clienta *"
                className="min-h-[44px] px-3.5 rounded-xl border border-[#F8C8DC] text-sm"
              />
              <input
                type="tel"
                required
                maxLength={9}
                value={manWhatsapp}
                onChange={(e) =>
                  setManWhatsapp(e.target.value.replace(/\D/g, '').slice(0, 9))
                }
                placeholder="WhatsApp (9 dígitos) *"
                className="min-h-[44px] px-3.5 rounded-xl border border-[#F8C8DC] text-sm tabular-nums"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-[#6D1B3B] mb-1.5">
                Servicios *
              </p>
              <div className="flex flex-wrap gap-2">
                {services.map((s) => {
                  const picked = manServiceIds.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        setManServiceIds((prev) =>
                          prev.includes(s.id)
                            ? prev.filter((i) => i !== s.id)
                            : [...prev, s.id]
                        )
                      }
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                        picked
                          ? 'bg-[#C2185B] text-white border-[#C2185B]'
                          : 'bg-[#FDE7F0]/50 text-[#6D1B3B] border-[#F8C8DC]'
                      }`}
                    >
                      {s.name} ({formatPEN(s.pricePen)})
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <input
                type="date"
                required
                value={manDate}
                onChange={(e) => setManDate(e.target.value)}
                className="min-h-[44px] px-3 rounded-xl border border-[#F8C8DC] text-xs"
              />
              <input
                type="time"
                required
                value={manTime}
                onChange={(e) => setManTime(e.target.value)}
                className="min-h-[44px] px-3 rounded-xl border border-[#F8C8DC] text-xs"
              />
              <select
                value={manStatus}
                onChange={(e) => setManStatus(e.target.value as AppointmentStatus)}
                className="min-h-[44px] px-2.5 rounded-xl border border-[#F8C8DC] text-xs"
              >
                <option value="confirmada">Confirmada</option>
                <option value="pendiente">Pendiente</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={manLoc}
                onChange={(e) => setManLoc(e.target.value as AppointmentLocation)}
                className="min-h-[44px] px-3 rounded-xl border border-[#F8C8DC] text-xs"
              >
                <option value="estudio">En el estudio</option>
                <option value="domicilio">A domicilio</option>
              </select>
              {manLoc === 'domicilio' && (
                <input
                  type="text"
                  value={manAddress}
                  onChange={(e) => setManAddress(e.target.value)}
                  placeholder="Dirección exacta *"
                  className="min-h-[44px] px-3 rounded-xl border border-[#F8C8DC] text-xs"
                />
              )}
            </div>

            <input
              type="text"
              value={manNotes}
              onChange={(e) => setManNotes(e.target.value)}
              placeholder="Nota adicional (opcional)"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#F8C8DC] text-xs"
            />

            {manError && (
              <p className="text-xs text-[#C2185B] font-medium">{manError}</p>
            )}

            <button
              type="submit"
              className="btn-native w-full min-h-[48px] rounded-[20px] bg-[#C2185B] text-white text-sm font-semibold"
            >
              Guardar cita
            </button>
          </form>
        </div>
      )}

      {/* MODAL REPROGRAMAR ADMIN */}
      {reTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#380B1D]/60 p-4"
          onClick={() => setReTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[20px] bg-[#FFFDFB] p-6 space-y-4 shadow-2xl"
          >
            <h3 className="font-display text-2xl font-bold text-[#6D1B3B]">
              Reprogramar: {reTarget.clientName}
            </h3>
            <input
              type="date"
              value={reDate}
              onChange={(e) => {
                setReDate(e.target.value);
                setReTime('');
              }}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#F8C8DC] text-sm"
            />
            <div className="grid grid-cols-3 gap-2">
              {reSlots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setReTime(slot)}
                  className={`min-h-[40px] rounded-xl text-xs font-semibold tabular-nums ${
                    reTime === slot
                      ? 'bg-[#C2185B] text-white'
                      : 'bg-[#FDE7F0] text-[#6D1B3B]'
                  }`}
                >
                  {formatTime12h(slot)}
                </button>
              ))}
            </div>
            {reMsg && <p className="text-xs text-[#C2185B]">{reMsg}</p>}
            <button
              type="button"
              disabled={!reTime}
              onClick={async () => {
                const res = await rescheduleAppointment(reTarget.id, reDate, reTime);
                if (!res.ok) setReMsg(res.error);
                else setReTarget(null);
              }}
              className="btn-native w-full min-h-[46px] rounded-xl bg-[#C2185B] text-white text-sm font-semibold disabled:opacity-45"
            >
              Confirmar cambio
            </button>
          </div>
        </div>
      )}

      {/* MODAL EDITAR/CREAR SERVICIO */}
      {editingService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#380B1D]/60 p-4"
          onClick={() => setEditingService(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              await upsertService({
                id: editingService.id,
                name: editingService.name || 'Servicio',
                description: editingService.description || '',
                category: (editingService.category as ServiceCategory) || 'promocion',
                durationMinutes: Number(editingService.durationMinutes) || 60,
                pricePen: Number(editingService.pricePen) || 80,
                imageUrl: editingService.imageUrl || BRAND_CONFIG.assets.heroProm,
                featured: Boolean(editingService.featured),
                isActive: editingService.isActive ?? true,
                sortOrder: editingService.sortOrder ?? services.length + 1,
              });
              setEditingService(null);
            }}
            className="w-full max-w-md rounded-[20px] bg-[#FFFDFB] p-6 space-y-3.5 shadow-2xl max-h-[90dvh] overflow-y-auto"
          >
            <h3 className="font-display text-2xl font-bold text-[#6D1B3B]">
              {editingService.id ? 'Editar servicio' : 'Nuevo servicio'}
            </h3>
            <input
              type="text"
              required
              value={editingService.name || ''}
              onChange={(e) =>
                setEditingService({...editingService, name: e.target.value})
              }
              placeholder="Nombre del servicio"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#F8C8DC] text-sm"
            />
            <textarea
              rows={3}
              value={editingService.description || ''}
              onChange={(e) =>
                setEditingService({...editingService, description: e.target.value})
              }
              placeholder="Descripción"
              className="w-full p-3 rounded-xl border border-[#F8C8DC] text-sm"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={editingService.category || 'promocion'}
                onChange={(e) =>
                  setEditingService({
                    ...editingService,
                    category: e.target.value as ServiceCategory,
                  })
                }
                className="min-h-[44px] px-2 rounded-xl border border-[#F8C8DC] text-xs"
              >
                <option value="promocion">Promoción</option>
                <option value="quinceaneras">Quinceañeras</option>
                <option value="novias">Novias</option>
                <option value="eventos">Social</option>
                <option value="peinado">Peinado</option>
              </select>
              <input
                type="number"
                min={15}
                step={15}
                value={editingService.durationMinutes || 60}
                onChange={(e) =>
                  setEditingService({
                    ...editingService,
                    durationMinutes: Number(e.target.value),
                  })
                }
                placeholder="Minutos"
                className="min-h-[44px] px-3 rounded-xl border border-[#F8C8DC] text-xs tabular-nums"
              />
              <input
                type="number"
                min={0}
                value={editingService.pricePen || 0}
                onChange={(e) =>
                  setEditingService({
                    ...editingService,
                    pricePen: Number(e.target.value),
                  })
                }
                placeholder="Precio S/"
                className="min-h-[44px] px-3 rounded-xl border border-[#F8C8DC] text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6D1B3B] mb-1">
                Imagen del catálogo
              </label>
              <select
                value={editingService.imageUrl || BRAND_CONFIG.assets.heroProm}
                onChange={(e) =>
                  setEditingService({...editingService, imageUrl: e.target.value})
                }
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#F8C8DC] text-xs"
              >
                {IMAGE_PRESETS.map((p) => (
                  <option key={p.url} value={p.url}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-2 text-xs text-[#6D1B3B]">
              <input
                type="checkbox"
                checked={Boolean(editingService.featured)}
                onChange={(e) =>
                  setEditingService({...editingService, featured: e.target.checked})
                }
                className="accent-[#C2185B]"
              />
              <span>Destacar en el carrusel principal del portal</span>
            </label>
            <button
              type="submit"
              className="btn-native w-full min-h-[46px] rounded-xl bg-[#C2185B] text-white text-sm font-semibold"
            >
              Guardar servicio
            </button>
          </form>
        </div>
      )}

      {/* MODAL EDITAR GALERÍA */}
      {editingGallery && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#380B1D]/60 p-4"
          onClick={() => setEditingGallery(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              await upsertGalleryItem({
                id: editingGallery.id,
                title: editingGallery.title || 'Look de Estudio',
                occasion: editingGallery.occasion || 'Promoción',
                description: editingGallery.description || '',
                imageUrl: editingGallery.imageUrl || BRAND_CONFIG.assets.heroProm,
                sortOrder: editingGallery.sortOrder ?? gallery.length + 1,
              });
              setEditingGallery(null);
            }}
            className="w-full max-w-md rounded-[20px] bg-[#FFFDFB] p-6 space-y-3.5 shadow-2xl"
          >
            <h3 className="font-display text-2xl font-bold text-[#6D1B3B]">
              {editingGallery.id ? 'Editar foto de galería' : 'Nueva foto en galería'}
            </h3>
            <input
              type="text"
              required
              value={editingGallery.title || ''}
              onChange={(e) =>
                setEditingGallery({...editingGallery, title: e.target.value})
              }
              placeholder="Título del look"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#F8C8DC] text-sm"
            />
            <input
              type="text"
              required
              value={editingGallery.occasion || ''}
              onChange={(e) =>
                setEditingGallery({...editingGallery, occasion: e.target.value})
              }
              placeholder="Ocasión (ej. Quinceañera, Novia)"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#F8C8DC] text-sm"
            />
            <input
              type="text"
              value={editingGallery.description || ''}
              onChange={(e) =>
                setEditingGallery({...editingGallery, description: e.target.value})
              }
              placeholder="Descripción breve"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#F8C8DC] text-sm"
            />
            <select
              value={editingGallery.imageUrl || BRAND_CONFIG.assets.heroProm}
              onChange={(e) =>
                setEditingGallery({...editingGallery, imageUrl: e.target.value})
              }
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#F8C8DC] text-xs"
            >
              {IMAGE_PRESETS.map((p) => (
                <option key={p.url} value={p.url}>
                  {p.label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="btn-native w-full min-h-[46px] rounded-xl bg-[#C2185B] text-white text-sm font-semibold"
            >
              Guardar en galería
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
