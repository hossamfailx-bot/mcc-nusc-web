# Supabase

Backend for the public website. The frontend only needs `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

## Set up

```bash
supabase link --project-ref <ref>
supabase db push          # applies migrations/
psql "$DB_URL" -f seed.sql  # or paste seed.sql into the SQL editor
```

## Where each page reads from

| Page / section | Table | Notes |
| --- | --- | --- |
| Team pages and cards | `department_content` | One row per team slug: `hr`, `pr`, `events`, `marketing`, `technical`. Name, number, colour and icon live in `src/data/site.ts`. |
| Events | `events` | Public sees `Published` and `Completed`. `capacity = 0` means no limit. `registered` is maintained by `register_for_event`. |
| Projects | `projects` | Only rows with `published = true`. |
| News | `news_posts` | `body` is a JSON array of paragraphs. Only `published` rows with `published_at <= now()`. |
| About page | `leaders`, `site_content` (`milestones`, `values`) | |
| Home page | `testimonials`, `site_content` (`stats`, `topics`) | |
| Contact, Join, footer | `site_content` (`faqs`, `socials`, `quiz`, `campaign`) | `campaign` is `null` or `{"name","opens","closes"}` (dates `YYYY-MM-DD`). |

Value shapes for `site_content`:

```json
stats      [{ "value": 120, "suffix": "+", "label": "Members" }]
topics     ["Web", "AI"]
milestones [{ "when": "Nov 2026", "title": "", "text": "" }]
values     [{ "title": "", "text": "" }]
faqs       [{ "q": "", "a": "" }]
socials    [{ "label": "LinkedIn", "href": "https://…" }]
quiz       [{ "question": "", "options": [{ "label": "", "department": "technical" }] }]
campaign   { "name": "", "opens": "2026-12-01", "closes": "2026-12-20" }
```

## Images

Upload to the public `media` bucket and store the full public URL in the `image` / `cover` columns. Absolute URLs are used as they are; empty values show a tinted placeholder.

## Forms

Visitors submit through `register_for_event`, `submit_application` and `send_message`. They write to `event_registrations`, `applications` and `contact_messages`, which the anon key cannot read.

## Not covered yet

The member dashboard still runs on browser storage (`src/lib/store.tsx`). Moving it to Supabase needs Auth, a profiles/roles table and RLS that mirrors `src/lib/access.ts`.
