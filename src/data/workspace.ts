import { isoDate, stamp } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Roles & permissions (spec §3, §4 and Appendix A)                    */
/* ------------------------------------------------------------------ */

export type RoleKey = "president" | "vp" | "head" | "cohead" | "member" | "techadmin";

export const roleOrder: RoleKey[] = ["president", "vp", "head", "cohead", "member", "techadmin"];

export const roleLabels: Record<RoleKey, string> = {
  president: "President",
  vp: "Vice President",
  head: "Department Head",
  cohead: "Co-Head",
  member: "Member",
  techadmin: "Technical Administrator",
};

export type Permission =
  | "dashboard.view"
  | "users.view"
  | "users.invite"
  | "users.suspend"
  | "roles.view"
  | "roles.assign"
  | "permissions.manage"
  | "departments.manage"
  | "department.members.manage"
  | "tasks.create"
  | "tasks.assign"
  | "tasks.review"
  | "tasks.delete"
  | "projects.manage"
  | "events.manage"
  | "applications.review"
  | "announcements.create"
  | "content.publish"
  | "files.manage"
  | "reports.view"
  | "reports.export"
  | "audit.view"
  | "settings.manage"
  | "integrations.manage";

export const permissionCatalogue: { key: Permission; meaning: string }[] = [
  { key: "dashboard.view", meaning: "Open dashboard." },
  { key: "users.view", meaning: "View member records within allowed scope." },
  { key: "users.invite", meaning: "Invite approved members." },
  { key: "users.suspend", meaning: "Suspend/deactivate accounts." },
  { key: "roles.view", meaning: "View roles and assigned permissions." },
  { key: "roles.assign", meaning: "Assign roles within grantable scope." },
  { key: "permissions.manage", meaning: "Grant/revoke granular permissions within authority." },
  { key: "departments.manage", meaning: "Create/edit/archive departments." },
  { key: "department.members.manage", meaning: "Manage membership of scoped department." },
  { key: "tasks.create", meaning: "Create tasks within allowed scope." },
  { key: "tasks.assign", meaning: "Assign/reassign tasks." },
  { key: "tasks.review", meaning: "Approve/request revision for submissions." },
  { key: "tasks.delete", meaning: "Archive/delete tasks, subject to retention rules." },
  { key: "projects.manage", meaning: "Manage projects within scope." },
  { key: "events.manage", meaning: "Create/manage events." },
  { key: "applications.review", meaning: "Review recruitment applications." },
  { key: "announcements.create", meaning: "Create targeted internal announcements." },
  { key: "content.publish", meaning: "Publish public website content." },
  { key: "files.manage", meaning: "Manage files within scope." },
  { key: "reports.view", meaning: "View reports within scope." },
  { key: "reports.export", meaning: "Export reports and data." },
  { key: "audit.view", meaning: "View audit records within permitted scope." },
  { key: "settings.manage", meaning: "Manage system-level settings." },
  { key: "integrations.manage", meaning: "Configure external integrations." },
];

export const rolePermissions: Record<RoleKey, Permission[]> = {
  president: [
    "dashboard.view", "users.view", "users.invite", "users.suspend", "roles.view", "roles.assign", "permissions.manage",
    "departments.manage", "department.members.manage", "tasks.create", "tasks.assign", "tasks.review", "tasks.delete",
    "projects.manage", "events.manage", "applications.review", "announcements.create", "content.publish", "files.manage",
    "reports.view", "reports.export", "audit.view",
  ],
  vp: [
    "dashboard.view", "users.view", "users.invite", "roles.view", "tasks.create", "tasks.assign", "tasks.review",
    "projects.manage", "events.manage", "applications.review", "announcements.create", "files.manage", "reports.view",
    "reports.export", "audit.view",
  ],
  head: [
    "dashboard.view", "users.view", "department.members.manage", "tasks.create", "tasks.assign", "tasks.review",
    "projects.manage", "events.manage", "announcements.create", "files.manage", "reports.view", "audit.view",
  ],
  cohead: ["dashboard.view", "users.view", "tasks.create", "tasks.review", "files.manage"],
  member: ["dashboard.view"],
  techadmin: ["dashboard.view", "audit.view", "settings.manage", "integrations.manage"],
};

export type Persona = { name: string; role: RoleKey; department: string | null; title: string };

export const personas: Record<RoleKey, Persona> = {
  president: { name: "Nour Ahmed", role: "president", department: null, title: "President" },
  vp: { name: "Youssef Adel", role: "vp", department: null, title: "Vice President" },
  head: { name: "Omar Hassan", role: "head", department: "technical", title: "Head · Technical" },
  cohead: { name: "Hana Khaled", role: "cohead", department: "technical", title: "Co-Head · Technical" },
  member: { name: "Mariam Hassan", role: "member", department: "technical", title: "Member · Technical" },
  techadmin: { name: "Ahmed Fathy", role: "techadmin", department: null, title: "Technical Administrator" },
};

/** Capability matrix from spec §4 (President, VP, Head, Co-Head, Member, Tech Admin). */
export const accessMatrix: { capability: string; values: string[] }[] = [
  { capability: "View all departments", values: ["Yes", "Yes", "No*", "No*", "No", "Technical only"] },
  { capability: "Manage own department", values: ["Yes", "Yes / delegated", "Yes", "Delegated", "No", "No by default"] },
  { capability: "Create/assign tasks", values: ["All", "Cross-team / delegated", "Own dept.", "Own dept. if allowed", "No by default", "No"] },
  { capability: "Update own tasks", values: ["Yes", "Yes", "Yes", "Yes", "Yes", "No"] },
  { capability: "Review task submissions", values: ["All", "As authorized", "Own dept.", "If delegated", "No", "No"] },
  { capability: "Manage members", values: ["All", "Club-level", "Own dept. requests", "If delegated", "Own profile", "Account support only"] },
  { capability: "Change roles/permissions", values: ["Yes", "Limited / delegated", "No", "No", "No", "Technical roles only"] },
  { capability: "View consolidated reports", values: ["Yes", "Yes", "No*", "No*", "Own stats", "System health only"] },
  { capability: "Manage public content", values: ["Yes", "If granted", "No", "No", "No", "Publishing support"] },
  { capability: "Manage system settings", values: ["No by default", "No", "No", "No", "No", "Yes"] },
  { capability: "View audit logs", values: ["Yes", "Limited / delegated", "Own dept. logs", "Limited", "No", "Technical logs"] },
];

/* ------------------------------------------------------------------ */
/* Records                                                             */
/* ------------------------------------------------------------------ */

export type Priority = "Low" | "Normal" | "High" | "Critical";
export type TaskStatus = "To Do" | "In Progress" | "Blocked" | "Submitted" | "Under Review" | "Needs Revision" | "Completed" | "Cancelled";
export type Entry = { at: string; actor: string; text: string };

export type Task = {
  id: string;
  title: string;
  description: string;
  department: string;
  assignees: string[];
  creator: string;
  reviewer: string;
  priority: Priority;
  status: TaskStatus;
  start?: string;
  due: string;
  requiresReview: boolean;
  checklist: { text: string; done: boolean }[];
  comments: Entry[];
  history: Entry[];
};

export type AccountStatus = "Invited" | "Pending Activation" | "Active" | "Suspended" | "Inactive" | "Archived";
export type Member = { id: string; name: string; email: string; role: RoleKey; department: string | null; status: AccountStatus; term: string; joined: string };

export type ApplicationStatus = "Submitted" | "Under Review" | "Shortlisted" | "Interview Scheduled" | "Accepted" | "Rejected" | "Withdrawn";
export type Application = {
  ref: string;
  name: string;
  email: string;
  studentCode?: string;
  phone?: string;
  faculty: string;
  year: string;
  preferences: string[];
  experience: string;
  motivation: string;
  status: ApplicationStatus;
  submitted: string;
  interview?: string;
  notes: Entry[];
  converted?: boolean;
};

export type Audience = { type: "all" } | { type: "department"; value: string } | { type: "role"; value: RoleKey };
export type AnnouncementStatus = "Draft" | "Scheduled" | "Published" | "Expired" | "Archived";
export type Announcement = { id: string; title: string; body: string; audience: Audience; author: string; status: AnnouncementStatus; at: string; public: boolean };

/** `to` holds role keys and/or member names. */
export type Notice = { id: string; text: string; at: string; read: boolean; to: string[] | "all"; link?: string };
export type AuditEntry = { id: string; actor: string; action: string; target: string; scope: string; at: string };

export type Meeting = {
  id: string;
  title: string;
  organizer: string;
  department: string | null;
  date: string;
  attendees: string[];
  agenda: string[];
  decisions: string[];
  actions: { text: string; owner: string; due: string; task?: string }[];
};

export type FileItem = { id: string; name: string; folder: string; scope: string; size: string; uploadedBy: string; at: string; version: number; status: "Scanning" | "Ready" };
export type Registration = { id: string; event: string; name: string; email: string; code: string; at: string; attended: boolean; waitlisted: boolean };
export type ContactMessage = { ticket: string; name: string; email: string; topic: string; message: string; at: string; routedTo: string };

export const delegations = [
  { person: "Hana Khaled", grant: "tasks.review", scope: "Technical", from: isoDate(-3), to: isoDate(11) },
  { person: "Yara Essam", grant: "Acting Head", scope: "Events", from: isoDate(-20), to: isoDate(-6) },
  { person: "Seif Ashraf", grant: "content.publish (draft only)", scope: "Creative & Media", from: isoDate(-1), to: isoDate(30) },
];

/* ------------------------------------------------------------------ */
/* Seed data — relative dates keep the preview realistic on any day    */
/* ------------------------------------------------------------------ */

const hist = (...entries: [number, string, string][]) => entries.map(([days, actor, text]) => ({ at: stamp(days, -2), actor, text }));

export function seedWorkspace() {
  const tasks: Task[] = [
    {
      id: "TECH-018", title: "Set up the workshop starter repository", department: "technical",
      description: "Create a template repository for “Build your first web app” with starter HTML, CSS and a short README so participants can follow along.",
      assignees: ["Mariam Hassan"], creator: "Omar Hassan", reviewer: "Omar Hassan", priority: "High", status: "In Progress",
      start: isoDate(-4), due: isoDate(3), requiresReview: true,
      checklist: [{ text: "Create repository from template", done: true }, { text: "Add starter files", done: false }, { text: "Write setup README", done: false }],
      comments: [{ at: stamp(-1), actor: "Omar Hassan", text: "Keep the README short — participants are beginners." }],
      history: hist([-4, "Omar Hassan", "Created the task"], [-3, "Mariam Hassan", "Moved to In Progress"]),
    },
    {
      id: "TECH-021", title: "Prepare slides for “Build your first web app”", department: "technical",
      description: "Draft a friendly slide deck that walks beginners through each workshop step with plenty of visuals.",
      assignees: ["Mariam Hassan", "Ali Mahmoud"], creator: "Omar Hassan", reviewer: "Omar Hassan", priority: "Normal", status: "Submitted",
      start: isoDate(-6), due: isoDate(2), requiresReview: true,
      checklist: [{ text: "Outline", done: true }, { text: "Slides", done: true }, { text: "Speaker notes", done: true }],
      comments: [], history: hist([-6, "Omar Hassan", "Created the task"], [-1, "Mariam Hassan", "Submitted deliverable: workshop-slides-v2.pptx"]),
    },
    {
      id: "TECH-024", title: "Deploy the event registration page", department: "technical",
      description: "Publish the registration page for upcoming workshops and confirm the confirmation email copy.",
      assignees: ["Ali Mahmoud"], creator: "Omar Hassan", reviewer: "Hana Khaled", priority: "Critical", status: "Under Review",
      start: isoDate(-7), due: isoDate(-1), requiresReview: true,
      checklist: [{ text: "Deploy to staging", done: true }, { text: "Accessibility check", done: true }, { text: "Production release", done: false }],
      comments: [{ at: stamp(0, -3), actor: "Hana Khaled", text: "Reviewing now — looks great on mobile." }],
      history: hist([-7, "Omar Hassan", "Created the task"], [-2, "Ali Mahmoud", "Submitted deliverable for review"], [0, "Hana Khaled", "Started review"]),
    },
    {
      id: "TECH-026", title: "Fix accessibility issues on the club site", department: "technical",
      description: "Resolve focus-state and colour-contrast issues reported in the latest accessibility review.",
      assignees: ["Mariam Hassan"], creator: "Hana Khaled", reviewer: "Hana Khaled", priority: "Normal", status: "To Do",
      due: isoDate(6), requiresReview: true, checklist: [{ text: "Focus rings", done: false }, { text: "Contrast fixes", done: false }],
      comments: [], history: hist([-1, "Hana Khaled", "Created the task and assigned Mariam Hassan"]),
    },
    {
      id: "TECH-027", title: "Speaker briefing for the cloud & AI talk", department: "technical",
      description: "Prepare a briefing document for the online cloud & AI talk, including run-of-show and Q&A guidance.",
      assignees: ["Hana Khaled"], creator: "Omar Hassan", reviewer: "Omar Hassan", priority: "High", status: "Blocked",
      due: isoDate(4), requiresReview: true, checklist: [{ text: "Run-of-show", done: true }, { text: "Speaker confirmation", done: false }],
      comments: [{ at: stamp(-1), actor: "Hana Khaled", text: "Blocked: waiting for the speaker to confirm the session length." }],
      history: hist([-5, "Omar Hassan", "Created the task"], [-1, "Hana Khaled", "Reported a blocker"]),
    },
    {
      id: "TECH-015", title: "Audit laptop availability for workshops", department: "technical",
      description: "Count spare laptops available to lend during beginner workshops.",
      assignees: ["Ali Mahmoud"], creator: "Omar Hassan", reviewer: "Omar Hassan", priority: "Low", status: "Completed",
      due: isoDate(-5), requiresReview: true, checklist: [{ text: "Inventory", done: true }],
      comments: [], history: hist([-12, "Omar Hassan", "Created the task"], [-6, "Ali Mahmoud", "Submitted"], [-5, "Omar Hassan", "Accepted submission"]),
    },
    {
      id: "CRM-009", title: "Design the Build Night recap carousel", department: "creative-media",
      description: "Create a 6-slide recap carousel using consented photos from Build Night.",
      assignees: ["Nada Ibrahim"], creator: "Rana Yasser", reviewer: "Rana Yasser", priority: "Normal", status: "Needs Revision",
      due: isoDate(1), requiresReview: true, checklist: [{ text: "Select photos", done: true }, { text: "Design slides", done: true }],
      comments: [{ at: stamp(-1), actor: "Rana Yasser", text: "Lovely direction — please swap slide 4 for a consented photo." }],
      history: hist([-6, "Rana Yasser", "Created the task"], [-2, "Nada Ibrahim", "Submitted"], [-1, "Rana Yasser", "Requested changes"]),
    },
    {
      id: "CRM-011", title: "Poster for “Meet the departments”", department: "creative-media",
      description: "Design the main poster and story variants for the Meet the departments event.",
      assignees: ["Nada Ibrahim"], creator: "Rana Yasser", reviewer: "Rana Yasser", priority: "High", status: "In Progress",
      due: isoDate(-2), requiresReview: true, checklist: [{ text: "Poster", done: true }, { text: "Story variants", done: false }],
      comments: [], history: hist([-8, "Rana Yasser", "Created the task"], [-6, "Nada Ibrahim", "Moved to In Progress"]),
    },
    {
      id: "OPS-006", title: "Write the new member onboarding guide", department: "people-operations",
      description: "A friendly guide covering club values, departments, tools and first-week expectations.",
      assignees: ["Hossam Ali"], creator: "Laila Samir", reviewer: "Laila Samir", priority: "Normal", status: "To Do",
      due: isoDate(8), requiresReview: true, checklist: [], comments: [], history: hist([-2, "Laila Samir", "Created the task"]),
    },
    {
      id: "EVT-012", title: "Confirm the venue booking for 12 Dec", department: "events",
      description: "Secure the main courtyard booking and share the floor plan with all departments.",
      assignees: ["Mostafa Kamal"], creator: "Youssef Adel", reviewer: "Youssef Adel", priority: "Critical", status: "Blocked",
      due: isoDate(-1), requiresReview: false, checklist: [{ text: "Request submitted", done: true }, { text: "Approval received", done: false }],
      comments: [{ at: stamp(-1), actor: "Mostafa Kamal", text: "Waiting on campus administration approval." }],
      history: hist([-9, "Youssef Adel", "Created a cross-team task"], [-2, "Mostafa Kamal", "Reported a blocker"]),
    },
    {
      id: "EVT-014", title: "Volunteer schedule for Meet the departments", department: "events",
      description: "Build a shift schedule for volunteers across all six booths.",
      assignees: ["Yara Essam"], creator: "Mostafa Kamal", reviewer: "Mostafa Kamal", priority: "Normal", status: "In Progress",
      due: isoDate(5), requiresReview: true, checklist: [{ text: "Collect availability", done: true }, { text: "Draft schedule", done: false }],
      comments: [], history: hist([-4, "Mostafa Kamal", "Created the task"], [-3, "Yara Essam", "Moved to In Progress"]),
    },
    {
      id: "PR-004", title: "Outreach list for partner speakers", department: "public-relations",
      description: "Compile a shortlist of potential speakers for next term's tech talks.",
      assignees: ["Ahmed Tarek"], creator: "Youssef Adel", reviewer: "Youssef Adel", priority: "Normal", status: "Submitted",
      due: isoDate(2), requiresReview: true, checklist: [{ text: "Shortlist", done: true }],
      comments: [], history: hist([-7, "Youssef Adel", "Created the task"], [-1, "Ahmed Tarek", "Submitted deliverable"]),
    },
    {
      id: "LND-007", title: "Outline the peer-learning curriculum", department: "learning-development",
      description: "Draft a 6-week peer-learning path for first-year members.",
      assignees: ["Farah Adel"], creator: "Salma Mostafa", reviewer: "Salma Mostafa", priority: "Normal", status: "To Do",
      due: isoDate(10), requiresReview: true, checklist: [], comments: [], history: hist([-1, "Salma Mostafa", "Created the task"]),
    },
    {
      id: "LND-008", title: "Facilitator notes for the public speaking lab", department: "learning-development",
      description: "Write facilitator notes and feedback prompts for the public speaking lab.",
      assignees: ["Farah Adel"], creator: "Salma Mostafa", reviewer: "Salma Mostafa", priority: "High", status: "In Progress",
      due: isoDate(-3), requiresReview: true, checklist: [{ text: "Warm-ups", done: true }, { text: "Feedback prompts", done: false }],
      comments: [], history: hist([-9, "Salma Mostafa", "Created the task"], [-7, "Farah Adel", "Moved to In Progress"]),
    },
  ];

  const member = (id: number, name: string, role: RoleKey, department: string | null, status: AccountStatus, joinedDays: number): Member => ({
    id: `M-${String(id).padStart(3, "0")}`,
    name,
    email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@university.edu`,
    role,
    department,
    status,
    term: "2026 / 2027",
    joined: isoDate(joinedDays),
  });

  const members: Member[] = [
    member(1, "Nour Ahmed", "president", null, "Active", -180),
    member(2, "Youssef Adel", "vp", null, "Active", -175),
    member(3, "Omar Hassan", "head", "technical", "Active", -170),
    member(4, "Hana Khaled", "cohead", "technical", "Active", -160),
    member(5, "Mariam Hassan", "member", "technical", "Active", -60),
    member(6, "Ali Mahmoud", "member", "technical", "Active", -58),
    member(7, "Rana Yasser", "head", "creative-media", "Active", -165),
    member(8, "Nada Ibrahim", "member", "creative-media", "Active", -55),
    member(9, "Laila Samir", "head", "people-operations", "Active", -150),
    member(10, "Hossam Ali", "member", "people-operations", "Pending Activation", -3),
    member(11, "Mostafa Kamal", "head", "events", "Active", -150),
    member(12, "Yara Essam", "cohead", "events", "Active", -120),
    member(13, "Ahmed Tarek", "head", "public-relations", "Active", -140),
    member(14, "Salma Mostafa", "head", "learning-development", "Active", -140),
    member(15, "Farah Adel", "cohead", "learning-development", "Active", -100),
    member(16, "Ziad Hany", "member", "technical", "Invited", -1),
    member(17, "Mona Fawzy", "member", "creative-media", "Suspended", -90),
    member(18, "Kareem Samy", "member", "events", "Inactive", -200),
    member(19, "Ahmed Fathy", "techadmin", null, "Active", -170),
  ];

  const application = (
    ref: string, name: string, faculty: string, year: string, preferences: string[], status: ApplicationStatus, days: number, extra: Partial<Application> = {},
  ): Application => ({
    ref, name, email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@university.edu`, faculty, year, preferences, status,
    experience: "Joined a few online courses and a school club.",
    motivation: "I want to learn by doing and meet people who care about building things together.",
    submitted: stamp(days), notes: [], ...extra,
  });

  const applications: Application[] = [
    application("MCC-26-0131", "Aya Mohamed", "Computers & Artificial Intelligence", "Second year", ["technical", "learning-development"], "Under Review", -6,
      { notes: [{ at: stamp(-2), actor: "Omar Hassan", text: "Strong portfolio of small web projects." }] }),
    application("MCC-26-0134", "Mahmoud Saeed", "Engineering", "Third year", ["events", "public-relations"], "Shortlisted", -5),
    application("MCC-26-0136", "Nourhan Adel", "Mass Communication", "First year", ["creative-media"], "Interview Scheduled", -5, { interview: stamp(2) }),
    application("MCC-26-0138", "Khaled Emad", "Commerce", "Second year", ["people-operations"], "Submitted", -2),
    application("MCC-26-0139", "Reem Hesham", "Computers & Artificial Intelligence", "Fourth year", ["technical"], "Accepted", -8),
    application("MCC-26-0140", "Tamer Fouad", "Pharmacy", "First year", ["events"], "Rejected", -9),
    application("MCC-26-0141", "Jana Ashraf", "Arts", "Second year", ["creative-media", "public-relations"], "Submitted", -1),
  ];

  const announcements: Announcement[] = [
    { id: "A-1", title: "Welcome to the 2026 / 2027 term", body: "A warm welcome to every new and returning member. Check your department workspace for this week's priorities.", audience: { type: "all" }, author: "Nour Ahmed", status: "Published", at: stamp(-10), public: false },
    { id: "A-2", title: "Workshop volunteers needed for 06 Dec", body: "We need four volunteers to help participants during “Build your first web app”. Reply in the task thread.", audience: { type: "department", value: "technical" }, author: "Omar Hassan", status: "Published", at: stamp(-2), public: false },
    { id: "A-3", title: "Recruitment is open", body: "Applications for all six departments are open until 15 December. Share the Join Us page with friends!", audience: { type: "all" }, author: "Laila Samir", status: "Published", at: stamp(-9), public: true },
    { id: "A-4", title: "Department reports due Friday", body: "Heads, please submit your monthly department report through the workspace.", audience: { type: "role", value: "head" }, author: "Youssef Adel", status: "Scheduled", at: stamp(3), public: false },
    { id: "A-5", title: "Brand assets updated", body: "New poster templates and logo files are available in Files › Brand assets.", audience: { type: "all" }, author: "Rana Yasser", status: "Draft", at: stamp(0), public: false },
    { id: "A-6", title: "Build Night photo consent forms", body: "Please return photo consent forms so we can share the recap.", audience: { type: "all" }, author: "Mostafa Kamal", status: "Expired", at: stamp(-20), public: false },
  ];

  const notifications: Notice[] = [
    { id: "N-1", text: "TECH-021 was submitted for your review", at: stamp(-1), read: false, to: ["head", "cohead"], link: "/dashboard/tasks" },
    { id: "N-2", text: "You were assigned TECH-026 · Fix accessibility issues", at: stamp(-1, -3), read: false, to: ["member"], link: "/dashboard/tasks" },
    { id: "N-3", text: "Deadline approaching: TECH-018 is due in 3 days", at: stamp(0, -5), read: false, to: ["member"], link: "/dashboard/tasks" },
    { id: "N-4", text: "4 tasks are overdue across departments", at: stamp(0, -2), read: false, to: ["president", "vp"], link: "/dashboard/tasks" },
    { id: "N-5", text: "New application received: MCC-26-0141", at: stamp(-1, -6), read: false, to: ["president", "vp"], link: "/dashboard/recruitment" },
    { id: "N-6", text: "Announcement published: Recruitment is open", at: stamp(-9), read: true, to: "all", link: "/dashboard/announcements" },
    { id: "N-7", text: "Nightly backup completed successfully", at: stamp(0, -7), read: false, to: ["techadmin"] },
    { id: "N-8", text: "Hana Khaled was granted tasks.review for Technical", at: stamp(-3), read: true, to: ["president", "head", "cohead"] },
  ];

  const audit: AuditEntry[] = [
    { id: "L-1", actor: "Nour Ahmed", action: "Granted permission", target: "tasks.review → Hana Khaled", scope: "technical", at: stamp(-3) },
    { id: "L-2", actor: "Youssef Adel", action: "Exported report", target: "Tasks by department (CSV)", scope: "org", at: stamp(-2) },
    { id: "L-3", actor: "Omar Hassan", action: "Approved submission", target: "TECH-015", scope: "technical", at: stamp(-5) },
    { id: "L-4", actor: "Ahmed Fathy", action: "Rotated deployment secret", target: "Production environment", scope: "system", at: stamp(-1) },
    { id: "L-5", actor: "Nour Ahmed", action: "Changed role", target: "Laila Samir → Head · People & Operations", scope: "org", at: stamp(-12) },
    { id: "L-6", actor: "Nour Ahmed", action: "Suspended account", target: "Mona Fawzy", scope: "org", at: stamp(-7) },
    { id: "L-7", actor: "Rana Yasser", action: "Uploaded file", target: "MCC NUSC brand kit v3", scope: "creative-media", at: stamp(-4) },
    { id: "L-8", actor: "System", action: "Delegation expired", target: "Acting Head · Events (Yara Essam)", scope: "events", at: stamp(-6) },
    { id: "L-9", actor: "Ahmed Fathy", action: "Verified backup restore", target: "Staging restore drill", scope: "system", at: stamp(-10) },
  ];

  const meetings: Meeting[] = [
    {
      id: "MT-1", title: "Technical weekly sync", organizer: "Omar Hassan", department: "technical", date: stamp(-1),
      attendees: ["Omar Hassan", "Hana Khaled", "Mariam Hassan", "Ali Mahmoud"],
      agenda: ["Workshop readiness", "Registration page review", "Cloud & AI talk briefing"],
      decisions: ["Starter repository will be shared 48 hours before the workshop", "Hana reviews TECH-024 before release"],
      actions: [
        { text: "Share the starter repository with volunteers", owner: "Mariam Hassan", due: isoDate(2) },
        { text: "Confirm projector and power for 06 Dec", owner: "Ali Mahmoud", due: isoDate(3) },
      ],
    },
    {
      id: "MT-2", title: "Leadership council", organizer: "Nour Ahmed", department: null, date: stamp(-4),
      attendees: ["Nour Ahmed", "Youssef Adel", "Omar Hassan", "Rana Yasser", "Laila Samir", "Mostafa Kamal", "Ahmed Tarek", "Salma Mostafa"],
      agenda: ["Recruitment timeline", "December events", "Department reports"],
      decisions: ["Recruitment closes 15 Dec", "Monthly department reports due each Friday after the 1st"],
      actions: [{ text: "Draft the recruitment interview guide", owner: "Laila Samir", due: isoDate(5) }],
    },
    {
      id: "MT-3", title: "Event planning · Meet the departments", organizer: "Mostafa Kamal", department: "events", date: stamp(-2),
      attendees: ["Mostafa Kamal", "Yara Essam", "Kareem Samy"],
      agenda: ["Booth layout", "Volunteer shifts", "Accessibility"],
      decisions: ["Each department hosts one five-minute mini challenge"],
      actions: [{ text: "Finalize the booth layout", owner: "Yara Essam", due: isoDate(4) }],
    },
  ];

  const files: FileItem[] = [
    { id: "F-1", name: "MCC NUSC brand kit v3.zip", folder: "Brand assets", scope: "club", size: "24.6 MB", uploadedBy: "Rana Yasser", at: stamp(-4), version: 3, status: "Ready" },
    { id: "F-2", name: "Workshop slide template.pptx", folder: "Templates", scope: "club", size: "3.1 MB", uploadedBy: "Rana Yasser", at: stamp(-14), version: 2, status: "Ready" },
    { id: "F-3", name: "Code of conduct.pdf", folder: "Policies", scope: "club", size: "412 KB", uploadedBy: "Nour Ahmed", at: stamp(-60), version: 1, status: "Ready" },
    { id: "F-4", name: "New member onboarding guide.pdf", folder: "Onboarding", scope: "club", size: "1.8 MB", uploadedBy: "Laila Samir", at: stamp(-20), version: 4, status: "Ready" },
    { id: "F-5", name: "Starter repository setup.md", folder: "Technical docs", scope: "technical", size: "18 KB", uploadedBy: "Omar Hassan", at: stamp(-3), version: 2, status: "Ready" },
    { id: "F-6", name: "Leadership council minutes.docx", folder: "Meeting minutes", scope: "leadership", size: "86 KB", uploadedBy: "Youssef Adel", at: stamp(-4), version: 1, status: "Ready" },
    { id: "F-7", name: "Build Night photo release forms.pdf", folder: "Policies", scope: "events", size: "2.2 MB", uploadedBy: "Mostafa Kamal", at: stamp(-15), version: 1, status: "Ready" },
    { id: "F-8", name: "Recap carousel drafts.fig", folder: "Brand assets", scope: "creative-media", size: "9.4 MB", uploadedBy: "Nada Ibrahim", at: stamp(-2), version: 2, status: "Ready" },
  ];

  return { tasks, members, applications, announcements, notifications, audit, meetings, files };
}
