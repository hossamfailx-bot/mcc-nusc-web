import { useState, type FormEvent, type ReactNode } from "react";
import { motion } from "framer-motion";
import { CircleCheck, MessageSquare, Send, type LucideIcon } from "lucide-react";
import { departmentBySlug, departments } from "@/data/site";
import type { Priority, Task } from "@/data/workspace";
import { canManageTasks, isOrgWide, isOverdue, taskActions, type TaskAction } from "@/lib/access";
import { EASE, trackPointer } from "@/lib/motion";
import { useClub } from "@/lib/store";
import { cx, formatDate, isoDate, relativeTime } from "@/lib/utils";
import { useToast } from "./toast";
import { Avatar, AvatarStack, Badge, Counter, Drawer, Modal, StatusBadge } from "./ui";

export function DashHeader({ crumbs, title, text, actions }: { crumbs: string[]; title: string; text?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-faint">{crumbs.join("  /  ")}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-[-0.035em] text-ink md:text-[34px]">{title}</h1>
        {text && <p className="mt-1.5 text-sm text-muted">{text}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ title, action, children, className = "" }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className={cx("dash-card p-5 md:p-6", className)}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-[-0.01em] text-ink">{title}</h2>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </motion.section>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  alert = false,
  index = 0,
  suffix = "",
}: {
  label: string;
  value: number;
  hint?: string;
  icon?: LucideIcon;
  alert?: boolean;
  index?: number;
  suffix?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.5, ease: EASE }}
      onMouseMove={trackPointer}
      className="dash-card spotlight relative overflow-hidden p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-muted">{label}</p>
        {Icon && (
          <span className="grid size-8 place-items-center rounded-lg bg-surface-2 text-brand-text">
            <Icon size={15} />
          </span>
        )}
      </div>
      <p className="mt-3 text-4xl font-bold tracking-[-0.04em] text-ink">
        <Counter to={value} suffix={suffix} />
      </p>
      {hint && <p className={cx("mt-2 text-[11px]", alert ? "font-semibold text-rose-600 dark:text-rose-400" : "text-faint")}>{hint}</p>}
    </motion.div>
  );
}

export function TaskCard({ task, onOpen }: { task: Task; onOpen: () => void }) {
  const overdue = isOverdue(task);
  const done = task.checklist.filter((item) => item.done).length;
  return (
    <motion.button
      layout
      layoutId={`task-${task.id}`}
      onClick={onOpen}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 420, damping: 34 }}
      whileHover={{ y: -3 }}
      className="block w-full rounded-xl border border-line bg-surface p-4 text-left shadow-[0_10px_30px_-26px_var(--shadow)] transition-colors hover:border-line-strong"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold tracking-[0.06em] text-faint">{task.id}</span>
        <StatusBadge status={task.priority} />
      </div>
      <p className="mt-2 text-sm font-semibold leading-snug text-ink">{task.title}</p>
      {task.checklist.length > 0 && (
        <div className="mt-3">
          <div className="flex justify-between text-[10px] text-faint">
            <span>Checklist</span>
            <span>
              {done}/{task.checklist.length}
            </span>
          </div>
          <div className="mt-1 h-1 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-brand transition-all duration-500" style={{ width: `${(done / task.checklist.length) * 100}%` }} />
          </div>
        </div>
      )}
      <div className="mt-3 flex items-center justify-between gap-2">
        <AvatarStack names={task.assignees} size={22} />
        <span className={cx("text-[10px] font-semibold", overdue ? "text-rose-600 dark:text-rose-400" : "text-muted")}>
          {overdue && "Overdue · "}
          {formatDate(task.due, { day: "2-digit", month: "short" })}
        </span>
      </div>
    </motion.button>
  );
}

const mainPath = ["To Do", "In Progress", "Submitted", "Under Review", "Completed"];

export function TaskDrawer({ taskId, onClose }: { taskId: string | null; onClose: () => void }) {
  const club = useClub();
  const toast = useToast();
  const [note, setNote] = useState("");
  const [comment, setComment] = useState("");
  const task = club.tasks.find((item) => item.id === taskId);
  const actions = task ? taskActions(task, club.persona) : [];
  const canEditChecklist = !!task && (task.assignees.includes(club.persona.name) || canManageTasks(club.persona, task.department));

  const run = (key: TaskAction, to: string) => {
    if (!task) return;
    if ((key === "revise" || key === "block") && !note.trim()) {
      toast({ title: key === "revise" ? "Add a note for the assignee" : "Describe the blocker", description: "A short note keeps everyone aligned.", tone: "info" });
      return;
    }
    club.runTaskAction(task.id, key, note.trim() || undefined);
    setNote("");
    toast({ title: `${task.id} moved to ${to}`, description: "The change was recorded in the task history." });
  };

  const postComment = (event: FormEvent) => {
    event.preventDefault();
    if (!task || !comment.trim()) return;
    club.addComment(task.id, comment.trim());
    setComment("");
  };

  return (
    <Drawer open={!!task} onClose={onClose} label="Task details">
      {task && (
        <div>
          <div className="flex flex-wrap items-center gap-2 pr-12">
            <span className="text-xs font-bold tracking-[0.06em] text-faint">{task.id}</span>
            <StatusBadge status={task.status} />
            {isOverdue(task) && <StatusBadge status="Overdue" />}
          </div>
          <h2 className="mt-3 text-2xl font-bold tracking-[-0.03em] text-ink">{task.title}</h2>
          <p className="mt-3 text-sm leading-6 text-muted">{task.description}</p>

          <div className="mt-6 flex flex-wrap items-center gap-1.5 rounded-xl bg-page-alt p-3">
            {mainPath.map((status, index) => {
              const reached = mainPath.indexOf(task.status) >= index;
              return (
                <span key={status} className="flex items-center gap-1.5">
                  <span className={cx("rounded-full px-2 py-1 text-[10px] font-semibold transition-colors", task.status === status ? "bg-brand text-white" : reached ? "text-brand-text" : "text-faint")}>
                    {status}
                  </span>
                  {index < mainPath.length - 1 && <span className="text-faint">›</span>}
                </span>
              );
            })}
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
            {[
              ["Department", departmentBySlug(task.department)?.name],
              ["Priority", <StatusBadge key="p" status={task.priority} />],
              ["Assignees", task.assignees.join(", ")],
              ["Reviewer", task.reviewer],
              ["Created by", task.creator],
              ["Due date", formatDate(task.due)],
              ["Start date", task.start ? formatDate(task.start) : "—"],
              ["Review", task.requiresReview ? "Required" : "Not required"],
            ].map(([label, value]) => (
              <div key={label as string}>
                <dt className="text-[10px] font-bold uppercase tracking-[0.1em] text-faint">{label}</dt>
                <dd className="mt-1 font-medium text-ink">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 rounded-2xl border border-line p-4">
            <p className="text-sm font-semibold text-ink">Workflow</p>
            {actions.length > 0 ? (
              <>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional note — required when requesting changes or reporting a blocker"
                  className="input mt-3 min-h-20 resize-none"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  {actions.map((action) => (
                    <button
                      key={action.key}
                      onClick={() => run(action.key, action.to)}
                      className={action.key === "cancel" ? "button-secondary !py-2.5 hover:!border-rose-500 hover:!text-rose-500" : ["submit", "accept", "start"].includes(action.key) ? "button-primary !py-2.5" : "button-secondary !py-2.5"}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <p className="mt-2 text-xs leading-5 text-muted">No workflow actions are available for your role on this task. Assignees update progress; authorized reviewers approve submissions.</p>
            )}
          </div>

          {task.checklist.length > 0 && (
            <div className="mt-8">
              <p className="text-sm font-semibold text-ink">Checklist</p>
              <ul className="mt-3 space-y-2">
                {task.checklist.map((item, index) => (
                  <li key={item.text}>
                    <button
                      disabled={!canEditChecklist}
                      onClick={() => club.toggleCheck(task.id, index)}
                      className="flex w-full items-center gap-3 rounded-xl border border-line px-3 py-2.5 text-left text-sm transition enabled:hover:border-line-strong disabled:cursor-not-allowed"
                    >
                      <motion.span
                        animate={{ scale: item.done ? [1, 1.25, 1] : 1 }}
                        className={cx("grid size-5 shrink-0 place-items-center rounded-md border", item.done ? "border-emerald-500 bg-emerald-500 text-white" : "border-line-strong")}
                      >
                        {item.done && <CircleCheck size={12} />}
                      </motion.span>
                      <span className={item.done ? "text-muted line-through" : "text-ink"}>{item.text}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8">
            <p className="flex items-center gap-2 text-sm font-semibold text-ink">
              <MessageSquare size={15} /> Comments
            </p>
            <div className="mt-3 space-y-3">
              {task.comments.length === 0 && <p className="text-xs text-faint">No comments yet.</p>}
              {task.comments.map((entry, index) => (
                <div key={index} className="flex gap-3">
                  <Avatar name={entry.actor} size={30} />
                  <div className="flex-1 rounded-xl bg-page-alt px-3 py-2.5">
                    <p className="text-xs">
                      <span className="font-semibold text-ink">{entry.actor}</span> <span className="text-faint">· {relativeTime(entry.at)}</span>
                    </p>
                    <p className="mt-1 text-sm text-ink-soft">{entry.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={postComment} className="mt-3 flex gap-2">
              <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Add a comment or @mention" className="input" />
              <button type="submit" className="button-primary !px-3.5" aria-label="Post comment">
                <Send size={15} />
              </button>
            </form>
          </div>

          <div className="mt-8">
            <p className="text-sm font-semibold text-ink">Activity history</p>
            <ol className="mt-4 border-l border-line-strong">
              {[...task.history].reverse().map((entry, index) => (
                <li key={index} className="relative pb-4 pl-5 last:pb-0">
                  <span className="absolute -left-[4.5px] top-1.5 size-2 rounded-full bg-brand" />
                  <p className="text-xs text-ink-soft">
                    <span className="font-semibold text-ink">{entry.actor}</span> · {entry.text}
                  </p>
                  <p className="text-[10px] text-faint">{relativeTime(entry.at)}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </Drawer>
  );
}

export function CreateTaskModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const club = useClub();
  const toast = useToast();
  const scopes = isOrgWide(club.persona) ? departments : departments.filter((d) => d.slug === club.persona.department);
  const blank = () => ({ title: "", description: "", department: scopes[0]?.slug ?? "", assignee: "", priority: "Normal" as Priority, due: isoDate(7), requiresReview: true, checklist: "" });
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const people = club.members.filter((m) => m.department === form.department && m.status === "Active");
  const head = club.members.find((m) => m.department === form.department && m.role === "head")?.name ?? club.persona.name;

  const close = () => {
    onClose();
    setForm(blank());
    setErrors({});
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (form.title.trim().length < 4) next.title = "Give the task a concise title (4+ characters).";
    if (!form.assignee) next.assignee = "Choose who owns this task.";
    if (form.due < isoDate(0)) next.due = "The due date can’t be in the past.";
    setErrors(next);
    if (Object.keys(next).length) return;
    const id = club.createTask({
      title: form.title.trim(),
      description: form.description.trim() || "No description provided.",
      department: form.department,
      assignees: [form.assignee],
      reviewer: head === form.assignee ? club.persona.name : head,
      priority: form.priority,
      due: form.due,
      requiresReview: form.requiresReview,
      checklist: form.checklist.split("\n").map((line) => line.trim()).filter(Boolean),
    });
    toast({ title: `${id} created`, description: `${form.assignee} was notified.` });
    close();
  };

  return (
    <Modal open={open} onClose={close} title="Create task" description="Tasks are scoped to a department. Assignees are notified immediately." size="lg">
      <form onSubmit={submit} noValidate className="grid gap-5 md:grid-cols-2">
        <label className="field md:col-span-2" data-invalid={!!errors.title}>
          Title *
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Prepare workshop slides" />
          {errors.title && <span className="field-error">{errors.title}</span>}
        </label>
        <label className="field md:col-span-2">
          Description
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Scope, instructions and expected outcome" />
        </label>
        <label className="field">
          Department
          <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value, assignee: "" })} disabled={scopes.length < 2}>
            {scopes.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field" data-invalid={!!errors.assignee}>
          Assignee *
          <select value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })}>
            <option value="">Choose a member</option>
            {people.map((m) => (
              <option key={m.id}>{m.name}</option>
            ))}
          </select>
          {errors.assignee && <span className="field-error">{errors.assignee}</span>}
        </label>
        <label className="field">
          Priority
          <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}>
            {(["Low", "Normal", "High", "Critical"] as const).map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label className="field" data-invalid={!!errors.due}>
          Due date *
          <input type="date" value={form.due} min={isoDate(0)} onChange={(e) => setForm({ ...form, due: e.target.value })} />
          {errors.due && <span className="field-error">{errors.due}</span>}
        </label>
        <label className="field md:col-span-2">
          Checklist (one item per line)
          <textarea value={form.checklist} onChange={(e) => setForm({ ...form, checklist: e.target.value })} placeholder={"Draft\nReview\nPublish"} className="!min-h-20" />
        </label>
        <label className="flex items-center gap-3 text-sm text-ink-soft md:col-span-2">
          <input type="checkbox" checked={form.requiresReview} onChange={(e) => setForm({ ...form, requiresReview: e.target.checked })} className="size-4 accent-[var(--brand)]" />
          Requires review by <Badge tone="slate">{head}</Badge> before completion
        </label>
        <div className="flex justify-end gap-2 md:col-span-2">
          <button type="button" onClick={close} className="button-secondary">
            Cancel
          </button>
          <button type="submit" className="button-primary">
            Create task
          </button>
        </div>
      </form>
    </Modal>
  );
}
