-- Aportes de la comunidad. Ejecutar una sola vez, después de esquema.sql.

create table public.aportes (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('opinion', 'libreria', 'cafe', 'autor')),
  titulo text not null check (length(trim(titulo)) between 1 and 200),
  detalle text not null default '' check (length(detalle) <= 200),
  texto text not null check (length(trim(texto)) between 1 and 1500),
  puntaje int check (puntaje between 1 and 5),
  direccion text not null default '' check (length(direccion) <= 200),
  enlace text not null default '' check (enlace = '' or (length(enlace) <= 300 and enlace ~* '^https?://')),
  datos text[] not null default '{}' check (cardinality(datos) <= 5 and datos <@ array['Silencioso', 'Con enchufes', 'Mesas amplias', 'Wifi', 'Terraza']),
  nombre text not null check (length(trim(nombre)) between 1 and 60),
  aprobado boolean not null default false,
  creado timestamptz not null default now()
);

-- Freno contra envíos masivos: máximo 60 aportes sin revisar por hora en todo el sitio.
create function public.hay_cupo() returns boolean language sql stable security definer set search_path = ''
as $$ select count(*) < 60 from public.aportes where not aprobado and creado > now() - interval '1 hour' $$;
grant execute on function public.hay_cupo() to anon, authenticated;

alter table public.aportes enable row level security;
revoke all on public.aportes from anon, authenticated;
grant select on public.aportes to anon, authenticated;
grant update, delete on public.aportes to authenticated;
-- "aprobado" no está en la lista: nadie puede publicarse a sí mismo.
grant insert (tipo, titulo, detalle, texto, puntaje, direccion, enlace, datos, nombre) on public.aportes to anon, authenticated;

create policy "leer aportes aprobados" on public.aportes for select using (aprobado or public.es_admin());
create policy "aportar" on public.aportes for insert with check (not aprobado and public.hay_cupo());
create policy "moderar aportes" on public.aportes for update to authenticated using (public.es_admin()) with check (public.es_admin());
create policy "borrar aportes" on public.aportes for delete to authenticated using (public.es_admin());
