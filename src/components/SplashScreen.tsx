import React, {useEffect, useState} from 'react';
import {BRAND_CONFIG} from '../config/brand';
import {BrandLogo} from './BrandMotifs';

interface SplashScreenProps {
  visible: boolean;
  fading?: boolean;
  businessName: string;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  visible,
  fading = false,
  businessName,
}) => {
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    if (!visible) return;
    const t1 = setTimeout(() => setProgress(55), 180);
    const t2 = setTimeout(() => setProgress(100), 1100);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-b from-[#FDE7F0] via-[#F8C8DC] to-[#F3B6D0] px-6 transition-opacity duration-700 ease-out ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center text-center">
        <div className="transition-transform duration-700 ease-out scale-100">
          <BrandLogo size="lg" />
        </div>
        <h1 className="mt-5 font-display text-5xl sm:text-6xl font-bold text-[#6D1B3B] tracking-tight">
          {businessName}
        </h1>
        <p className="mt-2 text-xs sm:text-sm font-medium tracking-wider text-[#6D1B3B]/80">
          {BRAND_CONFIG.heroMotto}
        </p>
        <p className="mt-1 text-[11px] text-[#C2185B] font-medium">
          {BRAND_CONFIG.pillars}
        </p>
        <div className="mt-7 w-44 h-1.5 rounded-full bg-[#FFFDFB]/65 overflow-hidden shadow-inner">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#C2185B] to-[#C9A24B] transition-all duration-[1400ms] ease-out"
            style={{width: `${progress}%`}}
          />
        </div>
      </div>
    </div>
  );
};
