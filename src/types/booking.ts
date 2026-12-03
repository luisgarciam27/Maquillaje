export type ServiceCategory =
  | 'eventos'
  | 'artistico'
  | 'novias'
  | 'promocion'
  | 'quinceaneras';

export type AppointmentStatus =
  | 'pendiente'
  | 'confirmada'
  | 'completada'
  | 'cancelada';

export type AppointmentLocation = 'estudio' | 'domicilio';

export type WeekdayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface WeekdaySchedule {
  enabled: boolean;
  open: string; // "HH:mm"
  close: string; // "HH:mm"
}

export type WeeklySchedule = Record<WeekdayKey, WeekdaySchedule>;

export interface Service {
  id: string;
  name: string;
  description: string;
  category: ServiceCategory;
  durationMinutes: number;
  pricePen: number;
  imageUrl: string;
  featured: boolean;
  isActive: boolean;
  sortOrder: number;
  highlightNote?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  occasion: string;
  imageUrl: string;
  description: string;
  sortOrder: number;
}

export interface Client {
  id: string;
  fullName: string;
  whatsapp: string;
  notes: string;
  createdAt: string;
}

export interface Appointment {
  id: string;
  bookingCode: string;
  clientId?: string;
  clientName: string;
  clientWhatsapp: string;
  serviceIds: string[];
  serviceNames: string;
  totalDurationMinutes: number;
  totalPricePen: number;
  appointmentDate: string; // YYYY-MM-DD (America/Lima)
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  locationType: AppointmentLocation;
  address: string;
  notes: string;
  status: AppointmentStatus;
  source: 'web' | 'manual';
  createdAt: string;
}

export interface BlockedDate {
  id: string;
  blockedDate: string; // YYYY-MM-DD
  reason: string;
}

export interface BusinessSettings {
  businessName: string;
  businessWhatsapp: string;
  studioAddress: string;
  adminPin: string;
  bufferMinutes: number;
  depositEnabled: boolean;
  depositAmountPen: number;
  depositInstructions: string;
  weeklySchedule: WeeklySchedule;
}
