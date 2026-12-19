-- Arreglo de reglas: los visitantes (anon) no pueden leer "perfiles",
-- así que las reglas de editores fallaban y la web no podía leer ofertas.
-- Ahora se pregunta "¿soy editor?" con una función segura y solo para usuarios con sesión.

create or replace function public.soy_editor() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select es_editor from perfiles where id = auth.uid()), false)
$$;
revoke all on function public.soy_editor() from public;
grant execute on function public.soy_editor() to anon, authenticated;

drop policy if exists "editores ven todo" on ofertas;
drop policy if exists "editores escriben" on ofertas;
create policy "editores ven todo" on ofertas for select to authenticated using (public.soy_editor());
create policy "editores escriben" on ofertas for all to authenticated using (public.soy_editor()) with check (public.soy_editor());

-- Cada miembro solo puede cambiar su aeropuerto y frecuencia (no premium ni editor).
drop policy if exists "editar mi perfil" on perfiles;
create policy "editar mi perfil" on perfiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
revoke update on perfiles from authenticated;
grant update (origen, frecuencia) on perfiles to authenticated;
