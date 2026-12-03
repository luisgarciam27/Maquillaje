# Guía Rápida de Personalización y Despliegue (Vercel + Supabase)

## 1. Personalizar Nombre, Logo, Colores y Textos
- **Nombre, WhatsApp, PIN por defecto y textos**: edita `src/config/brand.ts` (constante `BRAND_CONFIG`).
- **Nombre de la app instalada (PWA)**: actualiza `name` y `short_name` en `vite.config.ts` (sección `VitePWA.manifest`), `index.html` (`<title>` y `apple-mobile-web-app-title`) y `metadata.json`.
- **Logo e íconos**: reemplaza `public/icon.svg`, `public/pwa-192x192.png`, `public/pwa-512x512.png`, `public/pwa-maskable-512x512.png` y `public/apple-touch-icon.png`, o personaliza el componente `BrandLogo` en `src/components/BrandMotifs.tsx`.
- **Servicios y horarios iniciales**: puedes editarlos directamente desde el **Panel Admin** (`/admin`, PIN inicial `2026`) o modificar los valores iniciales en `src/data/demoData.ts`.

## 2. Conectar Supabase (Opcional — Modo Demo incluido)
1. Crea un proyecto gratuito en [Supabase](https://supabase.com).
2. Abre el **SQL Editor** de Supabase y ejecuta el contenido completo de `supabase/schema.sql`.
3. En Vercel (o en tu archivo `.env`), agrega:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Si estas variables no están definidas, la aplicación funciona automáticamente en **Modo Demo Local** guardando datos en el dispositivo.

## 3. Despliegue en Vercel
1. Sube el repositorio a GitHub.
2. Importa el proyecto en Vercel (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
3. El archivo `vercel.json` incluido asegura que la ruta `/admin` funcione directamente al recargar la página.
