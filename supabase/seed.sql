-- ARCHIVO GENERADO por scripts/generate-seed.ts. No editar a mano.
-- Catálogo de contenido global (mundos, lecciones, palabras).

insert into public.worlds (id, sort_order, title, min_age) values
  ('hello', 1, 'Hello!', 3),
  ('colors', 2, 'Colors', 3),
  ('numbers', 3, 'Numbers', 3),
  ('animals', 4, 'Animals', 3),
  ('shapes', 5, 'Shapes', 4),
  ('family', 6, 'Family', 4),
  ('food', 7, 'Food', 4),
  ('body', 8, 'My Body', 4),
  ('actions', 9, 'Actions', 5),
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
  ('colors-boss', 'colors', 5, 'Rainbow party!', true)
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
  ('white', 'colors', 'White')
on conflict (id) do update set world_id = excluded.world_id, text = excluded.text;
