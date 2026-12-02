import { BarChart3, CalendarDays, Code2, HeartHandshake, Megaphone, type LucideIcon } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Departments                                                         */
/* ------------------------------------------------------------------ */

export type Department = {
  slug: string;
  number: string;
  name: string;
  prefix: string;
  accent: string;
  icon: LucideIcon;
  tagline: string;
  summary: string;
  description: string;
  image: string;
  head: string;
  coHead: string;
  responsibilities: string[];
  activities: { title: string; text: string }[];
  skills: string[];
};

/** Descriptive copy for a department. It lives in Supabase and is merged over the fixed team list. */
export type DepartmentContent = Omit<Department, "slug" | "number" | "name" | "prefix" | "accent" | "icon">;

export const emptyDepartmentContent: DepartmentContent = {
  tagline: "",
  summary: "",
  description: "",
  image: "",
  head: "",
  coHead: "",
  responsibilities: [],
  activities: [],
  skills: [],
};

const team = (slug: string, number: string, name: string, prefix: string, accent: string, icon: LucideIcon): Department => ({
  slug,
  number,
  name,
  prefix,
  accent,
  icon,
  ...emptyDepartmentContent,
});

/** The club's five teams. Their identity lives in code because permissions and task IDs depend on it. */
export const departments: Department[] = [
  team("hr", "01", "HR", "HR", "#10b981", HeartHandshake),
  team("pr", "02", "PR", "PR", "#ec4899", Megaphone),
  team("events", "03", "Events", "EVT", "#8b5cf6", CalendarDays),
  team("marketing", "04", "Marketing", "MKT", "#f97316", BarChart3),
  team("technical", "05", "Technical", "TECH", "#2f7bff", Code2),
];

export const departmentBySlug = (slug?: string | null) => departments.find((department) => department.slug === slug);

/* ------------------------------------------------------------------ */
/* Events                                                              */
/* ------------------------------------------------------------------ */

export type EventCategory = "Workshop" | "Community" | "Tech talk";
export type EventStatus = "Draft" | "Published" | "Completed" | "Cancelled";

export type ClubEvent = {
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: EventCategory;
  department: string;
  date: string;
  start: string;
  end: string;
  mode: "On campus" | "Online";
  venue: string;
  eligibility: string;
  capacity: number;
  registered: number;
  attended?: number;
  image: string;
  status: EventStatus;
  featured?: boolean;
  agenda: { time: string; title: string }[];
};

export const eventStart = (event: ClubEvent) => new Date(`${event.date}T${event.start}:00`);

export const upcomingEvents = (events: ClubEvent[]) =>
  events.filter((event) => event.status === "Published").sort((a, b) => eventStart(a).getTime() - eventStart(b).getTime());

export const pastEvents = (events: ClubEvent[]) =>
  events.filter((event) => event.status === "Completed").sort((a, b) => eventStart(b).getTime() - eventStart(a).getTime());

/* ------------------------------------------------------------------ */
/* Projects, news and people                                           */
/* ------------------------------------------------------------------ */

export type Project = {
  slug: string;
  title: string;
  label: string;
  category: "Product & technology" | "Community";
  status: "Concept" | "In progress" | "Pilot";
  summary: string;
  outcomes: string[];
  team: string[];
  image: string;
};

export type NewsPost = {
  slug: string;
  title: string;
  category: "Club update" | "Community" | "Learning" | "Announcement";
  excerpt: string;
  author: string;
  date: string;
  readTime: number;
  cover: string;
  body: string[];
};

export type Leader = { name: string; role: string; image: string; bio: string };

export type Testimonial = { quote: string; name: string; role: string };

/* ------------------------------------------------------------------ */
/* Site settings (one JSON row per key in the `site_content` table)    */
/* ------------------------------------------------------------------ */

export type SiteSettings = {
  stats: { value: number; suffix: string; label: string }[];
  topics: string[];
  milestones: { when: string; title: string; text: string }[];
  values: { title: string; text: string }[];
  faqs: { q: string; a: string }[];
  socials: { label: string; href: string }[];
  quiz: { question: string; options: { label: string; department: string }[] }[];
  campaign: { name: string; opens: string; closes: string } | null;
};

export const emptySettings: SiteSettings = {
  stats: [],
  topics: [],
  milestones: [],
  values: [],
  faqs: [],
  socials: [],
  quiz: [],
  campaign: null,
};

/* ------------------------------------------------------------------ */
/* Static form options                                                 */
/* ------------------------------------------------------------------ */

export const contactTopics = ["Joining the club", "Events & activities", "Partnerships & speakers", "Media & press", "Something else"];

export const faculties = [
  "Computers & Artificial Intelligence",
  "Engineering",
  "Commerce",
  "Mass Communication",
  "Pharmacy",
  "Science",
  "Arts",
  "Education",
  "Law",
  "Other",
];

export const studyYears = ["First year", "Second year", "Third year", "Fourth year", "Fifth year +"];
