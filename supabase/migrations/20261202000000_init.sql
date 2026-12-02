-- MCC NUSC website: schema for public content and public forms.
-- Run with the Supabase CLI (`supabase db push`) or paste into the SQL editor.
-- The site reads content with the anon key; visitors can only write through the three RPCs at the bottom.
-- Editing content is done in the Supabase dashboard (service role) until staff accounts are added.

/* ------------------------------------------------------------------ */
/* Content tables (read by the public website)                         */
/* ------------------------------------------------------------------ */

create table public.department_content (
  slug             text primary key check (slug in ('hr', 'pr', 'events', 'marketing', 'technical')),
  tagline          text not null default '',
  summary          text not null default '',
  description      text not null default '',
  image            text not null default '',
  head             text not null default '',
  co_head          text not null default '',
  responsibilities jsonb not null default '[]',  -- ["text", ...]
  activities       jsonb not null default '[]',  -- [{"title": "", "text": ""}]
  skills           jsonb not null default '[]'   -- ["text", ...]
);

create table public.events (
  slug        text primary key,
  title       text not null,
  summary     text not null default '',
  description text not null default '',
  category    text not null check (category in ('Workshop', 'Community', 'Tech talk')),
  department  text not null default '' check (department in ('', 'hr', 'pr', 'events', 'marketing', 'technical')),
  date        date not null,
  start_time  time not null,
  end_time    time not null,
  mode        text not null default 'On campus' check (mode in ('On campus', 'Online')),
  venue       text not null default '',
  eligibility text not null default '',
  capacity    integer not null default 0 check (capacity >= 0),  -- 0 = no limit
  registered  integer not null default 0,                         -- maintained by register_for_event()
  attended    integer,
  image       text not null default '',
  status      text not null default 'Draft' check (status in ('Draft', 'Published', 'Completed', 'Cancelled')),
  featured    boolean not null default false,
  agenda      jsonb not null default '[]'  -- [{"time": "HH:MM", "title": ""}]
);

create table public.projects (
  slug       text primary key,
  title      text not null,
  label      text not null default '',
  category   text not null check (category in ('Product & technology', 'Community')),
  status     text not null check (status in ('Concept', 'In progress', 'Pilot')),
  summary    text not null default '',
  outcomes   jsonb not null default '[]',  -- ["text", ...]
  team       jsonb not null default '[]',  -- ["name", ...]
  image      text not null default '',
  sort_order integer not null default 0,
  published  boolean not null default false
);

create table public.news_posts (
  slug         text primary key,
  title        text not null,
  category     text not null check (category in ('Club update', 'Community', 'Learning', 'Announcement')),
  excerpt      text not null default '',
  author       text not null default '',
  published_at timestamptz not null default now(),
  cover        text not null default '',
  body         jsonb not null default '[]',  -- ["paragraph", ...]
  published    boolean not null default false
);

create table public.leaders (
  id         bigint generated always as identity primary key,
  name       text not null,
  role       text not null default '',
  image      text not null default '',
  bio        text not null default '',
  sort_order integer not null default 0
);

create table public.testimonials (
  id         bigint generated always as identity primary key,
  quote      text not null,
  name       text not null,
  role       text not null default '',
  sort_order integer not null default 0
);

-- One JSON value per key. Keys the site reads: stats, topics, milestones, values, faqs, socials, quiz, campaign.
create table public.site_content (
  key   text primary key,
  value jsonb not null
);

/* ------------------------------------------------------------------ */
/* Submission tables (written only through the RPCs below)             */
/* ------------------------------------------------------------------ */

create table public.event_registrations (
  id          bigint generated always as identity primary key,
  event_slug  text not null references public.events (slug) on delete cascade,
  name        text not null,
  email       text not null,
  code        text not null unique,
  waitlisted  boolean not null default false,
  created_at  timestamptz not null default now()
);
create unique index event_registrations_one_per_email on public.event_registrations (event_slug, lower(email));

create table public.applications (
  id           bigint generated always as identity primary key,
  ref          text not null unique,
  name         text not null,
  email        text not null,
  student_code text,
  phone        text,
  faculty      text not null,
  year         text not null,
  preferences  text[] not null default '{}',  -- team slugs, first choice first
  experience   text not null default '',
  motivation   text not null default '',
  status       text not null default 'New',
  created_at   timestamptz not null default now()
);

create table public.contact_messages (
  id         bigint generated always as identity primary key,
  ticket     text not null unique,
  name       text not null,
  email      text not null,
  topic      text not null,
  message    text not null,
  created_at timestamptz not null default now()
);

/* ------------------------------------------------------------------ */
/* Row Level Security                                                  */
/* ------------------------------------------------------------------ */

alter table public.department_content  enable row level security;
alter table public.events              enable row level security;
alter table public.projects            enable row level security;
alter table public.news_posts          enable row level security;
alter table public.leaders             enable row level security;
alter table public.testimonials        enable row level security;
alter table public.site_content        enable row level security;
alter table public.event_registrations enable row level security;
alter table public.applications        enable row level security;
alter table public.contact_messages    enable row level security;

create policy "public read" on public.department_content for select to anon, authenticated using (true);
create policy "public read" on public.leaders            for select to anon, authenticated using (true);
create policy "public read" on public.testimonials       for select to anon, authenticated using (true);
create policy "public read" on public.site_content      for select to anon, authenticated using (true);
create policy "public read published" on public.events     for select to anon, authenticated using (status in ('Published', 'Completed'));
create policy "public read published" on public.projects   for select to anon, authenticated using (published);
create policy "public read published" on public.news_posts for select to anon, authenticated using (published and published_at <= now());

-- No policies on event_registrations, applications and contact_messages: anon and authenticated users cannot read or write them directly.

/* ------------------------------------------------------------------ */
/* Public form functions                                               */
/* ------------------------------------------------------------------ */

create or replace function public.make_code(prefix text) returns text
language sql volatile as $$
  select prefix || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
$$;

create or replace function public.register_for_event(p_slug text, p_name text, p_email text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_event public.events;
  v_waitlisted boolean;
  v_code text := public.make_code('EVT');
begin
  if length(trim(p_name)) < 2 then raise exception 'Please enter your full name.'; end if;
  if p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Please enter a valid email address.'; end if;

  select * into v_event from public.events where slug = p_slug and status = 'Published' for update;
  if not found then raise exception 'Registration for this event is closed.'; end if;

  v_waitlisted := v_event.capacity > 0 and v_event.registered >= v_event.capacity;

  begin
    insert into public.event_registrations (event_slug, name, email, code, waitlisted)
    values (p_slug, trim(p_name), trim(p_email), v_code, v_waitlisted);
  exception when unique_violation then
    raise exception 'This email is already registered for the event.';
  end;

  if not v_waitlisted then
    update public.events set registered = registered + 1 where slug = p_slug;
  end if;

  return jsonb_build_object('code', v_code, 'waitlisted', v_waitlisted);
end;
$$;

create or replace function public.submit_application(
  p_name text, p_email text, p_student_code text, p_phone text, p_faculty text, p_year text,
  p_preferences text[], p_experience text, p_motivation text
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_ref text := public.make_code('APP');
begin
  if length(trim(p_name)) < 2 then raise exception 'Please enter your full name.'; end if;
  if p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Please enter a valid email address.'; end if;
  if exists (select 1 from public.applications where lower(email) = lower(trim(p_email))) then
    raise exception 'An application with this email already exists.';
  end if;

  insert into public.applications (ref, name, email, student_code, phone, faculty, year, preferences, experience, motivation)
  values (v_ref, trim(p_name), trim(p_email), nullif(trim(p_student_code), ''), nullif(trim(p_phone), ''), p_faculty, p_year,
          coalesce(p_preferences, '{}'), coalesce(trim(p_experience), ''), coalesce(trim(p_motivation), ''));

  return jsonb_build_object('ref', v_ref);
end;
$$;

create or replace function public.send_message(p_name text, p_email text, p_topic text, p_message text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_ticket text := public.make_code('MSG');
begin
  if length(trim(p_name)) < 2 then raise exception 'Please enter your name.'; end if;
  if p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Please enter a valid email address.'; end if;
  if length(trim(p_message)) < 10 then raise exception 'Please write a few more words.'; end if;

  insert into public.contact_messages (ticket, name, email, topic, message)
  values (v_ticket, trim(p_name), trim(p_email), p_topic, trim(p_message));

  return jsonb_build_object('ticket', v_ticket);
end;
$$;

revoke all on function public.register_for_event(text, text, text) from public;
revoke all on function public.submit_application(text, text, text, text, text, text, text[], text, text) from public;
revoke all on function public.send_message(text, text, text, text) from public;
grant execute on function public.register_for_event(text, text, text) to anon, authenticated;
grant execute on function public.submit_application(text, text, text, text, text, text, text[], text, text) to anon, authenticated;
grant execute on function public.send_message(text, text, text, text) to anon, authenticated;

/* ------------------------------------------------------------------ */
/* Storage: public bucket for images (covers, team photos, portraits)  */
/* ------------------------------------------------------------------ */

insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict (id) do nothing;

create policy "public read media" on storage.objects for select to anon, authenticated using (bucket_id = 'media');
