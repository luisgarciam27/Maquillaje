/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, {useEffect, useState} from 'react';
import {
  CalendarHeart,
  ClipboardList,
  Home as HomeIcon,
  Lock,
  Sparkles,
} from 'lucide-react';
import {AdminPanel} from './components/AdminPanel';
import {BookingSuccess} from './components/BookingSuccess';
import {BookingWizard} from './components/BookingWizard';
import {BrandLogo} from './components/BrandMotifs';
import {HomePortal} from './components/HomePortal';
import {LookDetailSheet} from './components/LookDetailSheet';
import {MyAppointmentsView} from './components/MyAppointmentsView';
import {OfflineBanner, PWAInstallButton} from './components/PWAControls';
import {ServicesView} from './components/ServicesView';
import {SplashScreen} from './components/SplashScreen';
import {BookingProvider, useBooking} from './context/BookingContext';
import {Appointment, GalleryItem, Service, ServiceCategory} from './types/booking';

type ClientTab = 'inicio' | 'servicios' | 'reservar' | 'mis-citas';

function AppShell() {
  const {settings} = useBooking();
  const [showSplash, setShowSplash] = useState(true);
  const [fadingSplash, setFadingSplash] = useState(false);
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(
    () => window.location.pathname === '/admin'
  );
  const [activeTab, setActiveTab] = useState<ClientTab>(() => {
    const param = new URLSearchParams(window.location.search).get('tab');
    if (param === 'reservar' || param === 'servicios' || param === 'mis-citas') {
      return param;
    }
    return 'inicio';
  });

  const [categoryFilter, setCategoryFilter] = useState<ServiceCategory | 'all'>(
    'all'
  );
  const [preselectedServices, setPreselectedServices] = useState<string[]>([]);
  const [completedAppointment, setCompletedAppointment] =
    useState<Appointment | null>(null);

  const [inspectedService, setInspectedService] = useState<Service | null>(null);
  const [inspectedGallery, setInspectedGallery] = useState<GalleryItem | null>(
    null
  );

  // Splash de bienvenida pausado y elegante estilo app nativa
  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadingSplash(true), 2200);
    const hideTimer = setTimeout(() => setShowSplash(false), 2900);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  // Sincronización con History API para /admin y atrás en el navegador
  useEffect(() => {
    const onPop = () => {
      setIsAdminRoute(window.location.pathname === '/admin');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigateAdmin = (enter: boolean) => {
    const nextPath = enter ? '/admin' : '/';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setIsAdminRoute(enter);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const goTab = (tab: ClientTab) => {
    if (isAdminRoute) navigateAdmin(false);
    setCompletedAppointment(null);
    setActiveTab(tab);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleStartBooking = (serviceIds: string[] = []) => {
    setPreselectedServices(serviceIds);
    setCompletedAppointment(null);
    setActiveTab('reservar');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleBrowseCategory = (cat: ServiceCategory | 'all') => {
    setCategoryFilter(cat);
    setActiveTab('servicios');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <SplashScreen
        visible={showSplash}
        fading={fadingSplash}
        businessName={settings.businessName}
      />

      {/* Header superior compacto con confeti dorado sutil y contrato de 3 zonas */}
      <header className="sticky top-0 z-30 h-14 sm:h-16 bg-[#FFFDFB]/85 backdrop-blur-md border-b border-[#F8C8DC] pt-safe overflow-hidden">
        {/* Confeti dorado sutil en el header */}
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full opacity-45"
          aria-hidden="true"
        >
          <circle cx="8%" cy="28%" r="2" fill="#C9A24B" />
          <circle cx="22%" cy="72%" r="1.5" fill="#C2185B" />
          <circle cx="48%" cy="24%" r="2" fill="#C9A24B" />
          <circle cx="76%" cy="68%" r="1.5" fill="#C9A24B" />
          <circle cx="91%" cy="30%" r="2" fill="#C2185B" />
        </svg>

        <div className="relative mx-auto max-w-6xl h-full px-4 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zona 1: Marca */}
          <button
            type="button"
            onClick={() => goTab('inicio')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
          >
            <BrandLogo size="sm" />
            <span className="font-display italic text-2xl sm:text-[26px] font-bold text-[#6D1B3B] leading-none">
              {settings.businessName}
            </span>
          </button>

          {/* Zona 2: Enlaces de navegación en escritorio */}
          {!isAdminRoute && (
            <nav
              aria-label="Navegación principal"
              className="hidden md:flex items-center gap-6 text-sm font-medium text-[#6D1B3B]/80"
            >
              <button
                type="button"
                onClick={() => goTab('inicio')}
                className={`whitespace-nowrap shrink-0 hover:text-[#C2185B] transition-colors ${
                  activeTab === 'inicio' ? 'text-[#C2185B] font-semibold' : ''
                }`}
              >
                Inicio
              </button>
              <button
                type="button"
                onClick={() => goTab('servicios')}
                className={`whitespace-nowrap shrink-0 hover:text-[#C2185B] transition-colors ${
                  activeTab === 'servicios' ? 'text-[#C2185B] font-semibold' : ''
                }`}
              >
                Servicios
              </button>
              <button
                type="button"
                onClick={() => handleStartBooking()}
                className={`whitespace-nowrap shrink-0 hover:text-[#C2185B] transition-colors ${
                  activeTab === 'reservar' ? 'text-[#C2185B] font-semibold' : ''
                }`}
              >
                Reservar
              </button>
              <button
                type="button"
                onClick={() => goTab('mis-citas')}
                className={`whitespace-nowrap shrink-0 hover:text-[#C2185B] transition-colors ${
                  activeTab === 'mis-citas' ? 'text-[#C2185B] font-semibold' : ''
                }`}
              >
                Mis citas
              </button>
            </nav>
          )}

          {/* Zona 3: Acción primaria */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact />
            {!isAdminRoute && (
              <button
                type="button"
                onClick={() => handleStartBooking()}
                className="hidden sm:inline-flex btn-native min-h-[40px] px-4 rounded-xl bg-[#C2185B] text-white text-xs font-semibold items-center gap-1.5 hover:bg-[#AD1457] whitespace-nowrap shrink-0"
              >
                <span>¡Reserva ahora!</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <OfflineBanner />

      {/* Contenido principal */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 pt-5 pb-24 md:pb-12">
        {isAdminRoute ? (
          <AdminPanel onExitAdmin={() => navigateAdmin(false)} />
        ) : completedAppointment ? (
          <BookingSuccess
            appointment={completedAppointment}
            onGoMyAppointments={() => goTab('mis-citas')}
            onGoHome={() => goTab('inicio')}
          />
        ) : (
          <>
            {activeTab === 'inicio' && (
              <HomePortal
                onStartBooking={handleStartBooking}
                onBrowseCategory={handleBrowseCategory}
                onInspectService={(s) => setInspectedService(s)}
                onInspectGallery={(g) => setInspectedGallery(g)}
              />
            )}
            {activeTab === 'servicios' && (
              <ServicesView
                key={categoryFilter}
                initialCategory={categoryFilter}
                onStartBooking={handleStartBooking}
                onInspectService={(s) => setInspectedService(s)}
              />
            )}
            {activeTab === 'reservar' && (
              <BookingWizard
                key={preselectedServices.join(',')}
                initialServiceIds={preselectedServices}
                onCompleted={(apt) => {
                  setCompletedAppointment(apt);
                  window.scrollTo({top: 0, behavior: 'smooth'});
                }}
                onCancel={() => goTab('inicio')}
              />
            )}
            {activeTab === 'mis-citas' && (
              <MyAppointmentsView onStartBooking={() => handleStartBooking()} />
            )}
          </>
        )}
      </main>

      {/* Footer discreto con enlace a /admin */}
      {!isAdminRoute && (
        <footer className="hidden md:block border-t border-[#F8C8DC] bg-[#FFFDFB]/65 py-6">
          <div className="mx-auto max-w-6xl px-4 flex items-center justify-between text-xs text-[#6D1B3B]/75">
            <span>
              {settings.businessName} · {settings.studioAddress}
            </span>
            <button
              type="button"
              onClick={() => navigateAdmin(true)}
              className="inline-flex items-center gap-1.5 font-semibold text-[#6D1B3B] hover:text-[#C2185B]"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Acceso Admin</span>
            </button>
          </div>
        </footer>
      )}

      {/* Barra de navegación inferior fija estilo app móvil */}
      {!isAdminRoute && (
        <nav
          aria-label="Navegación inferior móvil"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFDFB]/95 backdrop-blur-md border-t border-[#F8C8DC] pb-safe shadow-[0_-6px_24px_rgba(109,27,59,0.08)]"
        >
          <div className="grid grid-cols-4 items-center h-16">
            <button
              type="button"
              onClick={() => goTab('inicio')}
              className={`btn-native min-h-[48px] flex flex-col items-center justify-center ${
                activeTab === 'inicio' && !completedAppointment
                  ? 'text-[#C2185B]'
                  : 'text-[#6D1B3B]/65'
              }`}
            >
              <HomeIcon className="w-5 h-5" />
              <span className="text-[10px] font-semibold mt-1">Inicio</span>
            </button>

            <button
              type="button"
              onClick={() => goTab('servicios')}
              className={`btn-native min-h-[48px] flex flex-col items-center justify-center ${
                activeTab === 'servicios'
                  ? 'text-[#C2185B]'
                  : 'text-[#6D1B3B]/65'
              }`}
            >
              <Sparkles className="w-5 h-5" />
              <span className="text-[10px] font-semibold mt-1">Servicios</span>
            </button>

            <button
              type="button"
              onClick={() => handleStartBooking()}
              className={`btn-native min-h-[48px] flex flex-col items-center justify-center ${
                activeTab === 'reservar' || completedAppointment
                  ? 'text-[#C2185B]'
                  : 'text-[#6D1B3B]/65'
              }`}
            >
              <CalendarHeart className="w-5 h-5" />
              <span className="text-[10px] font-semibold mt-1">Reservar</span>
            </button>

            <button
              type="button"
              onClick={() => goTab('mis-citas')}
              className={`btn-native min-h-[48px] flex flex-col items-center justify-center ${
                activeTab === 'mis-citas'
                  ? 'text-[#C2185B]'
                  : 'text-[#6D1B3B]/65'
              }`}
            >
              <ClipboardList className="w-5 h-5" />
              <span className="text-[10px] font-semibold mt-1">Mis citas</span>
            </button>
          </div>
        </nav>
      )}

      {/* Enlace discreto a Admin en móvil al pie del scroll */}
      {!isAdminRoute && (
        <div className="md:hidden pb-24 pt-2 text-center">
          <button
            type="button"
            onClick={() => navigateAdmin(true)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6D1B3B]/65 hover:text-[#C2185B] min-h-[40px] px-4"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Panel Admin</span>
          </button>
        </div>
      )}

      {/* Modal de detalle estilo Netflix/Disney+ */}
      <LookDetailSheet
        service={inspectedService}
        galleryItem={inspectedGallery}
        onClose={() => {
          setInspectedService(null);
          setInspectedGallery(null);
        }}
        onReserveService={(id) => handleStartBooking([id])}
        onReserveAny={() => handleStartBooking()}
      />
    </div>
  );
}

export default function App() {
  return (
    <BookingProvider>
      <AppShell />
    </BookingProvider>
  );
}
