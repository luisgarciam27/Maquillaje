import {BRAND_CONFIG} from '../config/brand';
import {
  Appointment,
  BlockedDate,
  BusinessSettings,
  Client,
  GalleryItem,
  Service,
} from '../types/booking';
import {addDaysISO, getLimaTodayISO} from '../utils/limaTime';

export const INITIAL_SERVICES: Service[] = [
  {
    id: 'srv-social',
    name: 'Maquillaje social',
    description:
      'Acabado elegante, luminoso y duradero ideal para invitadas de bodas, fiestas de promoción, quinceañeras, cenas y eventos especiales.',
    category: 'eventos',
    durationMinutes: 60,
    pricePen: 50,
    imageUrl: BRAND_CONFIG.assets.socialEvening,
    featured: true,
    isActive: true,
    sortOrder: 1,
    highlightNote: 'Ideal para eventos, grados y fiestas',
  },
  {
    id: 'srv-artistico',
    name: 'Maquillaje artístico',
    description:
      'Diseño creativo y expresivo con pigmentos intensos, destellos, pedrería o caracterización profesional para sesiones, shows y temáticas.',
    category: 'artistico',
    durationMinutes: 90,
    pricePen: 60,
    imageUrl: BRAND_CONFIG.assets.heroProm,
    featured: true,
    isActive: true,
    sortOrder: 2,
    highlightNote: 'Trazos de precisión y pigmentación profesional',
  },
  {
    id: 'srv-novia',
    name: 'Maquillaje de novia',
    description:
      'Preparación intensiva de piel, técnica blindada de alta definición resistente a lágrimas y flashes HD para brillar en tu gran día.',
    category: 'novias',
    durationMinutes: 120,
    pricePen: 70,
    imageUrl: BRAND_CONFIG.assets.bridalGlam,
    featured: true,
    isActive: true,
    sortOrder: 3,
    highlightNote: 'Acabado editorial HD de larga duración',
  },
];

export const INITIAL_GALLERY: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Glow Champagne Prom',
    occasion: 'Maquillaje Social',
    imageUrl: BRAND_CONFIG.assets.heroProm,
    description: 'Piel jugosa con destellos dorados y labios satinados.',
    sortOrder: 1,
  },
  {
    id: 'gal-2',
    title: 'Bridal Soft Romance',
    occasion: 'Maquillaje de Novia',
    imageUrl: BRAND_CONFIG.assets.bridalGlam,
    description: 'Tonos bronce cálidos y labios rosa empolvado.',
    sortOrder: 2,
  },
  {
    id: 'gal-3',
    title: 'Destellos Rose Gold',
    occasion: 'Maquillaje Artístico',
    imageUrl: BRAND_CONFIG.assets.quinceanera,
    description: 'Sombras pastel nacaradas con iluminación artística.',
    sortOrder: 3,
  },
  {
    id: 'gal-4',
    title: 'Delineado Gala Nocturna',
    occasion: 'Maquillaje Social',
    imageUrl: BRAND_CONFIG.assets.socialEvening,
    description: 'Delineado clásico alargado y piel bronceada luminosa.',
    sortOrder: 4,
  },
  {
    id: 'gal-5',
    title: 'Estudio & Productos Premium',
    occasion: 'Nuestro Estudio',
    imageUrl: BRAND_CONFIG.assets.vanityStudio,
    description: 'Higiene impecable y marcas profesionales de alta gama.',
    sortOrder: 5,
  },
];

export const INITIAL_SETTINGS: BusinessSettings = {
  businessName: BRAND_CONFIG.businessName,
  businessWhatsapp: BRAND_CONFIG.defaultWhatsapp,
  studioAddress: BRAND_CONFIG.studioAddress,
  adminPin: BRAND_CONFIG.defaultAdminPin,
  bufferMinutes: 15,
  depositEnabled: true,
  depositAmountPen: 20,
  depositInstructions:
    'Puedes asegurar tu horario con un adelanto vía Yape o Plin al 994 982 211 y enviando tu constancia por WhatsApp.',
  weeklySchedule: {
    mon: {enabled: true, open: '09:00', close: '20:00'},
    tue: {enabled: true, open: '09:00', close: '20:00'},
    wed: {enabled: true, open: '09:00', close: '20:00'},
    thu: {enabled: true, open: '09:00', close: '20:00'},
    fri: {enabled: true, open: '08:00', close: '21:00'},
    sat: {enabled: true, open: '07:00', close: '21:00'},
    sun: {enabled: true, open: '08:00', close: '16:00'},
  },
};

export function createInitialClients(): Client[] {
  const today = getLimaTodayISO();
  return [
    {
      id: 'cli-1',
      fullName: 'Valeria Mendoza Ríos',
      whatsapp: '987654321',
      notes: 'Piel mixta, prefiere tonos rose gold y labios nude cálido.',
      createdAt: addDaysISO(today, -14),
    },
    {
      id: 'cli-2',
      fullName: 'Camila Paredes Torres',
      whatsapp: '945123789',
      notes: 'Maquillaje artístico con pedrería sutil.',
      createdAt: addDaysISO(today, -8),
    },
    {
      id: 'cli-3',
      fullName: 'Luciana Quispe Vargas',
      whatsapp: '912345678',
      notes: 'Novia de verano, cita en domicilio.',
      createdAt: addDaysISO(today, -3),
    },
  ];
}

export function createInitialAppointments(): Appointment[] {
  const today = getLimaTodayISO();
  return [
    {
      id: 'apt-demo-1',
      bookingCode: 'GLM-101',
      clientId: 'cli-1',
      clientName: 'Valeria Mendoza Ríos',
      clientWhatsapp: '987654321',
      serviceIds: ['srv-social'],
      serviceNames: 'Maquillaje social',
      totalDurationMinutes: 60,
      totalPricePen: 50,
      appointmentDate: today,
      startTime: '14:00',
      endTime: '15:00',
      locationType: 'estudio',
      address: '',
      notes: 'Vestido rosa pastel con accesorios dorados',
      status: 'confirmada',
      source: 'web',
      createdAt: addDaysISO(today, -5),
    },
    {
      id: 'apt-demo-2',
      bookingCode: 'GLM-102',
      clientId: 'cli-2',
      clientName: 'Camila Paredes Torres',
      clientWhatsapp: '945123789',
      serviceIds: ['srv-artistico'],
      serviceNames: 'Maquillaje artístico',
      totalDurationMinutes: 90,
      totalPricePen: 60,
      appointmentDate: addDaysISO(today, 1),
      startTime: '16:00',
      endTime: '17:30',
      locationType: 'estudio',
      address: '',
      notes: 'Sesión temática con glitter dorado',
      status: 'pendiente',
      source: 'web',
      createdAt: addDaysISO(today, -2),
    },
    {
      id: 'apt-demo-3',
      bookingCode: 'GLM-103',
      clientId: 'cli-3',
      clientName: 'Luciana Quispe Vargas',
      clientWhatsapp: '912345678',
      serviceIds: ['srv-novia'],
      serviceNames: 'Maquillaje de novia',
      totalDurationMinutes: 120,
      totalPricePen: 70,
      appointmentDate: addDaysISO(today, 3),
      startTime: '10:00',
      endTime: '12:00',
      locationType: 'domicilio',
      address: 'Calle Los Alamos 345, Miraflores',
      notes: 'Ceremonia al mediodía, look clásico luminoso',
      status: 'confirmada',
      source: 'manual',
      createdAt: addDaysISO(today, -1),
    },
    {
      id: 'apt-demo-4',
      bookingCode: 'GLM-098',
      clientId: 'cli-1',
      clientName: 'Valeria Mendoza Ríos',
      clientWhatsapp: '987654321',
      serviceIds: ['srv-social'],
      serviceNames: 'Maquillaje social',
      totalDurationMinutes: 60,
      totalPricePen: 50,
      appointmentDate: addDaysISO(today, -4),
      startTime: '11:00',
      endTime: '12:00',
      locationType: 'estudio',
      address: '',
      notes: 'Evento de noche en Surco',
      status: 'completada',
      source: 'web',
      createdAt: addDaysISO(today, -10),
    },
  ];
}

export function createInitialBlockedDates(): BlockedDate[] {
  const today = getLimaTodayISO();
  return [
    {
      id: 'blk-1',
      blockedDate: addDaysISO(today, 12),
      reason: 'Evento privado fuera de Lima',
    },
  ];
}
