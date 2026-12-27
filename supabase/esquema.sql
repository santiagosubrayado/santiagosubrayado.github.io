-- Pega todo este archivo en Supabase > SQL Editor y presiona Run. Una sola vez.

create table public.administradores (user_id uuid primary key references auth.users on delete cascade);

create table public.libros (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (length(titulo) between 1 and 200),
  autor text not null check (length(autor) between 1 and 200),
  anio int not null, genero text default '', puntaje int not null check (puntaje between 1 and 5),
  resena text default '', cita text default '', recomendado boolean not null default false,
  recomendado_para text default '', portada text default '', creado timestamptz not null default now()
);
create table public.lugares (
  id uuid primary key default gen_random_uuid(),
  nombre text not null, tipo text not null, comuna text not null, direccion text default '',
  descripcion text default '', enlace text default '', foto text default '',
  visitado boolean not null default false, creado timestamptz not null default now()
);
create table public.fotos (
  id uuid primary key default gen_random_uuid(),
  imagen text not null, pie text default '', lugar text default '', creado timestamptz not null default now()
);
create table public.comentarios (
  id uuid primary key default gen_random_uuid(),
  libro_id uuid not null references public.libros on delete cascade,
  nombre text not null check (length(trim(nombre)) between 1 and 60),
  texto text not null check (length(trim(texto)) between 1 and 1500),
  aprobado boolean not null default false, creado timestamptz not null default now()
);

-- ¿Quien está conectado administra el sitio?
create function public.es_admin() returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.administradores where user_id = (select auth.uid())) $$;
grant execute on function public.es_admin() to anon, authenticated;

alter table public.administradores enable row level security;  -- sin políticas: nadie la lee desde la web
alter table public.libros enable row level security;
alter table public.lugares enable row level security;
alter table public.fotos enable row level security;
alter table public.comentarios enable row level security;

revoke all on public.administradores, public.libros, public.lugares, public.fotos, public.comentarios from anon, authenticated;
grant select on public.libros, public.lugares, public.fotos, public.comentarios to anon, authenticated;
grant insert, update, delete on public.libros, public.lugares, public.fotos to authenticated;
grant update, delete on public.comentarios to authenticated;
-- Al comentar solo se envían estas tres columnas: nadie puede aprobarse a sí mismo.
grant insert (libro_id, nombre, texto) on public.comentarios to anon, authenticated;

create policy "leer libros" on public.libros for select using (true);
create policy "leer lugares" on public.lugares for select using (true);
create policy "leer fotos" on public.fotos for select using (true);
create policy "leer aprobados" on public.comentarios for select using (aprobado or public.es_admin());
create policy "comentar" on public.comentarios for insert with check (not aprobado);

create policy "administrar libros" on public.libros for all to authenticated using (public.es_admin()) with check (public.es_admin());
create policy "administrar lugares" on public.lugares for all to authenticated using (public.es_admin()) with check (public.es_admin());
create policy "administrar fotos" on public.fotos for all to authenticated using (public.es_admin()) with check (public.es_admin());
create policy "moderar" on public.comentarios for update to authenticated using (public.es_admin()) with check (public.es_admin());
create policy "borrar comentarios" on public.comentarios for delete to authenticated using (public.es_admin());

-- Almacén de imágenes: todos las ven, solo tú las subes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 5242880, array['image/jpeg']);
create policy "subir imagenes" on storage.objects for insert to authenticated with check (bucket_id = 'fotos' and public.es_admin());
