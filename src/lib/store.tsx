import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { departmentBySlug, seedEvents, type ClubEvent, type EventCategory } from "@/data/site";
import {
  personas,
  roleLabels,
  seedWorkspace,
  type AccountStatus,
  type Announcement,
  type AnnouncementStatus,
  type Application,
  type ApplicationStatus,
  type Audience,
  type AuditEntry,
  type ContactMessage,
  type FileItem,
  type Meeting,
  type Member,
  type Notice,
  type Persona,
  type Priority,
  type Registration,
  type RoleKey,
  type Task,
} from "@/data/workspace";
import { transitions, type TaskAction } from "./access";
import { randomCode, stamp } from "./utils";

type State = {
  session: boolean;
  role: RoleKey;
  tasks: Task[];
  members: Member[];
  applications: Application[];
  announcements: Announcement[];
  notifications: Notice[];
  audit: AuditEntry[];
  meetings: Meeting[];
  files: FileItem[];
  events: ClubEvent[];
  registrations: Registration[];
  messages: ContactMessage[];
};

export type NewTask = {
  title: string;
  description: string;
  department: string;
  assignees: string[];
  reviewer: string;
  priority: Priority;
  due: string;
  requiresReview: boolean;
  checklist: string[];
};

export type NewApplication = Omit<Application, "ref" | "status" | "submitted" | "notes" | "interview" | "converted">;

const STORAGE_KEY = "mcc-nusc-preview-v1";

const seed = (): State => ({
  session: false,
  role: "president",
  ...seedWorkspace(),
  events: seedEvents,
  registrations: [],
  messages: [],
});

function load(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...seed(), ...JSON.parse(raw) };
  } catch {
    /* corrupted or unavailable storage: fall back to seed data */
  }
  return seed();
}

const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

const contactRoutes: Record<string, string> = {
  "Joining the club": "recruitment@ (People & Operations)",
  "Events & activities": "events@ (Events)",
  "Partnerships & speakers": "relations@ (Public Relations)",
  "Media & press": "media@ (Creative & Media)",
  "Something else": "hello@ (Leadership)",
};

export const contactTopics = Object.keys(contactRoutes);

export const audienceLabel = (audience: Audience) =>
  audience.type === "all"
    ? "All members"
    : audience.type === "department"
      ? `${departmentBySlug(audience.value)?.name ?? audience.value} department`
      : `${roleLabels[audience.value]}s`;

export const canSeeNotice = (persona: Persona, notice: Notice) =>
  notice.to === "all" || notice.to.includes(persona.role) || notice.to.includes(persona.name);

export const canSeeAnnouncement = (persona: Persona, item: Announcement) => {
  const manager = persona.role === "president" || persona.role === "vp" || item.author === persona.name;
  if (item.status !== "Published" && !manager) return false;
  if (item.audience.type === "all" || manager) return true;
  if (item.audience.type === "department") return persona.department === item.audience.value;
  return persona.role === item.audience.value;
};

function useClubState() {
  const [state, setState] = useState<State>(load);
  const current = useRef(state);
  current.current = state;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or unavailable */
    }
  }, [state]);

  const actions = useMemo(() => {
    const update = (fn: (s: State) => Partial<State>) => setState((s) => ({ ...s, ...fn(s) }));
    const actor = (s: State) => personas[s.role].name;
    const log = (s: State, action: string, target: string, scope: string): AuditEntry[] => [
      { id: uid("L"), actor: actor(s), action, target, scope, at: stamp() },
      ...s.audit,
    ];
    const notify = (s: State, text: string, to: Notice["to"], link?: string): Notice[] => [
      { id: uid("N"), text, at: stamp(), read: false, to, link },
      ...s.notifications,
    ];

    const nextTaskId = (s: State, department: string) => {
      const prefix = departmentBySlug(department)?.prefix ?? "TASK";
      const numbers = s.tasks.filter((t) => t.id.startsWith(`${prefix}-`)).map((t) => Number(t.id.split("-")[1]) || 0);
      return `${prefix}-${String(Math.max(0, ...numbers) + 1).padStart(3, "0")}`;
    };

    const buildTask = (s: State, input: NewTask): Task => ({
      id: nextTaskId(s, input.department),
      title: input.title,
      description: input.description,
      department: input.department,
      assignees: input.assignees,
      reviewer: input.reviewer,
      priority: input.priority,
      due: input.due,
      requiresReview: input.requiresReview,
      checklist: input.checklist.map((text) => ({ text, done: false })),
      creator: actor(s),
      status: "To Do",
      comments: [],
      history: [{ at: stamp(), actor: actor(s), text: `Created the task and assigned ${input.assignees.join(", ")}` }],
    });

    return {
      signIn: (role: RoleKey) => update(() => ({ session: true, role })),
      signOut: () => update(() => ({ session: false })),
      setRole: (role: RoleKey) => update(() => ({ role })),

      createTask: (input: NewTask) => {
        const task = buildTask(current.current, input);
        update((s) => ({
          tasks: [task, ...s.tasks],
          notifications: notify(s, `You were assigned ${task.id} · ${task.title}`, task.assignees, "/dashboard/tasks"),
        }));
        return task.id;
      },

      runTaskAction: (id: string, action: TaskAction, note?: string) =>
        update((s) => {
          const task = s.tasks.find((t) => t.id === id);
          if (!task) return {};
          const to = action === "submit" && !task.requiresReview ? "Completed" : transitions[action].to;
          const name = actor(s);
          const changed: Task = {
            ...task,
            status: to,
            history: [...task.history, { at: stamp(), actor: name, text: `${transitions[action].label} → ${to}` }],
            comments: note ? [...task.comments, { at: stamp(), actor: name, text: note }] : task.comments,
          };
          const recipients = action === "accept" || action === "revise" ? task.assignees : action === "submit" ? [task.reviewer] : [];
          return {
            tasks: s.tasks.map((t) => (t.id === id ? changed : t)),
            notifications: recipients.length ? notify(s, `${task.id} moved to ${to}`, recipients, "/dashboard/tasks") : s.notifications,
            audit: action === "accept" || action === "cancel" ? log(s, action === "accept" ? "Approved submission" : "Cancelled task", task.id, task.department) : s.audit,
          };
        }),

      toggleCheck: (id: string, index: number) =>
        update((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id ? { ...t, checklist: t.checklist.map((item, i) => (i === index ? { ...item, done: !item.done } : item)) } : t,
          ),
        })),

      addComment: (id: string, text: string) =>
        update((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, comments: [...t.comments, { at: stamp(), actor: actor(s), text }] } : t)),
        })),

      submitApplication: (input: NewApplication) => {
        const s = current.current;
        if (s.applications.some((a) => a.email.toLowerCase() === input.email.toLowerCase() && a.status !== "Withdrawn")) {
          return { ok: false as const, error: "An application with this email already exists for this recruitment campaign." };
        }
        const next = Math.max(0, ...s.applications.map((a) => Number(a.ref.split("-")[2]) || 0)) + 1;
        const ref = `MCC-26-${String(next).padStart(4, "0")}`;
        update((s) => ({
          applications: [{ ...input, ref, status: "Submitted", submitted: stamp(), notes: [] }, ...s.applications],
          notifications: notify(s, `New application received: ${ref}`, ["president", "vp"], "/dashboard/recruitment"),
        }));
        return { ok: true as const, ref };
      },

      setApplicationStatus: (ref: string, status: ApplicationStatus, interview?: string) =>
        update((s) => ({
          applications: s.applications.map((a) => (a.ref === ref ? { ...a, status, interview: interview ?? a.interview } : a)),
          audit: log(s, `Application → ${status}`, ref, "recruitment"),
        })),

      addApplicationNote: (ref: string, text: string) =>
        update((s) => ({
          applications: s.applications.map((a) => (a.ref === ref ? { ...a, notes: [...a.notes, { at: stamp(), actor: actor(s), text }] } : a)),
        })),

      convertApplicant: (ref: string) =>
        update((s) => {
          const app = s.applications.find((a) => a.ref === ref);
          if (!app || app.converted) return {};
          const member: Member = {
            id: uid("M"),
            name: app.name,
            email: app.email,
            role: "member",
            department: app.preferences[0] ?? null,
            status: "Invited",
            term: "2026 / 2027",
            joined: stamp().slice(0, 10),
          };
          return {
            members: [member, ...s.members],
            applications: s.applications.map((a) => (a.ref === ref ? { ...a, converted: true } : a)),
            audit: log(s, "Sent account invitation", `${app.name} (${ref})`, member.department ?? "org"),
          };
        }),

      changeMemberRole: (id: string, role: RoleKey, department: string | null) =>
        update((s) => {
          const target = s.members.find((m) => m.id === id);
          if (!target) return {};
          const label = `${roleLabels[role]}${department ? ` · ${departmentBySlug(department)?.name}` : ""}`;
          return {
            members: s.members.map((m) => (m.id === id ? { ...m, role, department } : m)),
            audit: log(s, "Changed role", `${target.name} → ${label}`, "org"),
            notifications: notify(s, `Your role was updated to ${label}`, [target.name]),
          };
        }),

      setMemberStatus: (id: string, status: AccountStatus) =>
        update((s) => {
          const target = s.members.find((m) => m.id === id);
          if (!target) return {};
          return {
            members: s.members.map((m) => (m.id === id ? { ...m, status } : m)),
            audit: log(s, `Account → ${status}`, target.name, target.department ?? "org"),
          };
        }),

      inviteMember: (input: { name: string; email: string; department: string | null; role: RoleKey }) =>
        update((s) => ({
          members: [{ id: uid("M"), ...input, status: "Invited", term: "2026 / 2027", joined: stamp().slice(0, 10) }, ...s.members],
          audit: log(s, "Invited member", `${input.name} · ${roleLabels[input.role]}`, input.department ?? "org"),
        })),

      createAnnouncement: (input: { title: string; body: string; audience: Audience; public: boolean; publishAt: string | null; draft: boolean }) =>
        update((s) => {
          const scheduled = !!input.publishAt && new Date(input.publishAt).getTime() > Date.now();
          const status: AnnouncementStatus = input.draft ? "Draft" : scheduled ? "Scheduled" : "Published";
          const item: Announcement = {
            id: uid("A"),
            title: input.title,
            body: input.body,
            audience: input.audience,
            author: actor(s),
            status,
            at: input.publishAt ? new Date(input.publishAt).toISOString() : stamp(),
            public: input.public,
          };
          return {
            announcements: [item, ...s.announcements],
            notifications: status === "Published" ? notify(s, `New announcement: ${item.title}`, "all", "/dashboard/announcements") : s.notifications,
            audit: status === "Published" ? log(s, "Published announcement", item.title, "org") : s.audit,
          };
        }),

      setAnnouncementStatus: (id: string, status: AnnouncementStatus) =>
        update((s) => {
          const item = s.announcements.find((a) => a.id === id);
          if (!item) return {};
          return {
            announcements: s.announcements.map((a) => (a.id === id ? { ...a, status, at: status === "Published" ? stamp() : a.at } : a)),
            audit: log(s, `Announcement → ${status}`, item.title, "org"),
          };
        }),

      markRead: (id: string) => update((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
      markAllRead: (ids: string[]) =>
        update((s) => ({ notifications: s.notifications.map((n) => (ids.includes(n.id) ? { ...n, read: true } : n)) })),

      convertActionItem: (meetingId: string, index: number) => {
        const s = current.current;
        const meeting = s.meetings.find((m) => m.id === meetingId);
        const item = meeting?.actions[index];
        if (!meeting || !item || item.task) return null;
        const owner = s.members.find((m) => m.name === item.owner);
        const task = buildTask(s, {
          title: item.text,
          description: `Action item from “${meeting.title}”.`,
          department: meeting.department ?? owner?.department ?? "people-operations",
          assignees: [item.owner],
          reviewer: meeting.organizer,
          priority: "Normal",
          due: item.due,
          requiresReview: true,
          checklist: [],
        });
        update((s) => ({
          tasks: [task, ...s.tasks],
          meetings: s.meetings.map((m) =>
            m.id === meetingId ? { ...m, actions: m.actions.map((a, i) => (i === index ? { ...a, task: task.id } : a)) } : m,
          ),
          notifications: notify(s, `You were assigned ${task.id} · ${task.title}`, [item.owner], "/dashboard/tasks"),
        }));
        return task.id;
      },

      addFile: (name: string, bytes: number, folder: string, scope: string) => {
        const id = uid("F");
        const size = bytes > 1_048_576 ? `${(bytes / 1_048_576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
        update((s) => ({
          files: [{ id, name, folder, scope, size, uploadedBy: actor(s), at: stamp(), version: 1, status: "Scanning" }, ...s.files],
          audit: log(s, "Uploaded file", name, scope),
        }));
        // Simulated malware scan before the file becomes available (spec §13).
        window.setTimeout(() => update((s) => ({ files: s.files.map((f) => (f.id === id ? { ...f, status: "Ready" } : f)) })), 1800);
      },

      createEvent: (input: { title: string; summary: string; category: EventCategory; department: string; date: string; start: string; end: string; mode: "On campus" | "Online"; venue: string; capacity: number }) => {
        const slug = `${input.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${Date.now().toString(36).slice(-3)}`;
        update((s) => ({
          events: [
            ...s.events,
            {
              ...input,
              slug,
              description: input.summary,
              eligibility: "Open to all NUSC students.",
              registered: 0,
              image: departmentBySlug(input.department)?.image ?? "assets/37156.webp",
              status: "Draft",
              agenda: [],
            },
          ],
          audit: log(s, "Created event draft", input.title, input.department),
        }));
        return slug;
      },

      setEventStatus: (slug: string, status: ClubEvent["status"]) =>
        update((s) => {
          const event = s.events.find((e) => e.slug === slug);
          if (!event) return {};
          return {
            events: s.events.map((e) => (e.slug === slug ? { ...e, status } : e)),
            audit: log(s, `Event → ${status}`, event.title, event.department),
          };
        }),

      registerForEvent: (slug: string, name: string, email: string) => {
        const s = current.current;
        const event = s.events.find((e) => e.slug === slug);
        if (!event) return { ok: false as const, error: "This event could not be found." };
        if (s.registrations.some((r) => r.event === slug && r.email.toLowerCase() === email.toLowerCase())) {
          return { ok: false as const, error: "You're already registered for this event with this email." };
        }
        const waitlisted = event.registered >= event.capacity;
        const code = randomCode("EVT", 5);
        update((s) => ({
          registrations: [{ id: uid("R"), event: slug, name, email, code, at: stamp(), attended: false, waitlisted }, ...s.registrations],
          events: s.events.map((e) => (e.slug === slug && !waitlisted ? { ...e, registered: e.registered + 1 } : e)),
        }));
        return { ok: true as const, code, waitlisted };
      },

      toggleAttendance: (id: string) =>
        update((s) => ({ registrations: s.registrations.map((r) => (r.id === id ? { ...r, attended: !r.attended } : r)) })),

      sendMessage: (input: { name: string; email: string; topic: string; message: string }) => {
        const ticket = randomCode("MSG", 5);
        const routedTo = contactRoutes[input.topic] ?? contactRoutes["Something else"];
        update((s) => ({ messages: [{ ...input, ticket, routedTo, at: stamp() }, ...s.messages] }));
        return { ticket, routedTo };
      },

      recordAudit: (action: string, target: string, scope: string) => update((s) => ({ audit: log(s, action, target, scope) })),

      resetDemo: () => update((s) => ({ ...seed(), session: s.session, role: s.role })),
    };
  }, []);

  return { ...state, persona: personas[state.role], ...actions };
}

type ClubStore = ReturnType<typeof useClubState>;

const ClubContext = createContext<ClubStore | null>(null);

export function ClubProvider({ children }: { children: ReactNode }) {
  const value = useClubState();
  return <ClubContext.Provider value={value}>{children}</ClubContext.Provider>;
}

export function useClub() {
  const value = useContext(ClubContext);
  if (!value) throw new Error("useClub must be used inside <ClubProvider>");
  return value;
}
