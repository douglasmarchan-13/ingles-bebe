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
