import { useState } from "react";
import { motion } from "framer-motion";
import { CalendarDays, Download, FolderKanban, ListChecks, Printer, TriangleAlert, Users } from "lucide-react";
import { DashHeader, Panel, StatCard } from "@/components/dashboard";
import { useToast } from "@/components/toast";
import { ProgressBar } from "@/components/ui";
import { departmentBySlug, departments, upcomingEvents } from "@/data/site";
import { useContent } from "@/lib/content";
import type { TaskStatus } from "@/data/workspace";
import { has, isOrgWide, isOverdue, terminalStatuses } from "@/lib/access";
import { EASE } from "@/lib/motion";
import { useClub } from "@/lib/store";
import { download, isoDate, toCsv } from "@/lib/utils";
import { usePageTitle } from "@/lib/title";

const statusColors: [TaskStatus, string][] = [
  ["To Do", "#94a3b8"],
  ["In Progress", "#2f7bff"],
  ["Blocked", "#f43f5e"],
  ["Submitted", "#8b5cf6"],
  ["Under Review", "#a855f7"],
  ["Needs Revision", "#f59e0b"],
  ["Completed", "#10b981"],
];

const definitions = [
  ["Open tasks", "Tasks not yet Completed or Cancelled."],
  ["Overdue", "Computed: due date has passed and the task is not in a terminal status. It is a badge, not a workflow status."],
  ["On-time rate", "Share of in-scope tasks that are not overdue."],
  ["Workload", "Open tasks per assignee. Task counts alone are never used as a measure of member value or performance."],
];

function Donut({ value, total }: { value: number; total: number }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const pct = total ? value / total : 0;
  return (
    <div className="relative grid size-44 place-items-center">
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--surface-2)" strokeWidth="11" />
        <motion.circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="var(--brand)"
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - pct) }}
          transition={{ duration: 1.2, ease: EASE }}
        />
      </svg>
      <div className="text-center">
        <p className="text-3xl font-bold tracking-[-0.04em] text-ink">{Math.round(pct * 100)}%</p>
        <p className="text-[10px] text-muted">on time</p>
      </div>
    </div>
  );
}

export default function Reports() {
  usePageTitle("Dashboard · Reports");
  const club = useClub();
  const { projects } = useContent();
  const toast = useToast();
  const { persona } = club;
  const orgWide = isOrgWide(persona);
  const [department, setDepartment] = useState(orgWide ? "all" : (persona.department ?? "all"));
  const [term, setTerm] = useState("2026 / 2027");
  const scope = orgWide ? department : (persona.department ?? "");
  const tasks = club.tasks.filter((t) => (scope === "all" || t.department === scope) && t.status !== "Cancelled");
  const open = tasks.filter((t) => !terminalStatuses.includes(t.status));
  const overdue = open.filter(isOverdue);
  const members = club.members.filter((m) => m.status === "Active" && (scope === "all" || m.department === scope));
  const workload = Array.from(new Set(open.flatMap((t) => t.assignees)))
    .map((name) => ({ name, count: open.filter((t) => t.assignees.includes(name)).length }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
  const archived = term !== "2026 / 2027";

  const exportCsv = () => {
    const rows = [
      ["Task ID", "Title", "Department", "Assignees", "Priority", "Status", "Due", "Overdue"],
      ...tasks.map((t) => [t.id, t.title, departmentBySlug(t.department)?.name ?? t.department, t.assignees.join("; "), t.priority, t.status, t.due, isOverdue(t) ? "Yes" : "No"]),
    ];
    download(`mcc-nusc-tasks-report-${isoDate(0)}.csv`, toCsv(rows), "text/csv");
    club.recordAudit("Exported report", `Tasks report (CSV) · ${scope === "all" ? "all departments" : departmentBySlug(scope)?.name}`, orgWide ? "org" : scope);
    toast({ title: "Report exported", description: "The export was recorded in the audit log." });
  };

  return (
    <div>
      <DashHeader
        crumbs={["Workspace", "Reports"]}
        title="Reports & analytics"
        text={orgWide ? "Organization overview and department performance." : `${departmentBySlug(persona.department)?.name} department report.`}
        actions={
          <div className="no-print flex flex-wrap gap-2">
            <button onClick={() => window.print()} className="button-secondary">
              <Printer size={15} /> Print / PDF
            </button>
            {has(persona, "reports.export") && (
              <button onClick={exportCsv} className="button-primary">
                <Download size={15} /> Export CSV
              </button>
            )}
          </div>
        }
      />
      <div className="no-print mt-6 flex flex-wrap gap-3">
        <select value={term} onChange={(e) => setTerm(e.target.value)} className="input w-auto" aria-label="Term">
          <option>2026 / 2027</option>
          <option>2025 / 2026 (archived)</option>
        </select>
        {orgWide && (
          <select value={department} onChange={(e) => setDepartment(e.target.value)} className="input w-auto" aria-label="Department">
            <option value="all">All departments</option>
            {departments.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {archived ? (
        <p className="mt-6 rounded-2xl border border-dashed border-line-strong p-10 text-center text-sm text-muted">The 2025 / 2026 term predates the platform — no archived data is available.</p>
      ) : (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard label="Active members" value={members.length} icon={Users} />
            <StatCard label="Active projects" value={projects.length} icon={FolderKanban} index={1} />
            <StatCard label="Open tasks" value={open.length} icon={ListChecks} index={2} />
            <StatCard label="Overdue tasks" value={overdue.length} icon={TriangleAlert} alert={overdue.length > 0} hint={overdue.length ? "Needs follow-up" : "All on track"} index={3} />
            <StatCard label="Upcoming events" value={upcomingEvents(club.events).filter((e) => scope === "all" || e.department === scope).length} icon={CalendarDays} index={4} />
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <Panel title="Tasks by status">
              <div className="flex h-4 overflow-hidden rounded-full bg-surface-2">
                {statusColors.map(([status, color]) => {
                  const count = tasks.filter((t) => t.status === status).length;
                  return count ? (
                    <motion.span key={status} title={`${status}: ${count}`} initial={{ width: 0 }} animate={{ width: `${(count / tasks.length) * 100}%` }} transition={{ duration: 1, ease: EASE }} style={{ background: color }} />
                  ) : null;
                })}
              </div>
              <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {statusColors.map(([status, color]) => (
                  <li key={status} className="flex items-center gap-2 text-xs text-ink-soft">
                    <span className="size-2.5 rounded-full" style={{ background: color }} />
                    {status} <span className="ml-auto font-semibold text-ink">{tasks.filter((t) => t.status === status).length}</span>
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel title="Delivery health">
              <div className="flex items-center gap-6">
                <Donut value={tasks.length - overdue.length} total={tasks.length} />
                <div className="space-y-3 text-sm">
                  <p>
                    <span className="block text-2xl font-bold text-ink">{tasks.filter((t) => t.status === "Completed").length}</span>
                    <span className="text-xs text-muted">completed this term</span>
                  </p>
                  <p>
                    <span className="block text-2xl font-bold text-rose-600 dark:text-rose-400">{overdue.length}</span>
                    <span className="text-xs text-muted">overdue right now</span>
                  </p>
                </div>
              </div>
            </Panel>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Completion by department">
              <ul className="space-y-4">
                {departments
                  .filter((d) => scope === "all" || d.slug === scope)
                  .map((d) => {
                    const list = club.tasks.filter((t) => t.department === d.slug && t.status !== "Cancelled");
                    const done = list.filter((t) => t.status === "Completed").length;
                    return (
                      <li key={d.slug}>
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-ink-soft">{d.name}</span>
                          <span className="text-muted">
                            {done}/{list.length} · {list.filter(isOverdue).length} overdue
                          </span>
                        </div>
                        <ProgressBar value={done} max={Math.max(list.length, 1)} className="mt-2" tone="bg-emerald-500" />
                      </li>
                    );
                  })}
              </ul>
            </Panel>
            <Panel title="Workload by member" action={<span className="text-[10px] text-faint">Open tasks</span>}>
              <ul className="space-y-3">
                {workload.map((item) => (
                  <li key={item.name} className="grid grid-cols-[130px_1fr_24px] items-center gap-3 text-xs">
                    <span className="truncate text-ink-soft">{item.name}</span>
                    <ProgressBar value={item.count} max={Math.max(...workload.map((w) => w.count), 1)} />
                    <span className="text-right font-semibold text-ink">{item.count}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[11px] leading-5 text-faint">Task counts alone are not a measure of member value or performance.</p>
            </Panel>
          </div>

          <Panel title="Data definitions">
            <dl className="grid gap-4 md:grid-cols-2">
              {definitions.map(([term, text]) => (
                <div key={term} className="rounded-xl bg-page-alt p-4">
                  <dt className="text-sm font-semibold text-ink">{term}</dt>
                  <dd className="mt-1 text-xs leading-5 text-muted">{text}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        </div>
      )}
    </div>
  );
}
