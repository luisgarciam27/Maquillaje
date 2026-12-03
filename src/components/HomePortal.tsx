import React, {useRef} from 'react';
import {
  Sparkles,
  Heart,
  Clock,
  ChevronRight,
  CalendarHeart,
  Crown,
  Star,
  Gem,
  MessageCircle,
} from 'lucide-react';
import {BRAND_CONFIG} from '../config/brand';
import {useBooking} from '../context/BookingContext';
import {GalleryItem, Service, ServiceCategory} from '../types/booking';
import {buildWhatsAppUrl, formatDurationES, formatPEN} from '../utils/limaTime';
import {BrushTitle} from './BrandMotifs';

interface HomePortalProps {
  onStartBooking: (preselectedServiceIds?: string[]) => void;
  onBrowseCategory: (category: ServiceCategory | 'all') => void;
  onInspectService: (service: Service) => void;
  onInspectGallery: (item: GalleryItem) => void;
}

const OCCASION_TILES: {
  id: ServiceCategory | 'all';
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  image: string;
}[] = [
  {
    id: 'eventos',
    title: 'Maquillaje Social',
    subtitle: 'S/ 50 · Eventos y fiestas',
    icon: <Star className="w-4 h-4 text-[#C9A24B]" />,
    image: BRAND_CONFIG.assets.socialEvening,
  },
  {
    id: 'artistico',
    title: 'Maquillaje Artístico',
    subtitle: 'S/ 60 · Creativo y temática',
    icon: <Sparkles className="w-4 h-4 text-[#C9A24B]" />,
    image: BRAND_CONFIG.assets.heroProm,
  },
  {
    id: 'novias',
    title: 'Maquillaje de Novia',
    subtitle: 'S/ 70 · Radiante y duradero',
    icon: <Gem className="w-4 h-4 text-[#C9A24B]" />,
    image: BRAND_CONFIG.assets.bridalGlam,
  },
  {
    id: 'all',
    title: 'Promoción & XV',
    subtitle: 'Ver todos los servicios',
    icon: <Crown className="w-4 h-4 text-[#C9A24B]" />,
    image: BRAND_CONFIG.assets.quinceanera,
  },
];

const BENEFITS = [
  {
    title: 'Look elegante y juvenil',
    desc: 'Diseñado a la medida de tus facciones, vestido y estilo personal.',
  },
  {
    title: 'Larga duración',
    desc: 'Técnicas resistentes al calor, baile y lágrimas hasta el amanecer.',
  },
  {
    title: 'Acabado radiante',
    desc: 'Piel luminosa e hidratada que luce impecable en persona y en fotos.',
  },
  {
    title: 'Resalta tus mejores rasgos',
    desc: 'Asesoría profesional con productos de alta gama e higiene total.',
  },
];

export const HomePortal: React.FC<HomePortalProps> = ({
  onStartBooking,
  onBrowseCategory,
  onInspectService,
  onInspectGallery,
}) => {
  const {services, gallery, settings} = useBooking();
  const activeServices = services.filter((s) => s.isActive);
  const featuredServices = activeServices.filter((s) => s.featured);
  const carouselServices =
    featuredServices.length > 0 ? featuredServices : activeServices;

  const rowRef = useRef<HTMLDivElement | null>(null);
  const directWhatsappUrl = buildWhatsAppUrl(
    settings.businessWhatsapp,
    `¡Hola ${settings.businessName}! Quisiera consultar disponibilidad para maquillaje profesional.`
  );

  return (
    <div className="space-y-9 pb-6">
      {/* HERO BILLBOARD ESTILO NETFLIX / DISNEY+ PORTAL */}
      <section className="relative overflow-hidden rounded-[20px] shadow-xl bg-[#6D1B3B] min-h-[410px] sm:min-h-[450px] flex items-end">
        <img
          src={BRAND_CONFIG.assets.heroProm}
          alt="Maquillaje profesional para fiestas de promoción"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Gradiente medido para garantizar contraste WCAG AA */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#380B1D]/95 via-[#6D1B3B]/60 to-[#6D1B3B]/15" />

        {/* Destellos dorados sutiles */}
        <div
          className="absolute top-4 right-5 pointer-events-none opacity-80"
          aria-hidden="true"
        >
          <Sparkles className="w-6 h-6 text-[#E5C573]" />
        </div>

        <div className="relative z-10 w-full p-6 sm:p-10 max-w-2xl text-[#FFFDFB]">
          <p className="text-xs font-medium tracking-wider text-[#E5C573]">
            {BRAND_CONFIG.heroMotto}
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold leading-[1.08] text-balance drop-shadow-sm">
            {BRAND_CONFIG.tagline}
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[#FDE7F0] font-normal leading-relaxed max-w-xl">
            {BRAND_CONFIG.heroSubtitle}
          </p>
          <p className="mt-2 text-xs text-[#F8C8DC] font-medium">
            {BRAND_CONFIG.pillars}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onStartBooking()}
              className="btn-native inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-[20px] bg-[#C2185B] text-white text-sm sm:text-base font-semibold shadow-lg shadow-[#C2185B]/40 hover:bg-[#AD1457] whitespace-nowrap"
            >
              <CalendarHeart className="w-5 h-5 text-[#E5C573]" />
              <span>{BRAND_CONFIG.ctaPrimary}</span>
            </button>
            <button
              type="button"
              onClick={() => onBrowseCategory('all')}
              className="btn-native inline-flex items-center justify-center gap-1.5 min-h-[48px] px-5 py-3 rounded-[20px] bg-[#FFFDFB]/15 backdrop-blur-md border border-[#F8C8DC]/40 text-white text-sm font-medium hover:bg-[#FFFDFB]/25 whitespace-nowrap"
            >
              <span>Explorar servicios</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* TILES DE COLECCIONES ESTILO DISNEY+ */}
      <section aria-labelledby="colecciones-heading">
        <div className="flex items-end justify-between gap-4 mb-4">
          <BrushTitle
            title="Elige tu ocasión especial"
            subtitle="Toca una colección para explorar los looks ideales"
          />
        </div>

        <div
          id="colecciones-heading"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
        >
          {OCCASION_TILES.map((tile) => (
            <button
              key={tile.id}
              type="button"
              onClick={() => onBrowseCategory(tile.id)}
              className="btn-native group relative overflow-hidden rounded-[20px] aspect-[16/10] sm:aspect-[16/9] text-left shadow-md border border-[#C9A24B]/35 bg-[#6D1B3B] focus-visible:outline-2 focus-visible:outline-[#C2185B]"
            >
              <img
                src={tile.image}
                alt={tile.title}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#380B1D]/90 via-[#6D1B3B]/45 to-transparent" />
              <div className="relative z-10 h-full flex flex-col justify-end p-3.5 sm:p-4 text-white">
                <div className="flex items-center gap-1.5">
                  {tile.icon}
                  <span className="font-semibold text-sm sm:text-base leading-tight">
                    {tile.title}
                  </span>
                </div>
                <span className="text-[11px] text-[#F8C8DC] mt-0.5 truncate">
                  {tile.subtitle}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* CARRUSEL HORIZONTAL ESTILO NETFLIX: SERVICIOS ESTRELLA */}
      <section>
        <div className="flex items-end justify-between gap-4 mb-4">
          <BrushTitle
            title="Servicios más reservados"
            subtitle="Desliza para descubrir cada experiencia y reserva en minutos"
          />
          <button
            type="button"
            onClick={() => onBrowseCategory('all')}
            className="btn-native text-xs font-semibold text-[#C2185B] hover:text-[#6D1B3B] inline-flex items-center gap-0.5 min-h-[44px] px-2 shrink-0 whitespace-nowrap"
          >
            <span>Ver todos</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div
          ref={rowRef}
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 -mx-1 px-1"
        >
          {carouselServices.map((srv) => (
            <article
              key={srv.id}
              className="snap-start shrink-0 w-[265px] sm:w-[290px] card-glam overflow-hidden border border-[#F8C8DC] flex flex-col justify-between"
            >
              <button
                type="button"
                onClick={() => onInspectService(srv)}
                className="text-left group focus-visible:outline-2 focus-visible:outline-[#C2185B]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FDE7F0]">
                  <img
                    src={srv.imageUrl}
                    alt={srv.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#380B1D]/75 to-transparent" />
                  <span className="absolute bottom-2.5 left-3 text-xs font-semibold text-[#FFFDFB] tabular-nums">
                    {formatPEN(srv.pricePen)}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-base text-[#6D1B3B] line-clamp-1">
                    {srv.name}
                  </h3>
                  <div className="mt-1 flex items-center gap-2 text-xs text-[#6D1B3B]/70 tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-[#C9A24B]" />
                    <span>{formatDurationES(srv.durationMinutes)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#C2185B]">{formatPEN(srv.pricePen)}</span>
                  </div>
                  <p className="mt-2 text-xs text-[#6D1B3B]/80 line-clamp-2 leading-relaxed">
                    {srv.description}
                  </p>
                </div>
              </button>

              <div className="px-4 pb-4 pt-1 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onStartBooking([srv.id])}
                  className="btn-native flex-1 min-h-[44px] rounded-xl bg-[#C2185B] text-white text-xs font-semibold hover:bg-[#A6134D]"
                >
                  Reservar
                </button>
                <button
                  type="button"
                  onClick={() => onInspectService(srv)}
                  className="btn-native min-h-[44px] px-3.5 rounded-xl border border-[#F8C8DC] text-[#6D1B3B] text-xs font-medium hover:bg-[#FDE7F0]"
                >
                  Detalle
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* CARRUSEL DE GALERÍA DE TRABAJOS */}
      <section>
        <div className="mb-4">
          <BrushTitle
            title="Galería de looks reales"
            subtitle="Inspírate en acabados reales para tu noche especial"
          />
        </div>

        <div className="flex gap-3.5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 -mx-1 px-1">
          {gallery.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onInspectGallery(item)}
              className="btn-native snap-start shrink-0 w-[205px] sm:w-[235px] group relative overflow-hidden rounded-[20px] aspect-[3/4] shadow-md bg-[#6D1B3B] text-left"
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#380B1D]/90 via-[#380B1D]/20 to-transparent" />
              <div className="relative z-10 h-full flex flex-col justify-end p-4 text-white">
                <span className="text-[11px] font-medium text-[#E5C573]">
                  {item.occasion}
                </span>
                <h3 className="font-semibold text-sm leading-snug mt-0.5">
                  {item.title}
                </h3>
                <p className="text-[11px] text-[#FDE7F0]/85 line-clamp-2 mt-1">
                  {item.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* LISTA DE BENEFICIOS */}
      <section className="card-glam p-6 sm:p-8 border border-[#C9A24B]/25">
        <BrushTitle
          title="Tu belleza, cuidada al detalle"
          subtitle="Cada cita incluye asesoría personalizada según tu vestido y tipo de piel"
        />

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BENEFITS.map((b) => (
            <div
              key={b.title}
              className="rounded-2xl bg-[#FDE7F0]/55 p-4 border border-[#F8C8DC]"
            >
              <div className="flex items-center gap-2 text-[#C2185B]">
                <Heart className="w-4 h-4 fill-[#C2185B]/20 shrink-0" />
                <h3 className="font-semibold text-sm text-[#6D1B3B]">{b.title}</h3>
              </div>
              <p className="mt-1.5 text-xs text-[#6D1B3B]/80 leading-relaxed">
                {b.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 border-t border-[#F8C8DC]">
          <p className="text-sm font-medium text-[#6D1B3B]">
            ¿Lista para asegurar tu fecha? Los cupos de promoción se agotan rápido.
          </p>
          <div className="w-full sm:w-auto flex flex-col sm:flex-row items-center gap-2.5">
            <a
              href={directWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-native w-full sm:w-auto min-h-[48px] px-5 rounded-[20px] border border-[#C9A24B]/60 bg-[#FFFDFB] text-[#6D1B3B] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#FDE7F0] whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 text-[#C2185B]" />
              <span>WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => onStartBooking()}
              className="btn-native w-full sm:w-auto min-h-[48px] px-7 rounded-[20px] bg-[#C2185B] text-white text-sm font-semibold shadow-md hover:bg-[#AD1457] whitespace-nowrap"
            >
              {BRAND_CONFIG.ctaPrimary}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
