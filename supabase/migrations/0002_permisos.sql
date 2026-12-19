-- Permisos para la API de Supabase.
-- Los proyectos nuevos de Supabase ya no dan permisos automáticos a las tablas
-- creadas con SQL. Sin esto, la API responde "permission denied" aunque la llave sea correcta.
-- Las reglas RLS de 0001 siguen decidiendo qué fila ve cada quien.

-- Robot (llave Secret): acceso completo.
grant usage on schema public to service_role, anon, authenticated;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

-- Visitantes y miembros: solo lo que permiten las reglas RLS.
grant select on destinos, ofertas to anon, authenticated;
grant insert, update, delete on ofertas to authenticated;          -- solo editores (RLS)
grant select, update on perfiles to authenticated;                 -- solo su perfil (RLS)
grant select, insert, update, delete on alertas to authenticated;  -- solo sus alertas (RLS)
grant select on avisos to authenticated;                           -- solo sus avisos (RLS)
grant usage on all sequences in schema public to authenticated;
