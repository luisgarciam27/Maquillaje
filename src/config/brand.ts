/**
 * Configuración centralizada de la marca y textos del negocio.
 * Modifica estas constantes para personalizar el nombre, logo, colores y PIN por defecto.
 */
export const BRAND_CONFIG = {
  businessName: 'Valentina',
  shortName: 'Valentina',
  tagline: 'Maquillaje para tus Fiestas de Promoción',
  heroSubtitle: 'Resalta tu belleza en un momento tan especial',
  heroMotto: 'Brilla en tu gran noche',
  pillars: 'Belleza que dura · Profesionalismo · Atención personalizada',
  ctaPrimary: '¡Reserva ahora!',
  currencySymbol: 'S/',
  timezone: 'America/Lima',
  /** Número de WhatsApp del negocio por defecto (9 dígitos Perú, sin +51) */
  defaultWhatsapp: '999888777',
  /** PIN de acceso por defecto para el panel /admin */
  defaultAdminPin: '2026',
  /** Dirección referencial del estudio en Perú */
  studioAddress: 'Av. Primavera 1240, Santiago de Surco, Lima',
  /** Paleta principal (sincronizada con Tailwind y manifest) */
  colors: {
    pastelTop: '#FDE7F0',
    pastelBottom: '#F8C8DC',
    magenta: '#C2185B',
    wine: '#6D1B3B',
    gold: '#C9A24B',
    warmWhite: '#FFFDFB',
  },
  /** Imágenes generadas del catálogo local */
  assets: {
    heroProm: '/src/assets/images/hero_prom_makeup_1796325279986.jpg',
    bridalGlam: '/src/assets/images/look_bridal_glam_1796325279373.jpg',
    quinceanera: '/src/assets/images/look_quinceanera_princess_1796325280444.jpg',
    socialEvening: '/src/assets/images/look_social_evening_1796325280670.jpg',
    hairstyleWaves: '/src/assets/images/look_hairstyle_waves_1796325280394.jpg',
    vanityStudio: '/src/assets/images/studio_vanity_flatlay_1796325281292.jpg',
  },
} as const;
