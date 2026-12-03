import React, {createContext, useCallback, useContext, useEffect, useState} from 'react';
import {
  createInitialAppointments,
  createInitialBlockedDates,
  createInitialClients,
  INITIAL_GALLERY,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
} from '../data/demoData';
import {isSupabaseConfigured, supabase} from '../lib/supabase';
import {
  Appointment,
  AppointmentLocation,
  AppointmentStatus,
  BlockedDate,
  BusinessSettings,
  Client,
  GalleryItem,
  Service,
} from '../types/booking';
import {
  calculateAvailableSlots,
  getLimaTodayISO,
  isValidPeruvianWhatsApp,
  minutesToTime,
  normalizePeruvianWhatsApp,
  timeToMinutes,
} from '../utils/limaTime';

const STORAGE_KEY = 'fernanda_pwa_store_v2';

interface StoredState {
  services: Service[];
  appointments: Appointment[];
  clients: Client[];
  settings: BusinessSettings;
  blockedDates: BlockedDate[];
  gallery: GalleryItem[];
  lastSyncedAt: string;
}

export interface CreateAppointmentInput {
  clientName: string;
  clientWhatsapp: string;
  serviceIds: string[];
  appointmentDate: string;
  startTime: string;
  locationType: AppointmentLocation;
  address: string;
  notes: string;
  source?: 'web' | 'manual';
  status?: AppointmentStatus;
}

interface BookingContextValue {
  services: Service[];
  appointments: Appointment[];
  clients: Client[];
  settings: BusinessSettings;
  blockedDates: BlockedDate[];
  gallery: GalleryItem[];
  isLoading: boolean;
  isSupabaseMode: boolean;
  lastSyncedAt: string;
  createAppointment: (
    input: CreateAppointmentInput
  ) => Promise<{ok: true; appointment: Appointment} | {ok: false; error: string}>;
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => Promise<void>;
  rescheduleAppointment: (
    id: string,
    newDate: string,
    newStartTime: string
  ) => Promise<{ok: true} | {ok: false; error: string}>;
  upsertService: (service: Omit<Service, 'id'> & {id?: string}) => Promise<void>;
  toggleServiceActive: (id: string) => Promise<void>;
  deleteService: (id: string) => Promise<void>;
  updateSettings: (next: BusinessSettings) => Promise<void>;
  addBlockedDate: (blockedDate: string, reason: string) => Promise<void>;
  removeBlockedDate: (id: string) => Promise<void>;
  upsertGalleryItem: (item: Omit<GalleryItem, 'id'> & {id?: string}) => Promise<void>;
  deleteGalleryItem: (id: string) => Promise<void>;
  resetDemoData: () => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

function loadLocalStore(): StoredState {
  try {
    localStorage.removeItem('glam_peru_pwa_store_v1');
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredState;
      if (parsed && Array.isArray(parsed.services) && parsed.settings) {
        if (
          parsed.settings.businessName === '[NOMBRE DEL NEGOCIO]' ||
          parsed.settings.businessName === 'Atelier Rosé' ||
          parsed.settings.businessName === 'Valentina'
        ) {
          parsed.settings.businessName = INITIAL_SETTINGS.businessName;
          parsed.settings.depositInstructions = parsed.settings.depositInstructions
            .replace('[NOMBRE DEL NEGOCIO]', INITIAL_SETTINGS.businessName)
            .replace('Atelier Rosé', INITIAL_SETTINGS.businessName)
            .replace('Valentina', INITIAL_SETTINGS.businessName);
        }
        if (parsed.settings.businessWhatsapp === '999888777') {
          parsed.settings.businessWhatsapp = INITIAL_SETTINGS.businessWhatsapp;
          parsed.settings.depositInstructions = parsed.settings.depositInstructions.replace(
            '999 888 777',
            '994 982 211'
          );
        }
        if (
          parsed.services.some(
            (s) => s.id === 'srv-peinado' || s.id === 'srv-combo'
          )
        ) {
          parsed.services = INITIAL_SERVICES;
          parsed.gallery = INITIAL_GALLERY;
          parsed.appointments = createInitialAppointments();
          if (parsed.settings.depositAmountPen === 40) {
            parsed.settings.depositAmountPen = INITIAL_SETTINGS.depositAmountPen;
          }
        }
        return parsed;
      }
    }
  } catch {
    // Si localStorage falla o está corrupto, usamos datos iniciales
  }
  return {
    services: INITIAL_SERVICES,
    appointments: createInitialAppointments(),
    clients: createInitialClients(),
    settings: INITIAL_SETTINGS,
    blockedDates: createInitialBlockedDates(),
    gallery: INITIAL_GALLERY,
    lastSyncedAt: new Date().toISOString(),
  };
}

function saveLocalStore(state: StoredState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignorar error de cuota en navegación privada
  }
}

export const BookingProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [state, setState] = useState<StoredState>(() => loadLocalStore());
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);

  const persist = useCallback((updater: (prev: StoredState) => StoredState) => {
    setState((prev) => {
      const next = {
        ...updater(prev),
        lastSyncedAt: new Date().toISOString(),
      };
      saveLocalStore(next);
      return next;
    });
  }, []);

  // Sincronización inicial con Supabase si está configurado (Network-first, fallback a caché local)
  useEffect(() => {
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    async function syncFromSupabase() {
      try {
        const [srvRes, aptRes, cliRes, setRes, blkRes, galRes] = await Promise.all([
          supabase!.from('services').select('*').order('sort_order', {ascending: true}),
          supabase!.from('appointments').select('*').order('appointment_date', {ascending: true}),
          supabase!.from('clients').select('*').order('created_at', {ascending: false}),
          supabase!.from('settings').select('*').eq('id', 1).maybeSingle(),
          supabase!.from('blocked_dates').select('*').order('blocked_date', {ascending: true}),
          supabase!.from('gallery_items').select('*').order('sort_order', {ascending: true}),
        ]);

        if (cancelled) return;

        persist((prev) => ({
          services:
            srvRes.data && srvRes.data.length > 0
              ? srvRes.data.map((r) => ({
                  id: r.id,
                  name: r.name,
                  description: r.description,
                  category: r.category,
                  durationMinutes: r.duration_minutes,
                  pricePen: Number(r.price_pen),
                  imageUrl: r.image_url || INITIAL_SERVICES[0].imageUrl,
                  featured: Boolean(r.featured),
                  isActive: Boolean(r.is_active),
                  sortOrder: r.sort_order ?? 0,
                }))
              : prev.services,
          appointments: aptRes.data
            ? aptRes.data.map((a) => ({
                id: a.id,
                bookingCode: a.booking_code,
                clientId: a.client_id ?? undefined,
                clientName: a.client_name,
                clientWhatsapp: a.client_whatsapp,
                serviceIds: Array.isArray(a.service_ids) ? a.service_ids : [],
                serviceNames: a.service_names,
                totalDurationMinutes: a.total_duration_minutes,
                totalPricePen: Number(a.total_price_pen),
                appointmentDate: a.appointment_date,
                startTime: a.start_time,
                endTime: a.end_time,
                locationType: a.location_type,
                address: a.address || '',
                notes: a.notes || '',
                status: a.status,
                source: a.source || 'web',
                createdAt: a.created_at,
              }))
            : prev.appointments,
          clients: cliRes.data
            ? cliRes.data.map((c) => ({
                id: c.id,
                fullName: c.full_name,
                whatsapp: c.whatsapp,
                notes: c.notes || '',
                createdAt: c.created_at,
              }))
            : prev.clients,
          settings: setRes.data
            ? {
                businessName: setRes.data.business_name,
                businessWhatsapp: setRes.data.business_whatsapp,
                studioAddress: setRes.data.studio_address,
                adminPin: setRes.data.admin_pin,
                bufferMinutes: setRes.data.buffer_minutes,
                depositEnabled: setRes.data.deposit_enabled,
                depositAmountPen: Number(setRes.data.deposit_amount_pen),
                depositInstructions: setRes.data.deposit_instructions,
                weeklySchedule: setRes.data.weekly_schedule,
              }
            : prev.settings,
          blockedDates: blkRes.data
            ? blkRes.data.map((b) => ({
                id: b.id,
                blockedDate: b.blocked_date,
                reason: b.reason,
              }))
            : prev.blockedDates,
          gallery:
            galRes.data && galRes.data.length > 0
              ? galRes.data.map((g) => ({
                  id: g.id,
                  title: g.title,
                  occasion: g.occasion,
                  imageUrl: g.image_url,
                  description: g.description,
                  sortOrder: g.sort_order ?? 0,
                }))
              : prev.gallery,
          lastSyncedAt: new Date().toISOString(),
        }));
      } catch {
        // Modo offline / caché local activo
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    syncFromSupabase();
    return () => {
      cancelled = true;
    };
  }, [persist]);

  const createAppointment = useCallback(
    async (
      input: CreateAppointmentInput
    ): Promise<{ok: true; appointment: Appointment} | {ok: false; error: string}> => {
      const cleanName = input.clientName.trim();
      const cleanPhone = normalizePeruvianWhatsApp(input.clientWhatsapp);

      if (cleanName.length < 3) {
        return {ok: false, error: 'Por favor ingresa tu nombre completo.'};
      }
      if (!isValidPeruvianWhatsApp(cleanPhone)) {
        return {
          ok: false,
          error: 'El WhatsApp debe tener 9 dígitos y empezar con 9 (ej. 987654321).',
        };
      }
      if (input.locationType === 'domicilio' && input.address.trim().length < 6) {
        return {
          ok: false,
          error: 'Por favor ingresa la dirección completa para el servicio a domicilio.',
        };
      }

      const selectedServices = state.services.filter((s) =>
        input.serviceIds.includes(s.id)
      );
      if (selectedServices.length === 0) {
        return {ok: false, error: 'Selecciona al menos un servicio.'};
      }

      const totalDuration = selectedServices.reduce(
        (sum, s) => sum + s.durationMinutes,
        0
      );
      const totalPrice = selectedServices.reduce((sum, s) => sum + s.pricePen, 0);

      // Validar que no exista cruce de horarios (anti doble reserva)
      if (input.source !== 'manual') {
        const validSlots = calculateAvailableSlots({
          date: input.appointmentDate,
          durationMinutes: totalDuration,
          settings: state.settings,
          appointments: state.appointments,
          blockedDates: state.blockedDates,
        });
        if (!validSlots.includes(input.startTime)) {
          return {
            ok: false,
            error:
              'Ese horario ya fue reservado o no está disponible. Elige otra hora.',
          };
        }
      } else {
        // Incluso en manual verificamos cruce directo si no es cancelada
        const startMin = timeToMinutes(input.startTime);
        const endMin = startMin + totalDuration;
        const conflict = state.appointments.some((apt) => {
          if (apt.appointmentDate !== input.appointmentDate || apt.status === 'cancelada') {
            return false;
          }
          const aStart = timeToMinutes(apt.startTime);
          const aEnd = timeToMinutes(apt.endTime);
          return startMin < aEnd && endMin > aStart;
        });
        if (conflict) {
          return {
            ok: false,
            error: 'Ya existe otra cita activa que se cruza con ese horario.',
          };
        }
      }

      const endTime = minutesToTime(timeToMinutes(input.startTime) + totalDuration);
      const bookingCode = `GLM-${Math.floor(100 + Math.random() * 900)}`;
      const existingClient = state.clients.find((c) => c.whatsapp === cleanPhone);
      const clientId = existingClient?.id || `cli-${Date.now()}`;

      const newAppointment: Appointment = {
        id: `apt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        bookingCode,
        clientId,
        clientName: cleanName,
        clientWhatsapp: cleanPhone,
        serviceIds: selectedServices.map((s) => s.id),
        serviceNames: selectedServices.map((s) => s.name).join(' + '),
        totalDurationMinutes: totalDuration,
        totalPricePen: totalPrice,
        appointmentDate: input.appointmentDate,
        startTime: input.startTime,
        endTime,
        locationType: input.locationType,
        address: input.locationType === 'domicilio' ? input.address.trim() : '',
        notes: input.notes.trim(),
        status: input.status || 'pendiente',
        source: input.source || 'web',
        createdAt: getLimaTodayISO(),
      };

      persist((prev) => {
        const nextClients = existingClient
          ? prev.clients.map((c) =>
              c.id === existingClient.id ? {...c, fullName: cleanName} : c
            )
          : [
              {
                id: clientId,
                fullName: cleanName,
                whatsapp: cleanPhone,
                notes: input.notes.trim(),
                createdAt: getLimaTodayISO(),
              },
              ...prev.clients,
            ];

        return {
          ...prev,
          clients: nextClients,
          appointments: [newAppointment, ...prev.appointments],
        };
      });

      if (supabase) {
        try {
          await supabase.from('clients').upsert(
            {full_name: cleanName, whatsapp: cleanPhone, notes: input.notes.trim()},
            {onConflict: 'whatsapp'}
          );
          await supabase.from('appointments').insert({
            booking_code: newAppointment.bookingCode,
            client_name: newAppointment.clientName,
            client_whatsapp: newAppointment.clientWhatsapp,
            service_ids: newAppointment.serviceIds,
            service_names: newAppointment.serviceNames,
            total_duration_minutes: newAppointment.totalDurationMinutes,
            total_price_pen: newAppointment.totalPricePen,
            appointment_date: newAppointment.appointmentDate,
            start_time: newAppointment.startTime,
            end_time: newAppointment.endTime,
            location_type: newAppointment.locationType,
            address: newAppointment.address,
            notes: newAppointment.notes,
            status: newAppointment.status,
            source: newAppointment.source,
          });
        } catch {
          // Persistencia local garantizada
        }
      }

      return {ok: true, appointment: newAppointment};
    },
    [state.appointments, state.blockedDates, state.clients, state.services, state.settings, persist]
  );

  const updateAppointmentStatus = useCallback(
    async (id: string, status: AppointmentStatus) => {
      persist((prev) => ({
        ...prev,
        appointments: prev.appointments.map((apt) =>
          apt.id === id ? {...apt, status} : apt
        ),
      }));
      if (supabase) {
        await supabase.from('appointments').update({status}).eq('id', id);
      }
    },
    [persist]
  );

  const rescheduleAppointment = useCallback(
    async (
      id: string,
      newDate: string,
      newStartTime: string
    ): Promise<{ok: true} | {ok: false; error: string}> => {
      const target = state.appointments.find((a) => a.id === id);
      if (!target) return {ok: false, error: 'Cita no encontrada.'};

      const validSlots = calculateAvailableSlots({
        date: newDate,
        durationMinutes: target.totalDurationMinutes,
        settings: state.settings,
        appointments: state.appointments,
        blockedDates: state.blockedDates,
        ignoreAppointmentId: id,
      });

      if (!validSlots.includes(newStartTime)) {
        return {
          ok: false,
          error: 'El nuevo horario ya no está disponible. Elige otro horario.',
        };
      }

      const newEndTime = minutesToTime(
        timeToMinutes(newStartTime) + target.totalDurationMinutes
      );

      persist((prev) => ({
        ...prev,
        appointments: prev.appointments.map((apt) =>
          apt.id === id
            ? {
                ...apt,
                appointmentDate: newDate,
                startTime: newStartTime,
                endTime: newEndTime,
                status: apt.status === 'cancelada' ? 'pendiente' : apt.status,
              }
            : apt
        ),
      }));

      if (supabase) {
        await supabase
          .from('appointments')
          .update({
            appointment_date: newDate,
            start_time: newStartTime,
            end_time: newEndTime,
          })
          .eq('id', id);
      }

      return {ok: true};
    },
    [state.appointments, state.blockedDates, state.settings, persist]
  );

  const upsertService = useCallback(
    async (service: Omit<Service, 'id'> & {id?: string}) => {
      const id = service.id || `srv-${Date.now()}`;
      const nextService: Service = {...service, id};
      persist((prev) => {
        const exists = prev.services.some((s) => s.id === id);
        return {
          ...prev,
          services: exists
            ? prev.services.map((s) => (s.id === id ? nextService : s))
            : [...prev.services, nextService],
        };
      });
      if (supabase) {
        await supabase.from('services').upsert({
          id: service.id,
          name: nextService.name,
          description: nextService.description,
          category: nextService.category,
          duration_minutes: nextService.durationMinutes,
          price_pen: nextService.pricePen,
          image_url: nextService.imageUrl,
          featured: nextService.featured,
          is_active: nextService.isActive,
          sort_order: nextService.sortOrder,
        });
      }
    },
    [persist]
  );

  const toggleServiceActive = useCallback(
    async (id: string) => {
      let nextActive = true;
      persist((prev) => ({
        ...prev,
        services: prev.services.map((s) => {
          if (s.id === id) {
            nextActive = !s.isActive;
            return {...s, isActive: nextActive};
          }
          return s;
        }),
      }));
      if (supabase) {
        await supabase.from('services').update({is_active: nextActive}).eq('id', id);
      }
    },
    [persist]
  );

  const deleteService = useCallback(
    async (id: string) => {
      persist((prev) => ({
        ...prev,
        services: prev.services.filter((s) => s.id !== id),
      }));
      if (supabase) {
        await supabase.from('services').delete().eq('id', id);
      }
    },
    [persist]
  );

  const updateSettings = useCallback(
    async (next: BusinessSettings) => {
      persist((prev) => ({...prev, settings: next}));
      if (supabase) {
        await supabase.from('settings').upsert({
          id: 1,
          business_name: next.businessName,
          business_whatsapp: next.businessWhatsapp,
          studio_address: next.studioAddress,
          admin_pin: next.adminPin,
          buffer_minutes: next.bufferMinutes,
          deposit_enabled: next.depositEnabled,
          deposit_amount_pen: next.depositAmountPen,
          deposit_instructions: next.depositInstructions,
          weekly_schedule: next.weeklySchedule,
        });
      }
    },
    [persist]
  );

  const addBlockedDate = useCallback(
    async (blockedDate: string, reason: string) => {
      const id = `blk-${Date.now()}`;
      persist((prev) => {
        if (prev.blockedDates.some((b) => b.blockedDate === blockedDate)) return prev;
        return {
          ...prev,
          blockedDates: [...prev.blockedDates, {id, blockedDate, reason: reason || 'Bloqueado'}],
        };
      });
      if (supabase) {
        await supabase
          .from('blocked_dates')
          .upsert({blocked_date: blockedDate, reason: reason || 'Bloqueado'});
      }
    },
    [persist]
  );

  const removeBlockedDate = useCallback(
    async (id: string) => {
      persist((prev) => ({
        ...prev,
        blockedDates: prev.blockedDates.filter((b) => b.id !== id),
      }));
      if (supabase) {
        await supabase.from('blocked_dates').delete().eq('id', id);
      }
    },
    [persist]
  );

  const upsertGalleryItem = useCallback(
    async (item: Omit<GalleryItem, 'id'> & {id?: string}) => {
      const id = item.id || `gal-${Date.now()}`;
      const nextItem: GalleryItem = {...item, id};
      persist((prev) => {
        const exists = prev.gallery.some((g) => g.id === id);
        return {
          ...prev,
          gallery: exists
            ? prev.gallery.map((g) => (g.id === id ? nextItem : g))
            : [...prev.gallery, nextItem],
        };
      });
      if (supabase) {
        await supabase.from('gallery_items').upsert({
          id: item.id,
          title: nextItem.title,
          occasion: nextItem.occasion,
          image_url: nextItem.imageUrl,
          description: nextItem.description,
          sort_order: nextItem.sortOrder,
        });
      }
    },
    [persist]
  );

  const deleteGalleryItem = useCallback(
    async (id: string) => {
      persist((prev) => ({
        ...prev,
        gallery: prev.gallery.filter((g) => g.id !== id),
      }));
      if (supabase) {
        await supabase.from('gallery_items').delete().eq('id', id);
      }
    },
    [persist]
  );

  const resetDemoData = useCallback(() => {
    const fresh: StoredState = {
      services: INITIAL_SERVICES,
      appointments: createInitialAppointments(),
      clients: createInitialClients(),
      settings: INITIAL_SETTINGS,
      blockedDates: createInitialBlockedDates(),
      gallery: INITIAL_GALLERY,
      lastSyncedAt: new Date().toISOString(),
    };
    saveLocalStore(fresh);
    setState(fresh);
  }, []);

  return (
    <BookingContext.Provider
      value={{
        services: state.services,
        appointments: state.appointments,
        clients: state.clients,
        settings: state.settings,
        blockedDates: state.blockedDates,
        gallery: state.gallery,
        isLoading,
        isSupabaseMode: isSupabaseConfigured,
        lastSyncedAt: state.lastSyncedAt,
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
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking debe usarse dentro de BookingProvider');
  return ctx;
}
