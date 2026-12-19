-- Sal de la Rutina · esquema inicial
-- Dinero en centavos (enteros) con moneda. Fechas y horas en UTC.
-- Ejecutar en Supabase: SQL Editor → pegar → Run.

create extension if not exists "pgcrypto";

-- ---------- Catálogo de destinos ----------
create table if not exists destinos (
  codigo      text primary key,           -- IATA de ciudad o aeropuerto (MAD)
  ciudad      text not null,
  pais        text not null default '',
  pais_codigo text not null default '',
  region      text not null default 'Otros'
);

-- ---------- Observaciones de precio (historial del robot) ----------
create table if not exists observaciones (
  id            bigint generated always as identity primary key,
  origen        text not null,
  destino       text not null,
  salida        date not null,
  regreso       date,
  precio_cents  integer not null check (precio_cents > 0),
  moneda        text not null default 'USD',
  aerolinea     text,
  escalas       smallint,
  enlace        text,
  fuente        text not null default 'travelpayouts',
  encontrado_en timestamptz,               -- cuándo lo vio la fuente
  observado_en  timestamptz not null default now()
);
create index if not exists observaciones_ruta on observaciones (origen, destino, salida, regreso, observado_en desc);

-- ---------- Ofertas (lo que se publica en la web) ----------
create table if not exists ofertas (
  id                     text primary key,  -- sju-mad-2027-05-08-2027-05-15
  origen                 text not null,
  destino                text not null references destinos(codigo),
  salida                 date not null,
  regreso                date,
  precio_cents           integer not null check (precio_cents > 0),
  precio_anterior_cents  integer,           -- solo con evidencia comparable
  referencia_cents       integer,           -- mediana usada para "precio bajo"
  dias_observados        integer not null default 0,
  moneda                 text not null default 'USD',
  aerolinea              text not null default '',
  escalas                smallint not null default 0,
  equipaje               text not null default 'Por confirmar con el proveedor.',
  vendedor               text not null default 'Aviasales',
  enlace                 text,
  origen_dato            text not null default 'robot' check (origen_dato in ('robot','manual')),
  estado                 text not null default 'publicada' check (estado in ('borrador','revisada','publicada','vencida')),
  revisado_en            timestamptz not null default now(),
  vence_en               date not null,
  creado_en              timestamptz not null default now(),
  actualizado_en         timestamptz not null default now()
);
create index if not exists ofertas_publicadas on ofertas (estado, origen, precio_cents);

-- ---------- Perfiles y alertas ----------
create table if not exists perfiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  origen       text not null default 'SJU',
  frecuencia   text not null default 'diaria' check (frecuencia in ('inmediata','diaria')),
  premium_hasta timestamptz,                -- lo actualiza Stripe en V2
  es_editor    boolean not null default false,
  creado_en    timestamptz not null default now()
);

create table if not exists alertas (
  id                uuid primary key default gen_random_uuid(),
  usuario_id        uuid not null references perfiles(id) on delete cascade,
  origen            text not null,
  region            text not null default 'Cualquier lugar',
  mes               smallint check (mes between 1 and 12),
  presupuesto_cents integer not null check (presupuesto_cents > 0), -- "menos de": comparación estricta
  activa            boolean not null default true,
  creada_en         timestamptz not null default now()
);
create index if not exists alertas_activas on alertas (activa, origen);

-- ---------- Avisos enviados (evita duplicados) ----------
create table if not exists avisos (
  id           bigint generated always as identity primary key,
  alerta_id    uuid not null references alertas(id) on delete cascade,
  oferta_id    text not null references ofertas(id) on delete cascade,
  precio_cents integer not null,
  canal        text not null default 'correo',
  clave        text not null unique,        -- alerta + itinerario + precio + canal
  enviado_en   timestamptz not null default now()
);
create index if not exists avisos_por_alerta on avisos (alerta_id, enviado_en desc);

-- ---------- Ejecuciones del robot ----------
create table if not exists ejecuciones (
  id             bigint generated always as identity primary key,
  empezo_en      timestamptz not null default now(),
  termino_en     timestamptz,
  consultas      integer not null default 0,
  observaciones  integer not null default 0,
  ofertas        integer not null default 0,
  avisos         integer not null default 0,
  errores        text
);

-- ---------- Seguridad por fila ----------
alter table destinos      enable row level security;
alter table observaciones enable row level security;
alter table ofertas       enable row level security;
alter table perfiles      enable row level security;
alter table alertas       enable row level security;
alter table avisos        enable row level security;
alter table ejecuciones   enable row level security;

-- Público: ve destinos y ofertas publicadas o vencidas. El robot usa la llave de servicio y no pasa por RLS.
create policy "destinos publicos" on destinos for select using (true);
create policy "ofertas publicas" on ofertas for select using (estado in ('publicada','vencida'));

-- Editores: gestionan ofertas desde /admin.
create policy "editores ven todo" on ofertas for select using (exists (select 1 from perfiles p where p.id = auth.uid() and p.es_editor));
create policy "editores escriben" on ofertas for all using (exists (select 1 from perfiles p where p.id = auth.uid() and p.es_editor))
  with check (exists (select 1 from perfiles p where p.id = auth.uid() and p.es_editor));

-- Miembros: solo lo suyo.
create policy "mi perfil" on perfiles for select using (id = auth.uid());
create policy "editar mi perfil" on perfiles for update using (id = auth.uid())
  with check (id = auth.uid() and es_editor = (select es_editor from perfiles where id = auth.uid()) and premium_hasta is not distinct from (select premium_hasta from perfiles where id = auth.uid()));
create policy "mis alertas" on alertas for all using (usuario_id = auth.uid()) with check (usuario_id = auth.uid());
create policy "mis avisos" on avisos for select using (exists (select 1 from alertas a where a.id = alerta_id and a.usuario_id = auth.uid()));

-- Crear perfil al registrarse.
create or replace function crear_perfil() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into perfiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;
drop trigger if exists al_registrarse on auth.users;
create trigger al_registrarse after insert on auth.users for each row execute function crear_perfil();
