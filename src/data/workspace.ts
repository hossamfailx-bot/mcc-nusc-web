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

export const delegations: { person: string; grant: string; scope: string; from: string; to: string }[] = [];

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
export type ContactMessage = { ticket: string; name: string; email: string; topic: string; message: string; at: string };

/* ------------------------------------------------------------------ */
/* Initial workspace state. Empty until the Supabase backend is connected. */
/* ------------------------------------------------------------------ */

export function seedWorkspace() {
  return {
    tasks: [] as Task[],
    members: [] as Member[],
    applications: [] as Application[],
    announcements: [] as Announcement[],
    notifications: [] as Notice[],
    audit: [] as AuditEntry[],
    meetings: [] as Meeting[],
    files: [] as FileItem[],
  };
}
