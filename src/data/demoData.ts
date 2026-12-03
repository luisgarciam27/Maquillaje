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
    id: 'srv-promocion',
    name: 'Maquillaje de promoción',
    description:
      'Look elegante, juvenil y luminoso con piel de porcelana, ojos en tonos champagne o rose gold, pestañas efecto seda y sellado de larga duración.',
    category: 'promocion',
    durationMinutes: 90,
    pricePen: 120,
    imageUrl: BRAND_CONFIG.assets.heroProm,
    featured: true,
    isActive: true,
    sortOrder: 1,
    highlightNote: 'El favorito para graduaciones y fiestas de promoción',
  },
  {
    id: 'srv-social',
    name: 'Maquillaje social',
    description:
      'Acabado radiante y sofisticado diseñado para invitadas de matrimonios, graduaciones, cenas de gala y eventos de día o noche.',
    category: 'eventos',
    durationMinutes: 60,
    pricePen: 80,
    imageUrl: BRAND_CONFIG.assets.socialEvening,
    featured: true,
    isActive: true,
    sortOrder: 2,
    highlightNote: 'Incluye preparación hidratante y pestañas',
  },
  {
    id: 'srv-novia',
    name: 'Maquillaje de novia',
    description:
      'Experiencia bridal completa: preparación intensiva de piel, maquillaje blindado resistente a lágrimas y flashes HD, y retoque de brillo.',
    category: 'novias',
    durationMinutes: 120,
    pricePen: 250,
    imageUrl: BRAND_CONFIG.assets.bridalGlam,
    featured: true,
    isActive: true,
    sortOrder: 3,
    highlightNote: 'Acabado editorial HD hasta por 18 horas',
  },
  {
    id: 'srv-peinado',
    name: 'Peinado',
    description:
      'Ondas Hollywood glam, semirecogidos románticos con trenzas, moños pulidos o recogidos con tocado y fijación flexible.',
    category: 'peinado',
    durationMinutes: 60,
    pricePen: 70,
    imageUrl: BRAND_CONFIG.assets.hairstyleWaves,
    featured: false,
    isActive: true,
    sortOrder: 4,
    highlightNote: 'Termoprotección y acabado sin frizz',
  },
  {
    id: 'srv-combo',
    name: 'Combo maquillaje + peinado',
    description:
      'Servicio integral estrella para fiestas de promoción, quinceañeras o madrinas. Armonía total entre tu vestido, peinado y maquillaje.',
    category: 'promocion',
    durationMinutes: 150,
    pricePen: 170,
    imageUrl: BRAND_CONFIG.assets.quinceanera,
    featured: true,
    isActive: true,
    sortOrder: 5,
    highlightNote: 'Ahorra S/ 20 reservando el combo completo',
  },
  {
    id: 'srv-prueba',
    name: 'Prueba de maquillaje',
    description:
      'Asesoría personalizada previa al gran día para definir tonos, intensidad de ojos, labios y probar durabilidad en tu piel.',
    category: 'quinceaneras',
    durationMinutes: 60,
    pricePen: 60,
    imageUrl: BRAND_CONFIG.assets.vanityStudio,
    featured: false,
    isActive: true,
    sortOrder: 6,
    highlightNote: 'Recomendado para novias y quinceañeras',
  },
];

export const INITIAL_GALLERY: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Glow Champagne Prom',
    occasion: 'Fiesta de Promoción',
    imageUrl: BRAND_CONFIG.assets.heroProm,
    description: 'Piel jugosa con destellos dorados y ondas suaves.',
    sortOrder: 1,
  },
  {
    id: 'gal-2',
    title: 'Bridal Soft Romance',
    occasion: 'Novia',
    imageUrl: BRAND_CONFIG.assets.bridalGlam,
    description: 'Tonos bronce cálidos y labios rosa empolvado.',
    sortOrder: 2,
  },
  {
    id: 'gal-3',
    title: 'Princesa Rose Gold',
    occasion: 'Quinceañera',
    imageUrl: BRAND_CONFIG.assets.quinceanera,
    description: 'Sombras pastel nacaradas y recogido con tiara.',
    sortOrder: 3,
  },
  {
    id: 'gal-4',
    title: 'Delineado Gala Nocturna',
    occasion: 'Evento Social',
    imageUrl: BRAND_CONFIG.assets.socialEvening,
    description: 'Delineado clásico alargado y piel bronceada luminosa.',
    sortOrder: 4,
  },
  {
    id: 'gal-5',
    title: 'Ondas & Trenza Bohemio',
    occasion: 'Peinado Profesional',
    imageUrl: BRAND_CONFIG.assets.hairstyleWaves,
    description: 'Semirecogido con volumen y detalles dorados.',
    sortOrder: 5,
  },
  {
    id: 'gal-6',
    title: 'Estudio & Productos Premium',
    occasion: 'Nuestro Estudio',
    imageUrl: BRAND_CONFIG.assets.vanityStudio,
    description: 'Higiene impecable y marcas de alta gama.',
    sortOrder: 6,
  },
];

export const INITIAL_SETTINGS: BusinessSettings = {
  businessName: BRAND_CONFIG.businessName,
  businessWhatsapp: BRAND_CONFIG.defaultWhatsapp,
  studioAddress: BRAND_CONFIG.studioAddress,
  adminPin: BRAND_CONFIG.defaultAdminPin,
  bufferMinutes: 15,
  depositEnabled: true,
  depositAmountPen: 40,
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
      notes: 'Vestido vino tinto para promoción.',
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
      serviceIds: ['srv-combo'],
      serviceNames: 'Combo maquillaje + peinado',
      totalDurationMinutes: 150,
      totalPricePen: 170,
      appointmentDate: today,
      startTime: '14:00',
      endTime: '16:30',
      locationType: 'estudio',
      address: '',
      notes: 'Vestido rosa pastel con pedrería dorada',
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
      serviceIds: ['srv-promocion'],
      serviceNames: 'Maquillaje de promoción',
      totalDurationMinutes: 90,
      totalPricePen: 120,
      appointmentDate: addDaysISO(today, 1),
      startTime: '16:00',
      endTime: '17:30',
      locationType: 'estudio',
      address: '',
      notes: 'Fiesta de promoción Colegio Santa Úrsula',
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
      totalPricePen: 250,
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
      serviceIds: ['srv-prueba'],
      serviceNames: 'Prueba de maquillaje',
      totalDurationMinutes: 60,
      totalPricePen: 60,
      appointmentDate: addDaysISO(today, -4),
      startTime: '11:00',
      endTime: '12:00',
      locationType: 'estudio',
      address: '',
      notes: 'Prueba previa de tonos dorados',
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
