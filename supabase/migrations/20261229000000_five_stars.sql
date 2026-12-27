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
