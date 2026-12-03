import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Logo oficial de Valentina: monograma caligráfico V con corona floral y aro dorado.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({size = 'md'}) => {
  const dim =
    size === 'sm' ? 'w-10 h-10' : size === 'lg' ? 'w-24 h-24' : 'w-12 h-12';

  return (
    <div
      className={`${dim} rounded-full p-[2px] bg-gradient-to-br from-[#F4DC96] via-[#C9A24B] to-[#9E7724] shadow-md shadow-[#6D1B3B]/15 shrink-0`}
      aria-hidden="true"
    >
      <div className="w-full h-full rounded-full bg-gradient-to-b from-[#FFFDFB] via-[#FFF6FA] to-[#FDE7F0] flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
          <defs>
            <linearGradient id="valGold" x1="12" y1="10" x2="68" y2="70" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F5DE9B" />
              <stop offset="50%" stopColor="#C9A24B" />
              <stop offset="100%" stopColor="#9A7220" />
            </linearGradient>
            <linearGradient id="valWine" x1="22" y1="20" x2="56" y2="60" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D81B60" />
              <stop offset="55%" stopColor="#C2185B" />
              <stop offset="100%" stopColor="#6D1B3B" />
            </linearGradient>
          </defs>

          {/* Filigrana interior sutil */}
          <circle
            cx="40"
            cy="40"
            r="34"
            stroke="url(#valGold)"
            strokeWidth="0.9"
            strokeOpacity="0.55"
            strokeDasharray="2 3"
          />

          {/* Destello superior tipo joya */}
          <path
            d="M40 9L41.8 14.2L47 16L41.8 17.8L40 23L38.2 17.8L33 16L38.2 14.2L40 9Z"
            fill="url(#valGold)"
          />
          <circle cx="29" cy="15" r="1.2" fill="#C2185B" fillOpacity="0.5" />
          <circle cx="51" cy="15" r="1.2" fill="#C2185B" fillOpacity="0.5" />

          {/* Pétalos laterales rosados */}
          <path
            d="M14 43C15 54 24 63 36 66C28 60 22 52 19 42C17.5 38 14.5 39 14 43Z"
            fill="#F8C8DC"
          />
          <path
            d="M66 43C65 54 56 63 44 66C52 60 58 52 61 42C62.5 38 65.5 39 66 43Z"
            fill="#F8C8DC"
          />

          {/* Ramas doradas estilizadas */}
          <path
            d="M17 44C19 55 27 63 39 66.5"
            stroke="url(#valGold)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M63 44C61 55 53 63 41 66.5"
            stroke="url(#valGold)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Monograma caligráfico "V" de Valentina */}
          <path
            d="M23.5 27.5C26.5 26 30 27.5 31.8 32L39.8 52.5L48.4 31.5C49.8 28 52.8 26.5 55.8 27.5C53.4 29.5 51.8 32 50 36.2L40.6 58.2C39.9 59.8 38.1 59.8 37.4 58.2L26.8 33.4C25.6 30.6 24.8 28.8 23.5 27.5Z"
            fill="url(#valWine)"
          />
          {/* Pincelada de brillo dorado en el trazo */}
          <path
            d="M41.2 53.5L51.5 31.5"
            stroke="url(#valGold)"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeOpacity="0.85"
          />
        </svg>
      </div>
    </div>
  );
};

interface BrushTitleProps {
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
}

/**
 * Título editorial limpio con un acento sutil en dorado debajo del encabezado.
 */
export const BrushTitle: React.FC<BrushTitleProps> = ({
  title,
  subtitle,
  align = 'left',
}) => {
  return (
    <div className={align === 'center' ? 'text-center' : 'text-left'}>
      <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#6D1B3B] leading-tight text-balance">
        {title}
      </h2>
      <div
        className={`mt-1.5 h-[2px] w-12 rounded-full bg-gradient-to-r from-[#C9A24B] to-[#C2185B]/45 ${
          align === 'center' ? 'mx-auto' : ''
        }`}
        aria-hidden="true"
      />
      {subtitle && (
        <p className="mt-2 text-sm text-[#6D1B3B]/80 leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};
