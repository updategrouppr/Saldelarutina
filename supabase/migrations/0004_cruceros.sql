-- Cruceros curados (no hay API de precios de cruceros; se cargan a mano).
create table if not exists cruceros (
  id                    text primary key,                  -- rc-sju-caribe-sur-2027-02-14
  naviera               text not null,
  barco                 text not null,
  puerto                text not null default 'San Juan',
  destino               text not null,                     -- Caribe Sur
  escalas               text[] not null default '{}',      -- {San Juan,Aruba,Curazao,San Juan}
  salida                date not null,
  noches                int  not null check (noches between 1 and 60),
  precio_cents          int  not null check (precio_cents > 0),   -- desde, por persona
  precio_anterior_cents int,
  cabina                text not null default 'Interior',
  incluye               text not null default 'Comidas principales y entretenimiento a bordo',
  enlace                text,                               -- enlace de afiliado de Expedia
  revisado_en           timestamptz not null default now(),
  vence_en              date not null,
  estado                text not null default 'borrador' check (estado in ('borrador','publicado','vencido'))
);

alter table cruceros enable row level security;
create policy "cruceros publicos" on cruceros for select using (estado in ('publicado','vencido'));
create policy "editores ven cruceros" on cruceros for select to authenticated using (public.soy_editor());
create policy "editores escriben cruceros" on cruceros for all to authenticated using (public.soy_editor()) with check (public.soy_editor());

grant all on cruceros to service_role;
grant select on cruceros to anon, authenticated;
grant insert, update, delete on cruceros to authenticated;
