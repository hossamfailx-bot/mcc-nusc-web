import { useState } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { Activity, ArrowUpRight, Bell, CalendarDays, CircleCheck, Clock, Database, HardDrive, ListChecks, Megaphone, Plus, Server, Users } from "lucide-react";
import { CreateTaskModal, DashHeader, Panel, StatCard, TaskDrawer } from "@/components/dashboard";
import { Avatar, ProgressBar, StatusBadge } from "@/components/ui";
import { departmentBySlug, departments, upcomingEvents } from "@/data/site";
import { canSeeTask, has, isOrgWide, isOverdue, taskActions, terminalStatuses } from "@/lib/access";
import { EASE } from "@/lib/motion";
import { canSeeNotice, useClub } from "@/lib/store";
import { cx, formatDate, formatTime, relativeTime } from "@/lib/utils";
import { usePageTitle } from "@/lib/title";

const pill = { red: "bg-rose-500/10 text-rose-600 dark:text-rose-300", amber: "bg-amber-500/10 text-amber-700 dark:text-amber-300", blue: "bg-brand/10 text-brand-text" };

function SystemOverview() {
  const { audit } = useClub();
  const technical = audit.filter((entry) => entry.scope === "system");
  const checks = ["HTTPS & secure headers", "Nightly backups with tested restore", "MFA required for privileged accounts", "Secrets stored outside source control", "Error monitoring & uptime alerts"];
  return (
    <div className="space-y-6">
      <DashHeader crumbs={["Workspace", "Platform"]} title="System health" text="Technical administrators manage the platform — no club governance permissions are granted by default." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Uptime (30 days)" value={99} suffix=".98%" hint="Target 99.5% monthly" icon={Activity} />
        <StatCard label="Active sessions" value={37} hint="Across all roles" icon={Users} index={1} />
        <StatCard label="Error rate" value={0} suffix=".02%" hint="Last 24 hours" icon={Server} index={2} />
        <StatCard label="Storage used" value={42} suffix="%" hint="Private object storage" icon={HardDrive} index={3} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Environments">
          <ul className="space-y-3">
            {[
              ["Development", "Active implementation", "Healthy"],
              ["Staging", "Acceptance testing", "Healthy"],
              ["Production", "Real users & official content", "Healthy"],
            ].map(([name, text, status]) => (
              <li key={name} className="flex items-center justify-between rounded-xl border border-line p-4">
                <div className="flex items-center gap-3">
                  <Database size={18} className="text-brand-text" />
                  <div>
                    <p className="text-sm font-semibold text-ink">{name}</p>
                    <p className="text-xs text-muted">{text}</p>
                  </div>
                </div>
                <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <span className="size-2 animate-pulse rounded-full bg-emerald-500" /> {status}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Security checklist">
          <ul className="space-y-3">
            {checks.map((check) => (
              <li key={check} className="flex items-center gap-3 text-sm text-ink-soft">
                <CircleCheck size={17} className="shrink-0 text-emerald-500" /> {check}
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <Panel title="Recent technical events">
        <ul className="divide-y divide-line">
          {technical.map((entry) => (
            <li key={entry.id} className="flex items-center justify-between gap-4 py-3 text-sm">
              <span className="text-ink">
                <span className="font-semibold">{entry.action}</span> · {entry.target}
              </span>
              <span className="shrink-0 text-xs text-faint">{relativeTime(entry.at)}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

export default function Overview() {
  usePageTitle("Dashboard · Overview");
  const club = useClub();
  const { persona } = club;
  const [createOpen, setCreateOpen] = useState(false);
  const [taskId, setTaskId] = useState<string | null>(null);
  if (persona.role === "techadmin") return <SystemOverview />;

  const orgWide = isOrgWide(persona);
  const visible = club.tasks.filter((task) => canSeeTask(persona, task));
  const open = visible.filter((task) => !terminalStatuses.includes(task.status));
  const overdue = open.filter(isOverdue);
  const toReview = visible.filter((task) => taskActions(task, persona).some((action) => action.key === "accept"));
  const mySubmitted = visible.filter((task) => ["Submitted", "Under Review"].includes(task.status));
  const upcoming = upcomingEvents(club.events);
  const next = upcoming[0];
  const unread = club.notifications.filter((n) => canSeeNotice(persona, n) && !n.read).length;
  const teamSize = club.members.filter((m) => m.status === "Active" && (orgWide || m.department === persona.department)).length;
  const department = departmentBySlug(persona.department);

  const stats =
    persona.role === "member"
      ? [
          { label: "Tasks assigned to me", value: open.length, hint: `${overdue.length} overdue`, alert: overdue.length > 0, icon: ListChecks },
          { label: "Awaiting review", value: mySubmitted.length, hint: "Your submitted work", icon: Clock },
          { label: "Upcoming events", value: upcoming.length, hint: next ? `Next event · ${formatDate(next.date, { day: "2-digit", month: "short" })}` : "Nothing scheduled", icon: CalendarDays },
          { label: "Unread notifications", value: unread, hint: "Reviews, mentions and reminders", icon: Bell },
        ]
      : [
          { label: orgWide ? "Active members" : "Department members", value: teamSize, hint: orgWide ? `Across ${departments.length} departments` : department?.name, icon: Users },
          { label: "Open tasks", value: open.length, hint: `${overdue.length} overdue · action needed`, alert: overdue.length > 0, icon: ListChecks },
          { label: "Awaiting review", value: toReview.length, hint: "Submitted deliverables", icon: Clock },
          { label: "Upcoming events", value: upcoming.length, hint: next ? `Next event · ${formatDate(next.date, { day: "2-digit", month: "short" })}` : "Nothing scheduled", icon: CalendarDays },
        ];

  const scopeDepartments = orgWide ? departments : departments.filter((d) => d.slug === persona.department);
  const progress = scopeDepartments.map((d) => {
    const list = club.tasks.filter((t) => t.department === d.slug && t.status !== "Cancelled");
    return { department: d, done: list.filter((t) => t.status === "Completed").length, total: list.length };
  });

  const attention = [
    { count: overdue.length, label: "Overdue tasks", text: "Follow up with task owners.", tone: "red" as const, to: "/dashboard/tasks" },
    { count: open.filter((t) => t.status === "Blocked").length, label: "Blocked tasks", text: "Review blockers with task owners.", tone: "amber" as const, to: "/dashboard/tasks" },
    persona.role === "member"
      ? { count: open.filter((t) => t.status === "Needs Revision").length, label: "Changes requested", text: "Update and resubmit your work.", tone: "blue" as const, to: "/dashboard/tasks" }
      : { count: toReview.length, label: "Awaiting your review", text: "Approve or request changes.", tone: "blue" as const, to: "/dashboard/tasks" },
    ...(has(persona, "applications.review")
      ? [{ count: club.applications.filter((a) => a.status === "Submitted").length, label: "New applications", text: "Start the recruitment review.", tone: "blue" as const, to: "/dashboard/recruitment" }]
      : []),
  ];

  const activity = [
    ...visible.flatMap((task) => task.history.map((entry) => ({ ...entry, target: task.id }))),
    ...(has(persona, "audit.view")
      ? club.audit.filter((entry) => (orgWide ? entry.scope !== "system" : entry.scope === persona.department)).map((entry) => ({ at: entry.at, actor: entry.actor, text: entry.action, target: entry.target }))
      : []),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <DashHeader
        crumbs={["Workspace", orgWide ? "All departments" : (department?.name ?? "")]}
        title={persona.role === "member" ? `Welcome back, ${persona.name.split(" ")[0]}` : "Club overview"}
        text={persona.role === "member" ? "Here’s what needs your attention today." : "A clear picture of the work moving our community forward."}
        actions={
          <>
            {has(persona, "announcements.create") && (
              <Link to="/dashboard/announcements" className="button-secondary">
                <Megaphone size={15} /> Post update
              </Link>
            )}
            {has(persona, "tasks.create") ? (
              <button onClick={() => setCreateOpen(true)} className="button-primary">
                <Plus size={15} /> Create task
              </button>
            ) : (
              <Link to="/dashboard/tasks" className="button-primary">
                Open my tasks <ArrowUpRight size={14} />
              </Link>
            )}
          </>
        }
      />

      <p className="text-xs font-medium text-faint">{orgWide ? "Organization-wide view" : persona.role === "member" ? "Personal view · only your assigned work" : `${department?.name} department view`}</p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => (
          <StatCard key={stat.label} {...stat} index={index} />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        {persona.role === "member" ? (
          <Panel title="My tasks" action={<Link to="/dashboard/tasks" className="text-link">View board</Link>}>
            <ul className="space-y-2">
              {open.map((task) => (
                <li key={task.id}>
                  <button onClick={() => setTaskId(task.id)} className="flex w-full items-center gap-4 rounded-xl border border-line p-4 text-left transition hover:border-line-strong">
                    <span className="text-[10px] font-bold text-faint">{task.id}</span>
                    <span className="flex-1 text-sm font-semibold text-ink">{task.title}</span>
                    <StatusBadge status={task.status} />
                    <span className={cx("hidden text-xs sm:block", isOverdue(task) ? "font-semibold text-rose-600 dark:text-rose-400" : "text-muted")}>{formatDate(task.due, { day: "2-digit", month: "short" })}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
        ) : (
          <Panel title="Department progress" action={<span className="text-[11px] text-faint">Completed / all tasks · current term</span>}>
            <ul className="space-y-4">
              {progress.map(({ department: d, done, total }) => (
                <li key={d.slug} className="grid grid-cols-[150px_1fr_48px] items-center gap-4 text-sm">
                  <span className="truncate text-ink-soft">{d.name}</span>
                  <ProgressBar value={done} max={Math.max(total, 1)} />
                  <span className="text-right text-xs text-muted">
                    {done} / {total}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        )}

        <Panel title="Needs your attention">
          <ul className="space-y-3">
            {attention.map((item, index) => (
              <motion.li key={item.label} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + index * 0.06, ease: EASE }}>
                <Link to={item.to} className="flex items-start gap-3 rounded-xl p-2 transition hover:bg-page-alt">
                  <span className={cx("grid h-7 min-w-9 place-items-center rounded-full px-2 text-xs font-bold", pill[item.tone])}>{String(item.count).padStart(2, "0")}</span>
                  <span>
                    <span className="block text-sm font-semibold text-ink">{item.label}</span>
                    <span className="block text-xs text-muted">{item.text}</span>
                  </span>
                </Link>
              </motion.li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Panel title="Recent activity">
          <ul className="divide-y divide-line">
            {activity.length === 0 && <li className="py-3 text-sm text-muted">No recent activity in your scope.</li>}
            {activity.map((entry, index) => (
              <li key={index} className="flex items-center gap-3 py-3">
                <Avatar name={entry.actor} size={32} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-ink">
                    <span className="font-semibold">{entry.actor}</span> · {entry.text}
                  </p>
                  <p className="text-[11px] text-faint">
                    {entry.target} · {relativeTime(entry.at)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Next on the calendar">
          {next ? (
            <div>
              <span className="rounded-full bg-surface-2 px-3 py-1 text-[11px] font-bold text-brand-text">{formatDate(next.date, { day: "2-digit", month: "short" }).toUpperCase()}</span>
              <p className="mt-4 text-xl font-semibold text-ink">{next.title}</p>
              <p className="mt-2 text-sm text-muted">
                {formatTime(next.start)} · {next.mode}
                <br />
                Owner: {departmentBySlug(next.department)?.name} department
              </p>
              <ProgressBar value={next.registered} max={next.capacity} className="mt-5" />
              <p className="mt-2 text-[11px] text-faint">
                {next.registered} of {next.capacity} seats registered
              </p>
              <Link to="/dashboard/events" className="text-link mt-5">
                Open event plan <ArrowUpRight size={13} />
              </Link>
            </div>
          ) : (
            <p className="text-sm text-muted">No upcoming events.</p>
          )}
        </Panel>
      </div>

      <CreateTaskModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <TaskDrawer taskId={taskId} onClose={() => setTaskId(null)} />
    </div>
  );
}
