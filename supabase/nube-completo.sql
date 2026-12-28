-- Douglingo: base de datos completa para un proyecto NUEVO de Supabase.
-- Pegar todo en SQL Editor y pulsar Run UNA sola vez.
-- Va en una transacción: si algo falla, no se aplica nada.
-- Copia armada de supabase/migrations/ y supabase/seed.sql.

begin;

-- ===== 20261226000000_init.sql =====
-- =============================================================================
-- Little Explorers — esquema inicial (Fase 0)
--
-- Modelo multitenant:
--   tenant (familia o escuela) ── tenant_members (adultos con cuenta)
--                               └─ children (perfiles sin cuenta propia)
--                                    ├─ lesson_progress
--                                    ├─ word_mastery   (repetición espaciada)
--                                    ├─ rewards        (stickers, accesorios)
--                                    └─ play_sessions  (tiempo de uso)
--
-- Aislamiento: Row Level Security en todas las tablas. Un adulto solo ve las
-- filas de los tenants a los que pertenece. Los niños nunca se autentican.
-- Privacidad infantil: del niño solo se guarda apodo, avatar y año de nacimiento.
-- =============================================================================

create extension if not exists pgcrypto with schema extensions;

-- -----------------------------------------------------------------------------
-- Tipos
-- -----------------------------------------------------------------------------
create type public.tenant_kind as enum ('family', 'school');
create type public.member_role as enum ('owner', 'guardian', 'teacher');

-- -----------------------------------------------------------------------------
-- Utilidad: updated_at automático
-- -----------------------------------------------------------------------------
create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Tenants y miembros
-- -----------------------------------------------------------------------------
create table public.tenants (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 60),
  kind        public.tenant_kind not null default 'family',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.tenant_members (
  tenant_id   uuid not null references public.tenants (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  role        public.member_role not null default 'guardian',
  created_at  timestamptz not null default now(),
  primary key (tenant_id, user_id)
);
create index tenant_members_user_idx on public.tenant_members (user_id);

-- Registro del consentimiento parental (COPPA / GDPR-K / Google Play Families).
create table public.parental_consents (
  id              uuid primary key default gen_random_uuid(),
  tenant_id       uuid not null references public.tenants (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  policy_version  text not null check (char_length(policy_version) between 1 and 20),
  consented_at    timestamptz not null default now()
);
create index parental_consents_tenant_idx on public.parental_consents (tenant_id);

-- -----------------------------------------------------------------------------
-- Funciones de autorización (security definer para evitar recursión de RLS)
-- -----------------------------------------------------------------------------
create function public.is_tenant_member(p_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.tenant_members m
    where m.tenant_id = p_tenant_id
      and m.user_id = (select auth.uid())
  );
$$;

create function public.is_tenant_owner(p_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.tenant_members m
    where m.tenant_id = p_tenant_id
      and m.user_id = (select auth.uid())
      and m.role = 'owner'
  );
$$;

-- -----------------------------------------------------------------------------
-- Perfiles de niños
-- -----------------------------------------------------------------------------
create table public.children (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid not null references public.tenants (id) on delete cascade,
  nickname    text not null check (char_length(btrim(nickname)) between 1 and 20),
  avatar      text not null default 'fox' check (avatar ~ '^[a-z0-9_-]{1,30}$'),
  birth_year  smallint check (birth_year between 2010 and 2100),
  archived_at timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index children_tenant_idx on public.children (tenant_id);

-- Máximo 10 perfiles activos por familia (evita abuso; las escuelas no tienen tope aquí).
create function public.enforce_children_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_kind  public.tenant_kind;
  v_count int;
begin
  select kind into v_kind from public.tenants where id = new.tenant_id;
  if v_kind = 'family' then
    select count(*) into v_count
    from public.children
    where tenant_id = new.tenant_id and archived_at is null;
    if v_count >= 10 then
      raise exception 'A family can have at most 10 child profiles'
        using errcode = 'check_violation';
    end if;
  end if;
  return new;
end;
$$;

create trigger children_limit
  before insert on public.children
  for each row execute function public.enforce_children_limit();

-- Contraseña de dibujos (p. ej. ['dog','apple','star']). Tabla aparte y sin
-- políticas: solo accesible mediante las funciones de abajo, nunca se lee el hash.
create table public.child_secrets (
  child_id               uuid primary key references public.children (id) on delete cascade,
  picture_password_hash  text not null,
  updated_at             timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Catálogo de contenido (global, igual para todos los tenants)
-- El contenido completo (actividades, audios, imágenes) vive en la app; aquí
-- solo los identificadores para integridad referencial y reportes.
-- -----------------------------------------------------------------------------
create table public.worlds (
  id          text primary key check (id ~ '^[a-z0-9-]{1,40}$'),
  sort_order  int not null unique,
  title       text not null,
  min_age     smallint not null default 3
);

create table public.lessons (
  id          text primary key check (id ~ '^[a-z0-9-]{1,60}$'),
  world_id    text not null references public.worlds (id) on delete cascade,
  sort_order  int not null,
  title       text not null,
  is_boss     boolean not null default false,
  unique (world_id, sort_order)
);

create table public.words (
  id          text primary key check (id ~ '^[a-z0-9-]{1,60}$'),
  world_id    text not null references public.worlds (id) on delete cascade,
  text        text not null
);
create index lessons_world_idx on public.lessons (world_id);
create index words_world_idx on public.words (world_id);

-- -----------------------------------------------------------------------------
-- Datos de cada niño. tenant_id se copia del niño mediante trigger para que
-- el cliente no pueda falsearlo y para que RLS sea simple y rápido.
-- -----------------------------------------------------------------------------
create function public.set_tenant_from_child()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  select c.tenant_id into new.tenant_id
  from public.children c
  where c.id = new.child_id;
  if new.tenant_id is null then
    raise exception 'Unknown child %', new.child_id using errcode = 'foreign_key_violation';
  end if;
  return new;
end;
$$;

create table public.lesson_progress (
  child_id      uuid not null references public.children (id) on delete cascade,
  lesson_id     text not null references public.lessons (id) on delete cascade,
  tenant_id     uuid not null references public.tenants (id) on delete cascade,
  stars         smallint not null default 0 check (stars between 0 and 3),
  attempts      int not null default 0 check (attempts >= 0),
  completed_at  timestamptz,
  updated_at    timestamptz not null default now(),
  primary key (child_id, lesson_id)
);
create index lesson_progress_tenant_idx on public.lesson_progress (tenant_id);

-- Sistema Leitner: box 0 (nueva) .. 5 (dominada). next_review_at decide el repaso.
create table public.word_mastery (
  child_id        uuid not null references public.children (id) on delete cascade,
  word_id         text not null references public.words (id) on delete cascade,
  tenant_id       uuid not null references public.tenants (id) on delete cascade,
  box             smallint not null default 0 check (box between 0 and 5),
  correct_count   int not null default 0 check (correct_count >= 0),
  wrong_count     int not null default 0 check (wrong_count >= 0),
  next_review_at  timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  primary key (child_id, word_id)
);
create index word_mastery_tenant_idx on public.word_mastery (tenant_id);
create index word_mastery_review_idx on public.word_mastery (child_id, next_review_at);

create table public.rewards (
  child_id     uuid not null references public.children (id) on delete cascade,
  reward_id    text not null check (reward_id ~ '^[a-z0-9-]{1,60}$'),
  tenant_id    uuid not null references public.tenants (id) on delete cascade,
  unlocked_at  timestamptz not null default now(),
  primary key (child_id, reward_id)
);
create index rewards_tenant_idx on public.rewards (tenant_id);

create table public.play_sessions (
  id            uuid primary key default gen_random_uuid(),
  child_id      uuid not null references public.children (id) on delete cascade,
  tenant_id     uuid not null references public.tenants (id) on delete cascade,
  started_at    timestamptz not null default now(),
  ended_at      timestamptz,
  check (ended_at is null or ended_at >= started_at)
);
create index play_sessions_child_idx on public.play_sessions (child_id, started_at desc);
create index play_sessions_tenant_idx on public.play_sessions (tenant_id);

-- Triggers
create trigger tenants_touch before update on public.tenants
  for each row execute function public.touch_updated_at();
create trigger children_touch before update on public.children
  for each row execute function public.touch_updated_at();
create trigger lesson_progress_touch before update on public.lesson_progress
  for each row execute function public.touch_updated_at();
create trigger word_mastery_touch before update on public.word_mastery
  for each row execute function public.touch_updated_at();

create trigger lesson_progress_tenant before insert or update of child_id on public.lesson_progress
  for each row execute function public.set_tenant_from_child();
create trigger word_mastery_tenant before insert or update of child_id on public.word_mastery
  for each row execute function public.set_tenant_from_child();
create trigger rewards_tenant before insert or update of child_id on public.rewards
  for each row execute function public.set_tenant_from_child();
create trigger play_sessions_tenant before insert or update of child_id on public.play_sessions
  for each row execute function public.set_tenant_from_child();

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------
alter table public.tenants           enable row level security;
alter table public.tenant_members    enable row level security;
alter table public.parental_consents enable row level security;
alter table public.children          enable row level security;
alter table public.child_secrets     enable row level security;
alter table public.worlds            enable row level security;
alter table public.lessons           enable row level security;
alter table public.words             enable row level security;
alter table public.lesson_progress   enable row level security;
alter table public.word_mastery      enable row level security;
alter table public.rewards           enable row level security;
alter table public.play_sessions     enable row level security;

-- Tenants: los miembros leen; solo el owner renombra. Se crean/borran vía RPC.
create policy tenants_select on public.tenants
  for select to authenticated using (public.is_tenant_member(id));
create policy tenants_update on public.tenants
  for update to authenticated
  using (public.is_tenant_owner(id)) with check (public.is_tenant_owner(id));

-- Miembros: se ven los compañeros del mismo tenant. Altas vía RPC.
create policy tenant_members_select on public.tenant_members
  for select to authenticated using (public.is_tenant_member(tenant_id));

-- Consentimientos: lectura para miembros. Altas vía RPC.
create policy parental_consents_select on public.parental_consents
  for select to authenticated using (public.is_tenant_member(tenant_id));

-- Niños: cualquier miembro gestiona; solo el owner borra definitivamente.
create policy children_select on public.children
  for select to authenticated using (public.is_tenant_member(tenant_id));
create policy children_insert on public.children
  for insert to authenticated with check (public.is_tenant_member(tenant_id));
create policy children_update on public.children
  for update to authenticated
  using (public.is_tenant_member(tenant_id)) with check (public.is_tenant_member(tenant_id));
create policy children_delete on public.children
  for delete to authenticated using (public.is_tenant_owner(tenant_id));

-- child_secrets: sin políticas => inaccesible directamente.

-- Contenido: lectura pública (no contiene datos personales).
create policy worlds_read on public.worlds for select to anon, authenticated using (true);
create policy lessons_read on public.lessons for select to anon, authenticated using (true);
create policy words_read on public.words for select to anon, authenticated using (true);

-- Datos de progreso: miembros del tenant leen y escriben.
create policy lesson_progress_select on public.lesson_progress
  for select to authenticated using (public.is_tenant_member(tenant_id));
create policy lesson_progress_insert on public.lesson_progress
  for insert to authenticated with check (public.is_tenant_member(tenant_id));
create policy lesson_progress_update on public.lesson_progress
  for update to authenticated
  using (public.is_tenant_member(tenant_id)) with check (public.is_tenant_member(tenant_id));

create policy word_mastery_select on public.word_mastery
  for select to authenticated using (public.is_tenant_member(tenant_id));
create policy word_mastery_insert on public.word_mastery
  for insert to authenticated with check (public.is_tenant_member(tenant_id));
create policy word_mastery_update on public.word_mastery
  for update to authenticated
  using (public.is_tenant_member(tenant_id)) with check (public.is_tenant_member(tenant_id));

create policy rewards_select on public.rewards
  for select to authenticated using (public.is_tenant_member(tenant_id));
create policy rewards_insert on public.rewards
  for insert to authenticated with check (public.is_tenant_member(tenant_id));

create policy play_sessions_select on public.play_sessions
  for select to authenticated using (public.is_tenant_member(tenant_id));
create policy play_sessions_insert on public.play_sessions
  for insert to authenticated with check (public.is_tenant_member(tenant_id));
create policy play_sessions_update on public.play_sessions
  for update to authenticated
  using (public.is_tenant_member(tenant_id)) with check (public.is_tenant_member(tenant_id));

-- Defensa extra: el rol anónimo no toca datos de personas.
revoke all on public.tenants, public.tenant_members, public.parental_consents,
  public.children, public.child_secrets, public.lesson_progress,
  public.word_mastery, public.rewards, public.play_sessions from anon;
revoke all on public.child_secrets from authenticated;
-- El contenido es de solo lectura para los clientes.
revoke insert, update, delete, truncate on public.worlds, public.lessons, public.words
  from anon, authenticated;

-- -----------------------------------------------------------------------------
-- RPC: alta de familia (tenant + owner + consentimiento) en una sola transacción
-- -----------------------------------------------------------------------------
create function public.create_family(p_name text, p_policy_version text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user   uuid := (select auth.uid());
  v_tenant uuid;
begin
  if v_user is null then
    raise exception 'Not authenticated' using errcode = 'insufficient_privilege';
  end if;

  insert into public.tenants (name, kind) values (btrim(p_name), 'family')
  returning id into v_tenant;

  insert into public.tenant_members (tenant_id, user_id, role)
  values (v_tenant, v_user, 'owner');

  insert into public.parental_consents (tenant_id, user_id, policy_version)
  values (v_tenant, v_user, p_policy_version);

  return v_tenant;
end;
$$;

-- RPC: borrar la familia y TODOS los datos de sus niños (derecho de supresión).
create function public.delete_family(p_tenant_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_tenant_owner(p_tenant_id) then
    raise exception 'Only the owner can delete the family' using errcode = 'insufficient_privilege';
  end if;
  delete from public.tenants where id = p_tenant_id;
end;
$$;

-- -----------------------------------------------------------------------------
-- RPC: contraseña de dibujos (3–4 íconos de una lista corta)
-- -----------------------------------------------------------------------------
create function public.normalize_picture_password(p_sequence text[])
returns text
language plpgsql
immutable
set search_path = ''
as $$
begin
  if p_sequence is null
     or cardinality(p_sequence) not between 3 and 4
     or exists (select 1 from unnest(p_sequence) s where s !~ '^[a-z]{2,12}$') then
    raise exception 'Picture password must be 3 or 4 icon ids' using errcode = 'check_violation';
  end if;
  return array_to_string(p_sequence, '|');
end;
$$;

create function public.set_child_picture_password(p_child_id uuid, p_sequence text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tenant uuid;
begin
  select tenant_id into v_tenant from public.children where id = p_child_id;
  if v_tenant is null or not public.is_tenant_member(v_tenant) then
    raise exception 'Child not found' using errcode = 'no_data_found';
  end if;

  if p_sequence is null then
    delete from public.child_secrets where child_id = p_child_id;
    return;
  end if;

  insert into public.child_secrets (child_id, picture_password_hash)
  values (p_child_id,
          extensions.crypt(public.normalize_picture_password(p_sequence), extensions.gen_salt('bf')))
  on conflict (child_id) do update
    set picture_password_hash = excluded.picture_password_hash,
        updated_at = now();
end;
$$;

-- Devuelve true si es correcta o si el niño no tiene contraseña.
create function public.verify_child_picture_password(p_child_id uuid, p_sequence text[])
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_tenant uuid;
  v_hash   text;
begin
  select tenant_id into v_tenant from public.children where id = p_child_id;
  if v_tenant is null or not public.is_tenant_member(v_tenant) then
    raise exception 'Child not found' using errcode = 'no_data_found';
  end if;

  select picture_password_hash into v_hash from public.child_secrets where child_id = p_child_id;
  if v_hash is null then
    return true;
  end if;
  return v_hash = extensions.crypt(public.normalize_picture_password(p_sequence), v_hash);
end;
$$;

create function public.child_has_picture_password(p_child_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.child_secrets s
    join public.children c on c.id = s.child_id
    where s.child_id = p_child_id and public.is_tenant_member(c.tenant_id)
  );
$$;

-- Permisos de ejecución: nada para anon, solo usuarios autenticados.
revoke execute on all functions in schema public from public, anon;
grant execute on function
  public.is_tenant_member(uuid),
  public.is_tenant_owner(uuid),
  public.create_family(text, text),
  public.delete_family(uuid),
  public.set_child_picture_password(uuid, text[]),
  public.verify_child_picture_password(uuid, text[]),
  public.child_has_picture_password(uuid)
to authenticated;


-- ===== 20261226010000_children_api.sql =====
-- =============================================================================
-- Fase 1: API para la pantalla "Who's playing?" y la zona de padres.
-- =============================================================================

-- Lista los perfiles activos de una familia e indica si tienen contraseña de
-- dibujos, sin exponer nunca el hash. Security definer porque child_secrets
-- no es legible por los clientes; el filtro is_tenant_member aplica el aislamiento.
create function public.list_children(p_tenant_id uuid)
returns table (
  id                    uuid,
  tenant_id             uuid,
  nickname              text,
  avatar                text,
  birth_year            smallint,
  has_picture_password  boolean,
  created_at            timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    c.id,
    c.tenant_id,
    c.nickname,
    c.avatar,
    c.birth_year,
    exists (select 1 from public.child_secrets s where s.child_id = c.id),
    c.created_at
  from public.children c
  where c.tenant_id = p_tenant_id
    and c.archived_at is null
    and public.is_tenant_member(c.tenant_id)
  order by c.created_at, c.id;
$$;

revoke execute on function public.list_children(uuid) from public, anon;
grant execute on function public.list_children(uuid) to authenticated;


-- ===== 20261227000000_daily_limit.sql =====
-- =============================================================================
-- Fase 4: límite de tiempo diario por niño (lo elige el adulto).
-- null = sin límite. Se aplica en el teléfono; el servidor solo lo guarda.
-- =============================================================================

alter table public.children
  add column daily_limit_minutes smallint
  check (daily_limit_minutes between 5 and 180);

-- list_children ahora devuelve también el límite (cambia el tipo de retorno,
-- por eso se borra y se vuelve a crear).
drop function public.list_children(uuid);

create function public.list_children(p_tenant_id uuid)
returns table (
  id                    uuid,
  tenant_id             uuid,
  nickname              text,
  avatar                text,
  birth_year            smallint,
  daily_limit_minutes   smallint,
  has_picture_password  boolean,
  created_at            timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    c.id,
    c.tenant_id,
    c.nickname,
    c.avatar,
    c.birth_year,
    c.daily_limit_minutes,
    exists (select 1 from public.child_secrets s where s.child_id = c.id),
    c.created_at
  from public.children c
  where c.tenant_id = p_tenant_id
    and c.archived_at is null
    and public.is_tenant_member(c.tenant_id)
  order by c.created_at, c.id;
$$;

revoke execute on function public.list_children(uuid) from public, anon;
grant execute on function public.list_children(uuid) to authenticated;


-- ===== 20261228000000_delete_account.sql =====
-- =============================================================================
-- Borrar la cuenta del adulto (exigido por Google Play y por el derecho de
-- supresión): borra las familias de las que es dueño, con todos los niños y su
-- progreso, y después su usuario (correo y contraseña). Si además era miembro
-- de otra familia, solo sale de ella (la membresía se borra en cascada).
-- =============================================================================
create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then
    raise exception 'Not signed in' using errcode = 'insufficient_privilege';
  end if;

  delete from public.tenants t
  where exists (
    select 1 from public.tenant_members m
    where m.tenant_id = t.id and m.user_id = v_user and m.role = 'owner'
  );

  delete from auth.users where id = v_user;
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;


-- ===== 20261229000000_five_stars.sql =====
-- =============================================================================
-- Las lecciones se califican de 1 a 5 estrellas (antes de 1 a 3) y se aprueban
-- con 4 o más. Lo ya aprobado con la escala anterior (2 o 3) sigue aprobado.
-- La misma conversión se hace en el teléfono (src/lib/localdb.ts, versión 3).
-- =============================================================================

alter table public.lesson_progress
  drop constraint lesson_progress_stars_check;

update public.lesson_progress
set stars = case stars when 3 then 5 else 4 end
where stars in (2, 3);

alter table public.lesson_progress
  add constraint lesson_progress_stars_check check (stars between 0 and 5);


-- ===== seed.sql =====
-- ARCHIVO GENERADO por scripts/generate-seed.ts. No editar a mano.
-- Catálogo de contenido global (mundos, lecciones, palabras).

-- El orden es único: se aparta el orden actual para poder insertar lecciones o
-- mundos en medio sin chocar con los existentes. El upsert pone el orden nuevo.
update public.worlds set sort_order = sort_order + 100000;
update public.lessons set sort_order = sort_order + 100000;

insert into public.worlds (id, sort_order, title, min_age) values
  ('hello', 1, 'Hello!', 3),
  ('colors', 2, 'Colors', 3),
  ('numbers', 3, 'Numbers', 3),
  ('animals', 4, 'Animals', 3),
  ('shapes', 5, 'Shapes', 4),
  ('family', 6, 'Family', 3),
  ('food', 7, 'Food', 3),
  ('body', 8, 'My Body', 3),
  ('actions', 9, 'Actions', 4),
  ('pronouns', 10, 'Pronouns', 5),
  ('sentences', 11, 'Sentences', 6)
on conflict (id) do update set sort_order = excluded.sort_order, title = excluded.title, min_age = excluded.min_age;

insert into public.lessons (id, world_id, sort_order, title, is_boss) values
  ('hello-1', 'hello', 1, 'Hello and bye', false),
  ('hello-2', 'hello', 2, 'Yes and no', false),
  ('hello-3', 'hello', 3, 'Magic words', false),
  ('hello-boss', 'hello', 4, 'Party time!', true),
  ('colors-1', 'colors', 1, 'Red, blue, yellow', false),
  ('colors-2', 'colors', 2, 'Green and orange', false),
  ('colors-3', 'colors', 3, 'Purple and pink', false),
  ('colors-4', 'colors', 4, 'Black and white', false),
  ('colors-paint', 'colors', 5, 'Let''s paint!', false),
  ('colors-boss', 'colors', 6, 'Rainbow party!', true),
  ('numbers-1', 'numbers', 1, 'One, two, three', false),
  ('numbers-2', 'numbers', 2, 'Four and five', false),
  ('numbers-3', 'numbers', 3, 'Six and seven', false),
  ('numbers-4', 'numbers', 4, 'Eight, nine, ten', false),
  ('numbers-boss', 'numbers', 5, 'Number party!', true),
  ('animals-1', 'animals', 1, 'Dog, cat, duck', false),
  ('animals-2', 'animals', 2, 'On the farm', false),
  ('animals-3', 'animals', 3, 'Frog and lion', false),
  ('animals-4', 'animals', 4, 'Bear and rabbit', false),
  ('animals-boss', 'animals', 5, 'Zoo party!', true),
  ('shapes-1', 'shapes', 1, 'Circle and square', false),
  ('shapes-2', 'shapes', 2, 'Triangle and star', false),
  ('shapes-3', 'shapes', 3, 'Heart', false),
  ('shapes-boss', 'shapes', 4, 'Shape party!', true),
  ('family-1', 'family', 1, 'Mom, dad, baby', false),
  ('family-2', 'family', 2, 'Brother and sister', false),
  ('family-3', 'family', 3, 'Grandma and grandpa', false),
  ('family-boss', 'family', 4, 'Family party!', true),
  ('food-1', 'food', 1, 'Apple, banana, milk', false),
  ('food-2', 'food', 2, 'Breakfast', false),
  ('food-3', 'food', 3, 'Cake and water', false),
  ('food-boss', 'food', 4, 'Picnic time!', true),
  ('body-1', 'body', 1, 'Head, eyes, nose', false),
  ('body-2', 'body', 2, 'Mouth and ears', false),
  ('body-3', 'body', 3, 'Hands, feet, tummy', false),
  ('body-boss', 'body', 4, 'Simon says!', true),
  ('actions-1', 'actions', 1, 'Jump, run, clap', false),
  ('actions-2', 'actions', 2, 'Sit and sleep', false),
  ('actions-3', 'actions', 3, 'Eat, dance, wave', false),
  ('actions-boss', 'actions', 4, 'Party moves!', true),
  ('pronouns-1', 'pronouns', 1, 'I and you', false),
  ('pronouns-2', 'pronouns', 2, 'He and she', false),
  ('pronouns-3', 'pronouns', 3, 'We and they', false),
  ('pronouns-boss', 'pronouns', 4, 'Who is it?', true),
  ('sentences-1', 'sentences', 1, 'Hello, mom!', false),
  ('sentences-2', 'sentences', 2, 'I like apples', false),
  ('sentences-3', 'sentences', 3, 'We love dad', false),
  ('sentences-boss', 'sentences', 4, 'Story time!', true)
on conflict (id) do update set world_id = excluded.world_id, sort_order = excluded.sort_order, title = excluded.title, is_boss = excluded.is_boss;

insert into public.words (id, world_id, text) values
  ('hello', 'hello', 'Hello'),
  ('bye', 'hello', 'Bye-bye'),
  ('yes', 'hello', 'Yes'),
  ('no', 'hello', 'No'),
  ('please', 'hello', 'Please'),
  ('thank-you', 'hello', 'Thank you'),
  ('red', 'colors', 'Red'),
  ('blue', 'colors', 'Blue'),
  ('yellow', 'colors', 'Yellow'),
  ('green', 'colors', 'Green'),
  ('orange', 'colors', 'Orange'),
  ('purple', 'colors', 'Purple'),
  ('pink', 'colors', 'Pink'),
  ('black', 'colors', 'Black'),
  ('white', 'colors', 'White'),
  ('one', 'numbers', 'One'),
  ('two', 'numbers', 'Two'),
  ('three', 'numbers', 'Three'),
  ('four', 'numbers', 'Four'),
  ('five', 'numbers', 'Five'),
  ('six', 'numbers', 'Six'),
  ('seven', 'numbers', 'Seven'),
  ('eight', 'numbers', 'Eight'),
  ('nine', 'numbers', 'Nine'),
  ('ten', 'numbers', 'Ten'),
  ('dog', 'animals', 'Dog'),
  ('cat', 'animals', 'Cat'),
  ('duck', 'animals', 'Duck'),
  ('cow', 'animals', 'Cow'),
  ('pig', 'animals', 'Pig'),
  ('frog', 'animals', 'Frog'),
  ('lion', 'animals', 'Lion'),
  ('bear', 'animals', 'Bear'),
  ('rabbit', 'animals', 'Rabbit'),
  ('circle', 'shapes', 'Circle'),
  ('square', 'shapes', 'Square'),
  ('triangle', 'shapes', 'Triangle'),
  ('star', 'shapes', 'Star'),
  ('heart', 'shapes', 'Heart'),
  ('mom', 'family', 'Mom'),
  ('dad', 'family', 'Dad'),
  ('baby', 'family', 'Baby'),
  ('brother', 'family', 'Brother'),
  ('sister', 'family', 'Sister'),
  ('grandma', 'family', 'Grandma'),
  ('grandpa', 'family', 'Grandpa'),
  ('apple', 'food', 'Apple'),
  ('banana', 'food', 'Banana'),
  ('milk', 'food', 'Milk'),
  ('bread', 'food', 'Bread'),
  ('egg', 'food', 'Egg'),
  ('cheese', 'food', 'Cheese'),
  ('cake', 'food', 'Cake'),
  ('water', 'food', 'Water'),
  ('head', 'body', 'Head'),
  ('eyes', 'body', 'Eyes'),
  ('nose', 'body', 'Nose'),
  ('mouth', 'body', 'Mouth'),
  ('ears', 'body', 'Ears'),
  ('hands', 'body', 'Hands'),
  ('feet', 'body', 'Feet'),
  ('tummy', 'body', 'Tummy'),
  ('jump', 'actions', 'Jump'),
  ('run', 'actions', 'Run'),
  ('clap', 'actions', 'Clap'),
  ('sit', 'actions', 'Sit'),
  ('sleep', 'actions', 'Sleep'),
  ('eat', 'actions', 'Eat'),
  ('dance', 'actions', 'Dance'),
  ('wave', 'actions', 'Wave'),
  ('i', 'pronouns', 'I'),
  ('you', 'pronouns', 'You'),
  ('he', 'pronouns', 'He'),
  ('she', 'pronouns', 'She'),
  ('we', 'pronouns', 'We'),
  ('they', 'pronouns', 'They'),
  ('hello-mom', 'sentences', 'Hello, mom!'),
  ('i-see-a-dog', 'sentences', 'I see a dog.'),
  ('i-like-apples', 'sentences', 'I like apples.'),
  ('i-can-jump', 'sentences', 'I can jump!'),
  ('she-eats-cake', 'sentences', 'She eats cake.'),
  ('we-love-dad', 'sentences', 'We love dad.'),
  ('i-have-two-hands', 'sentences', 'I have two hands.')
on conflict (id) do update set world_id = excluded.world_id, text = excluded.text;

-- ===== Permisos explícitos (los proyectos nuevos pueden no darlos por defecto) =====
-- Solo las operaciones que ya tienen una política RLS.
grant usage on schema public to anon, authenticated;
grant select on public.worlds, public.lessons, public.words to anon, authenticated;
grant select, update on public.tenants to authenticated;
grant select on public.tenant_members, public.parental_consents to authenticated;
grant select, insert, update, delete on public.children to authenticated;
grant select, insert, update on public.lesson_progress, public.word_mastery, public.play_sessions to authenticated;
grant select, insert on public.rewards to authenticated;

-- ===== Historial: para que 'supabase db push' sepa que esto ya está aplicado =====
create schema if not exists supabase_migrations;
create table if not exists supabase_migrations.schema_migrations (version text not null primary key, statements text[], name text);
insert into supabase_migrations.schema_migrations (version, name) values
  ('20261226000000', 'init'),
  ('20261226010000', 'children_api'),
  ('20261227000000', 'daily_limit'),
  ('20261228000000', 'delete_account'),
  ('20261229000000', 'five_stars')
on conflict (version) do nothing;

commit;
