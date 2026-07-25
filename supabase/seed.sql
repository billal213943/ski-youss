insert into public.settings(key, value, is_public) values
  ('shipping', '{"country":"FR","flat_rate_cents":790,"free_from_cents":10000,"dispatch_delay":"24 à 48 h"}', true),
  ('store', '{"name":"Ski Discount France","currency":"EUR","prices_include_tax":true}', true)
on conflict(key) do update set value = excluded.value;

insert into public.filters(key, label, input_type, unit, sort_order) values
  ('brand', 'Marque', 'multiple', null, 10),
  ('gender', 'Genre', 'multiple', null, 20),
  ('discipline', 'Discipline', 'multiple', null, 30),
  ('length', 'Longueur', 'range', 'cm', 40),
  ('price', 'Prix', 'range', '€', 50),
  ('level', 'Niveau', 'multiple', null, 60),
  ('year', 'Année', 'multiple', null, 70),
  ('waist', 'Patin', 'range', 'mm', 80),
  ('color', 'Couleur', 'color', null, 90),
  ('condition', 'État', 'multiple', null, 100),
  ('promotion', 'Promotion', 'boolean', null, 110),
  ('availability', 'Disponibilité', 'boolean', null, 120),
  ('radius', 'Rayon', 'range', 'm', 130),
  ('bindings_included', 'Fixations incluses', 'boolean', null, 140)
on conflict(key) do update set label = excluded.label, input_type = excluded.input_type, unit = excluded.unit, sort_order = excluded.sort_order;
