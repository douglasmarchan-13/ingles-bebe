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
