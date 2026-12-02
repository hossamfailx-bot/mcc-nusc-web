import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  departments as teams,
  emptyDepartmentContent,
  emptySettings,
  type ClubEvent,
  type Department,
  type DepartmentContent,
  type Leader,
  type NewsPost,
  type Project,
  type SiteSettings,
  type Testimonial,
} from "@/data/site";
import { supabase } from "./supabase";

/** Public website content. Everything here is read from Supabase; nothing is hard-coded. */
export type Content = {
  departments: Department[];
  events: ClubEvent[];
  projects: Project[];
  news: NewsPost[];
  leaders: Leader[];
  testimonials: Testimonial[];
  settings: SiteSettings;
};

export type ContentState =
  | { status: "loading" }
  | { status: "error"; message: string; reload: () => void }
  | { status: "ready"; content: Content; reload: () => void };

type Row = Record<string, any>;

const emptyContent: Content = {
  departments: teams,
  events: [],
  projects: [],
  news: [],
  leaders: [],
  testimonials: [],
  settings: emptySettings,
};

const text = (value: unknown) => (typeof value === "string" ? value : "");
const list = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

const toDepartmentContent = (row: Row): DepartmentContent => ({
  tagline: text(row.tagline),
  summary: text(row.summary),
  description: text(row.description),
  image: text(row.image),
  head: text(row.head),
  coHead: text(row.co_head),
  responsibilities: list(row.responsibilities),
  activities: list(row.activities),
  skills: list(row.skills),
});

const toEvent = (row: Row): ClubEvent => ({
  slug: row.slug,
  title: text(row.title),
  summary: text(row.summary),
  description: text(row.description),
  category: row.category,
  department: text(row.department),
  date: text(row.date),
  start: text(row.start_time).slice(0, 5),
  end: text(row.end_time).slice(0, 5),
  mode: row.mode,
  venue: text(row.venue),
  eligibility: text(row.eligibility),
  capacity: row.capacity ?? 0,
  registered: row.registered ?? 0,
  attended: row.attended ?? undefined,
  image: text(row.image),
  status: row.status,
  featured: Boolean(row.featured),
  agenda: list(row.agenda),
});

const toProject = (row: Row): Project => ({
  slug: row.slug,
  title: text(row.title),
  label: text(row.label),
  category: row.category,
  status: row.status,
  summary: text(row.summary),
  outcomes: list(row.outcomes),
  team: list(row.team),
  image: text(row.image),
});

const toNews = (row: Row): NewsPost => {
  const body = list<string>(row.body);
  const words = body.join(" ").split(/\s+/).filter(Boolean).length;
  return {
    slug: row.slug,
    title: text(row.title),
    category: row.category,
    excerpt: text(row.excerpt),
    author: text(row.author),
    date: text(row.published_at).slice(0, 10),
    readTime: Math.max(1, Math.ceil(words / 200)),
    cover: text(row.cover),
    body,
  };
};

const toLeader = (row: Row): Leader => ({ name: text(row.name), role: text(row.role), image: text(row.image), bio: text(row.bio) });

const toTestimonial = (row: Row): Testimonial => ({ quote: text(row.quote), name: text(row.name), role: text(row.role) });

async function loadContent(): Promise<Content> {
  if (!supabase) return emptyContent;

  const [dept, events, projects, news, leaders, testimonials, settings] = await Promise.all([
    supabase.from("department_content").select("*"),
    supabase.from("events").select("*"),
    supabase.from("projects").select("*").order("sort_order"),
    supabase.from("news_posts").select("*").order("published_at", { ascending: false }),
    supabase.from("leaders").select("*").order("sort_order"),
    supabase.from("testimonials").select("*").order("sort_order"),
    supabase.from("site_content").select("*"),
  ]);

  const failed = [dept, events, projects, news, leaders, testimonials, settings].find((result) => result.error);
  if (failed?.error) throw new Error(failed.error.message);

  const byTeam = new Map((dept.data as Row[]).map((row) => [row.slug as string, toDepartmentContent(row)]));
  const values = Object.fromEntries((settings.data as Row[]).map((row) => [row.key as string, row.value]));

  return {
    departments: teams.map((team) => ({ ...team, ...(byTeam.get(team.slug) ?? emptyDepartmentContent) })),
    events: (events.data as Row[]).map(toEvent),
    projects: (projects.data as Row[]).map(toProject),
    news: (news.data as Row[]).map(toNews),
    leaders: (leaders.data as Row[]).map(toLeader),
    testimonials: (testimonials.data as Row[]).map(toTestimonial),
    settings: { ...emptySettings, ...values },
  };
}

const ContentContext = createContext<ContentState | null>(null);

export function ContentProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ContentState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const reload = useCallback(() => setAttempt((value) => value + 1), []);

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });
    loadContent()
      .then((content) => !cancelled && setState({ status: "ready", content, reload }))
      .catch((error: Error) => !cancelled && setState({ status: "error", message: error.message, reload }));
    return () => {
      cancelled = true;
    };
  }, [attempt, reload]);

  const value = useMemo(() => state, [state]);
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

/** The raw load state, for the layout that shows the loading and error screens. */
export function useContentState() {
  const state = useContext(ContentContext);
  if (!state) throw new Error("useContentState must be used inside <ContentProvider>");
  return state;
}

/** Content for pages. Pages render only after the layout has confirmed the data is ready. */
export function useContent(): Content {
  const state = useContentState();
  return state.status === "ready" ? state.content : emptyContent;
}
