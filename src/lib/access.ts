import { rolePermissions, type Permission, type Persona, type Task, type TaskStatus } from "@/data/workspace";

export const has = (persona: Persona, permission: Permission) => rolePermissions[persona.role].includes(permission);

export const isOrgWide = (persona: Persona) => persona.role === "president" || persona.role === "vp";

export const inScope = (persona: Persona, department: string | null) =>
  isOrgWide(persona) || (!!department && persona.department === department);

export const terminalStatuses: TaskStatus[] = ["Completed", "Cancelled"];

/** Overdue is computed from the due date and a non-terminal status (spec §9.3). */
export const isOverdue = (task: Task) =>
  !terminalStatuses.includes(task.status) && new Date(`${task.due}T23:59:59`).getTime() < Date.now();

/** Members see only their own tasks; Heads/Co-Heads see their department; President/VP see everything. */
export function canSeeTask(persona: Persona, task: Task) {
  if (isOrgWide(persona)) return true;
  if (persona.role === "head" || persona.role === "cohead") return task.department === persona.department;
  if (persona.role === "member") return task.assignees.includes(persona.name);
  return false;
}

export type TaskAction = "start" | "block" | "unblock" | "submit" | "review" | "accept" | "revise" | "cancel";

/** Workflow table from spec §9.3. */
export const transitions: Record<TaskAction, { from: TaskStatus[]; to: TaskStatus; label: string; actor: "assignee" | "reviewer" | "manager" }> = {
  start: { from: ["To Do"], to: "In Progress", label: "Start work", actor: "assignee" },
  block: { from: ["In Progress"], to: "Blocked", label: "Report blocker", actor: "assignee" },
  unblock: { from: ["Blocked"], to: "In Progress", label: "Blocker resolved", actor: "assignee" },
  submit: { from: ["In Progress", "Needs Revision"], to: "Submitted", label: "Submit for review", actor: "assignee" },
  review: { from: ["Submitted"], to: "Under Review", label: "Start review", actor: "reviewer" },
  accept: { from: ["Submitted", "Under Review"], to: "Completed", label: "Accept & complete", actor: "reviewer" },
  revise: { from: ["Submitted", "Under Review"], to: "Needs Revision", label: "Request changes", actor: "reviewer" },
  cancel: {
    from: ["To Do", "In Progress", "Blocked", "Submitted", "Under Review", "Needs Revision"],
    to: "Cancelled",
    label: "Cancel task",
    actor: "manager",
  },
};

export const canManageTasks = (persona: Persona, department: string) =>
  (has(persona, "tasks.create") || has(persona, "tasks.assign")) && inScope(persona, department);

/** Returns the workflow actions this persona may perform on a task. */
export function taskActions(task: Task, persona: Persona) {
  const assignee = task.assignees.includes(persona.name);
  const manager = canManageTasks(persona, task.department);
  // Independent review: an assignee can never approve their own submission.
  const reviewer = has(persona, "tasks.review") && inScope(persona, task.department) && !assignee;
  return (Object.keys(transitions) as TaskAction[])
    .filter((key) => {
      const rule = transitions[key];
      if (!rule.from.includes(task.status)) return false;
      if (key === "submit" && !task.requiresReview) return assignee;
      if (rule.actor === "assignee") return assignee || (key === "unblock" && manager);
      if (rule.actor === "reviewer") return reviewer;
      return manager;
    })
    .map((key) => ({
      key,
      ...transitions[key],
      label: key === "submit" && !task.requiresReview ? "Mark complete" : transitions[key].label,
      to: key === "submit" && !task.requiresReview ? ("Completed" as TaskStatus) : transitions[key].to,
    }));
}

export function canSeeFile(persona: Persona, scope: string) {
  if (scope === "club") return persona.role !== "techadmin";
  if (scope === "leadership") return isOrgWide(persona) || persona.role === "head";
  return inScope(persona, scope);
}
