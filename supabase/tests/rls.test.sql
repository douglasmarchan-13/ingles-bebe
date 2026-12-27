-- Pruebas de aislamiento multitenant y privacidad (pgTAP).
-- Ejecutar: npm run db:test   (requiere `npm run db:start`)
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(39);

-- ---------------------------------------------------------------------------
-- Utilidades para actuar como un usuario
-- ---------------------------------------------------------------------------
create schema tests;
grant usage on schema tests to anon, authenticated;

create function tests.login(p_user uuid) returns void language plpgsql as $$
begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims',
    json_build_object('sub', p_user, 'role', 'authenticated')::text, true);
end $$;

create function tests.login_anon() returns void language plpgsql as $$
begin
  perform set_config('role', 'anon', true);
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
end $$;

create function tests.logout() returns void language plpgsql as $$
begin
  perform set_config('role', 'postgres', true);
  perform set_config('request.jwt.claims', '', true);
end $$;
grant execute on all functions in schema tests to anon, authenticated;

-- Usuarios de prueba
insert into auth.users (id, email, aud, role) values
  ('00000000-0000-0000-0000-00000000000a', 'alice@test.local', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-00000000000b', 'bob@test.local',   'authenticated', 'authenticated');

-- ---------------------------------------------------------------------------
-- Alta de familias
-- ---------------------------------------------------------------------------
select tests.login('00000000-0000-0000-0000-00000000000a');
select lives_ok($$ select create_family('Alice family', 'v1') $$, 'Alice crea su familia');
select tests.login('00000000-0000-0000-0000-00000000000b');
select lives_ok($$ select create_family('Bob family', 'v1') $$, 'Bob crea su familia');
select tests.logout();

create temp table t as
select
  (select tenant_id from tenant_members where user_id = '00000000-0000-0000-0000-00000000000a') as alice_t,
  (select tenant_id from tenant_members where user_id = '00000000-0000-0000-0000-00000000000b') as bob_t;
grant select on t to authenticated, anon;

select is((select role::text from tenant_members where user_id = '00000000-0000-0000-0000-00000000000a'),
  'owner', 'El creador queda como owner');
select is((select count(*)::int from parental_consents where tenant_id in (select alice_t from t union select bob_t from t)),
  2, 'Se registra el consentimiento parental');

-- ---------------------------------------------------------------------------
-- Niños
-- ---------------------------------------------------------------------------
select tests.login('00000000-0000-0000-0000-00000000000a');
select lives_ok(
  $$ insert into children (id, tenant_id, nickname, avatar)
     values ('11111111-1111-1111-1111-111111111111', (select alice_t from t), 'Mateo', 'fox') $$,
  'Alice agrega un niño a su familia');
select is((select count(*)::int from children), 1, 'Alice ve a su niño');
select is((select count(*)::int from tenants), 1, 'Alice solo ve su propia familia');

-- Límite de tiempo diario (Fase 4)
select throws_ok(
  $$ update children set daily_limit_minutes = 500 where id = '11111111-1111-1111-1111-111111111111' $$,
  '23514', null, 'El límite diario debe estar entre 5 y 180 minutos');
update children set daily_limit_minutes = 20 where id = '11111111-1111-1111-1111-111111111111';
select is((select daily_limit_minutes::int from list_children((select alice_t from t))), 20,
  'list_children devuelve el límite diario');

select tests.login('00000000-0000-0000-0000-00000000000b');
select is((select count(*)::int from children), 0, 'Bob NO ve los niños de Alice');
select throws_ok(
  $$ insert into children (tenant_id, nickname) values ((select alice_t from t), 'Intruso') $$,
  '42501', null, 'Bob NO puede crear niños en la familia de Alice');

update children set nickname = 'Hackeado' where id = '11111111-1111-1111-1111-111111111111';
select tests.logout();
select is((select nickname from children where id = '11111111-1111-1111-1111-111111111111'),
  'Mateo', 'Bob NO puede modificar niños de Alice');

-- ---------------------------------------------------------------------------
-- Progreso
-- ---------------------------------------------------------------------------
select tests.login('00000000-0000-0000-0000-00000000000b');
select throws_ok(
  $$ insert into lesson_progress (child_id, lesson_id, tenant_id, stars)
     values ('11111111-1111-1111-1111-111111111111', 'hello-1', (select bob_t from t), 3) $$,
  '42501', null, 'Bob NO puede escribir progreso del niño de Alice (aunque falsee tenant_id)');

select tests.login('00000000-0000-0000-0000-00000000000a');
select lives_ok(
  $$ insert into lesson_progress (child_id, lesson_id, tenant_id, stars)
     values ('11111111-1111-1111-1111-111111111111', 'hello-1', (select bob_t from t), 2) $$,
  'Alice guarda progreso de su niño');
select is((select tenant_id from lesson_progress where lesson_id = 'hello-1'),
  (select alice_t from t), 'tenant_id se fuerza desde el niño, no desde el cliente');
select lives_ok(
  $$ insert into word_mastery (child_id, word_id, box) values ('11111111-1111-1111-1111-111111111111', 'hello', 1) $$,
  'Alice guarda dominio de palabras');
select throws_ok(
  $$ insert into lesson_progress (child_id, lesson_id, stars) values ('11111111-1111-1111-1111-111111111111', 'hello-2', 6) $$,
  '23514', null, 'Las estrellas van de 0 a 5');

-- ---------------------------------------------------------------------------
-- Contraseña de dibujos
-- ---------------------------------------------------------------------------
select lives_ok(
  $$ select set_child_picture_password('11111111-1111-1111-1111-111111111111', array['dog','apple','star']) $$,
  'Alice pone contraseña de dibujos');
select ok(verify_child_picture_password('11111111-1111-1111-1111-111111111111', array['dog','apple','star']),
  'La contraseña correcta funciona');
select ok(not verify_child_picture_password('11111111-1111-1111-1111-111111111111', array['star','apple','dog']),
  'La contraseña incorrecta falla');
select throws_ok($$ select * from child_secrets $$, '42501', null, 'Nadie lee los hashes directamente');

select tests.login('00000000-0000-0000-0000-00000000000b');
select throws_ok(
  $$ select verify_child_picture_password('11111111-1111-1111-1111-111111111111', array['dog','apple','star']) $$,
  'P0002', null, 'Bob NO puede probar contraseñas de niños ajenos');

-- ---------------------------------------------------------------------------
-- list_children (Fase 1)
-- ---------------------------------------------------------------------------
select is((select count(*)::int from list_children((select alice_t from t))), 0,
  'Bob NO lista los niños de Alice');

select tests.login('00000000-0000-0000-0000-00000000000a');
select results_eq(
  $$ select nickname, has_picture_password from list_children((select alice_t from t)) $$,
  $$ values ('Mateo'::text, true) $$,
  'Alice lista a su niño y ve que tiene contraseña de dibujos');
update children set archived_at = now() where id = '11111111-1111-1111-1111-111111111111';
select is((select count(*)::int from list_children((select alice_t from t))), 0,
  'Los perfiles archivados no aparecen');
update children set archived_at = null where id = '11111111-1111-1111-1111-111111111111';

select tests.login_anon();
select throws_ok($$ select * from list_children((select alice_t from t)) $$, '42501', null,
  'Un anónimo NO puede llamar list_children');

-- ---------------------------------------------------------------------------
-- Anónimos y contenido
-- ---------------------------------------------------------------------------
select tests.login_anon();
select throws_ok($$ select * from children $$, '42501', null, 'Un anónimo NO accede a niños');
select is((select count(*)::int from worlds), 11, 'El catálogo de mundos es público');

select tests.login('00000000-0000-0000-0000-00000000000a');
select throws_ok($$ insert into worlds (id, sort_order, title) values ('x', 99, 'X') $$,
  '42501', null, 'Los clientes NO modifican el contenido');

-- ---------------------------------------------------------------------------
-- Borrar un perfil borra también todo su progreso
-- ---------------------------------------------------------------------------
select tests.login('00000000-0000-0000-0000-00000000000a');
insert into children (id, tenant_id, nickname)
  values ('33333333-3333-3333-3333-333333333333', (select alice_t from t), 'Zoe');
insert into word_mastery (child_id, word_id, box) values ('33333333-3333-3333-3333-333333333333', 'hello', 2);

select tests.login('00000000-0000-0000-0000-00000000000b');
delete from children where id = '33333333-3333-3333-3333-333333333333';
select tests.login('00000000-0000-0000-0000-00000000000a');
select is((select count(*)::int from children where id = '33333333-3333-3333-3333-333333333333'),
  1, 'Bob NO puede borrar un perfil de Alice');
select lives_ok($$ delete from children where id = '33333333-3333-3333-3333-333333333333' $$,
  'Alice borra el perfil de Zoe');
select is((select count(*)::int from word_mastery where child_id = '33333333-3333-3333-3333-333333333333'),
  0, 'Al borrar un perfil se borra su progreso');

-- ---------------------------------------------------------------------------
-- Borrado de la familia (derecho de supresión)
-- ---------------------------------------------------------------------------
select tests.login('00000000-0000-0000-0000-00000000000b');
select throws_ok($$ select delete_family((select alice_t from t)) $$,
  '42501', null, 'Bob NO puede borrar la familia de Alice');

-- Límite de 10 perfiles por familia
insert into children (tenant_id, nickname) select (select bob_t from t), 'Kid ' || g from generate_series(1, 10) g;
select throws_ok($$ insert into children (tenant_id, nickname) values ((select bob_t from t), 'Kid 11') $$,
  '23514', null, 'Una familia tiene como máximo 10 perfiles');

select tests.login('00000000-0000-0000-0000-00000000000a');
select lives_ok($$ select delete_family((select alice_t from t)) $$, 'Alice borra su familia');
select tests.logout();
select is((select count(*)::int from children where id = '11111111-1111-1111-1111-111111111111')
        + (select count(*)::int from lesson_progress where child_id = '11111111-1111-1111-1111-111111111111')
        + (select count(*)::int from word_mastery where child_id = '11111111-1111-1111-1111-111111111111'),
  0, 'Al borrar la familia se borran todos los datos de sus niños');

-- ---------------------------------------------------------------------------
-- Borrar la cuenta del adulto (usuario + sus familias + sus niños)
-- ---------------------------------------------------------------------------
select tests.login_anon();
select throws_ok($$ select delete_my_account() $$,
  '42501', null, 'Sin sesión no se puede borrar una cuenta');
select tests.login('00000000-0000-0000-0000-00000000000b');
select lives_ok($$ select delete_my_account() $$, 'Bob borra su cuenta');
select tests.logout();
select is((select count(*)::int from auth.users where id = '00000000-0000-0000-0000-00000000000b')
        + (select count(*)::int from tenants where id = (select bob_t from t))
        + (select count(*)::int from children where tenant_id = (select bob_t from t)),
  0, 'Al borrar la cuenta se borran el usuario, su familia y sus niños');

select * from finish();
rollback;
