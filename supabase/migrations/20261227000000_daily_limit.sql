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
