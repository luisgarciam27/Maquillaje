-- ============================================================================
-- ESQUEMA SUPABASE PARA PWA DE MAQUILLAJE PROFESIONAL (PERÚ)
-- Zona horaria recomendada en consultas: America/Lima
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Tabla de Servicios
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  category text not null check (category in ('promocion', 'novias', 'quinceaneras', 'eventos', 'peinado')),
  duration_minutes integer not null check (duration_minutes > 0),
  price_pen numeric(10, 2) not null check (price_pen >= 0),
  image_url text,
  featured boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Tabla de Clientas
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  whatsapp text not null unique check (whatsapp ~ '^9[0-9]{8}$'),
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Tabla de Citas
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique,
  client_id uuid references public.clients(id) on delete set null,
  client_name text not null,
  client_whatsapp text not null check (client_whatsapp ~ '^9[0-9]{8}$'),
  service_ids jsonb not null default '[]'::jsonb,
  service_names text not null,
  total_duration_minutes integer not null check (total_duration_minutes > 0),
  total_price_pen numeric(10, 2) not null check (total_price_pen >= 0),
  appointment_date date not null,
  start_time text not null, -- formato HH:mm (24h, America/Lima)
  end_time text not null,   -- formato HH:mm (24h, America/Lima)
  location_type text not null check (location_type in ('estudio', 'domicilio')),
  address text default '',
  notes text default '',
  status text not null default 'pendiente' check (status in ('pendiente', 'confirmada', 'completada', 'cancelada')),
  source text not null default 'web' check (source in ('web', 'manual')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_appointments_date on public.appointments(appointment_date);
create index if not exists idx_appointments_whatsapp on public.appointments(client_whatsapp);
create index if not exists idx_appointments_status on public.appointments(status);

-- 4. Tabla de Configuración del Negocio (1 fila única)
create table if not exists public.settings (
  id integer primary key default 1 check (id = 1),
  business_name text not null default 'Valentina',
  business_whatsapp text not null default '999888777',
  studio_address text not null default 'Av. Primavera 1240, Santiago de Surco, Lima',
  admin_pin text not null default '2026',
  buffer_minutes integer not null default 15,
  deposit_enabled boolean not null default true,
  deposit_amount_pen numeric(10, 2) not null default 40,
  deposit_instructions text not null default 'Yape / Plin al 999 888 777 a nombre de Valentina. Envía tu constancia por WhatsApp para confirmar tu cupo.',
  weekly_schedule jsonb not null default '{
    "mon": {"enabled": true, "open": "09:00", "close": "20:00"},
    "tue": {"enabled": true, "open": "09:00", "close": "20:00"},
    "wed": {"enabled": true, "open": "09:00", "close": "20:00"},
    "thu": {"enabled": true, "open": "09:00", "close": "20:00"},
    "fri": {"enabled": true, "open": "08:00", "close": "21:00"},
    "sat": {"enabled": true, "open": "07:00", "close": "21:00"},
    "sun": {"enabled": true, "open": "08:00", "close": "16:00"}
  }'::jsonb,
  updated_at timestamptz not null default now()
);

-- 5. Tabla de Días Bloqueados / Feriados
create table if not exists public.blocked_dates (
  id uuid primary key default gen_random_uuid(),
  blocked_date date not null unique,
  reason text not null default 'No disponible',
  created_at timestamptz not null default now()
);

-- 6. Tabla de Galería de Trabajos (Portal Showcase)
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  occasion text not null,
  image_url text not null,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- POLÍTICAS RLS (Row Level Security)
-- ============================================================================
alter table public.services enable row level security;
alter table public.clients enable row level security;
alter table public.appointments enable row level security;
alter table public.settings enable row level security;
alter table public.blocked_dates enable row level security;
alter table public.gallery_items enable row level security;

-- Lectura pública de catálogo, horarios y bloqueos
create policy "Lectura pública de servicios" on public.services for select using (true);
create policy "Escritura admin servicios" on public.services for all using (true) with check (true);

create policy "Lectura pública de configuración" on public.settings for select using (true);
create policy "Actualización admin configuración" on public.settings for all using (true) with check (true);

create policy "Lectura pública días bloqueados" on public.blocked_dates for select using (true);
create policy "Gestión admin días bloqueados" on public.blocked_dates for all using (true) with check (true);

create policy "Lectura pública galería" on public.gallery_items for select using (true);
create policy "Gestión admin galería" on public.gallery_items for all using (true) with check (true);

-- Citas y clientas: creación pública y consulta por WhatsApp
create policy "Lectura citas" on public.appointments for select using (true);
create policy "Creación citas" on public.appointments for insert with check (true);
create policy "Actualización citas" on public.appointments for update using (true) with check (true);

create policy "Lectura clientas" on public.clients for select using (true);
create policy "Registro clientas" on public.clients for insert with check (true);
create policy "Actualización clientas" on public.clients for update using (true) with check (true);

-- ============================================================================
-- DATOS INICIALES (SEED)
-- ============================================================================
insert into public.settings (id) values (1) on conflict (id) do nothing;

insert into public.services (name, description, category, duration_minutes, price_pen, featured, sort_order)
values
  ('Maquillaje de promoción', 'Look elegante, luminoso y juvenil pensado para resistir toda tu fiesta de graduación, fotos y pista de baile.', 'promocion', 90, 120.00, true, 1),
  ('Maquillaje social', 'Acabado sofisticado y duradero ideal para invitadas de bodas, cenas, cócteles y celebraciones especiales.', 'eventos', 60, 80.00, false, 2),
  ('Maquillaje de novia', 'Preparación intensiva de piel, técnica blindada de alta definición y diseño personalizado para brillar en tu gran día.', 'novias', 120, 250.00, true, 3),
  ('Peinado', 'Ondas Hollywood, recogidos románticos, semirecogidos con trenzas o sleek bun con fijación profesional.', 'peinado', 60, 70.00, false, 4),
  ('Combo maquillaje + peinado', 'La experiencia completa para promoción, quinceañera o evento. Incluye pestañas de mink y preparación de cabello.', 'promocion', 150, 170.00, true, 5),
  ('Prueba de maquillaje', 'Sesión previa de asesoría de colorimetría y diseño completo del look para novias y quinceañeras.', 'novias', 60, 60.00, false, 6);
