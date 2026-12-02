-- Empty starting point: the five teams exist, every other table is empty.
-- The backend team fills in content from the Supabase dashboard and it appears on the site immediately.

insert into public.department_content (slug) values ('hr'), ('pr'), ('events'), ('marketing'), ('technical')
on conflict (slug) do nothing;

insert into public.site_content (key, value) values
  ('stats', '[]'), ('topics', '[]'), ('milestones', '[]'), ('values', '[]'),
  ('faqs', '[]'), ('socials', '[]'), ('quiz', '[]'), ('campaign', 'null')
on conflict (key) do nothing;
