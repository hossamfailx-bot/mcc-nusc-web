import { useState } from "react";
import { Link } from "react-router";
import { Building2, FileText, Megaphone, Send } from "lucide-react";
import { DashHeader, Panel, StatCard } from "@/components/dashboard";
import { useToast } from "@/components/toast";
import { Avatar, Cover, EmptyState, ProgressBar, StatusBadge } from "@/components/ui";
import { upcomingEvents } from "@/data/site";
import { roleLabels } from "@/data/workspace";
import { canSeeFile, canSeeTask, isOrgWide, isOverdue } from "@/lib/access";
import { useContent } from "@/lib/content";
import { audienceLabel, canSeeAnnouncement, useClub } from "@/lib/store";
import { formatDate, relativeTime } from "@/lib/utils";
import { usePageTitle } from "@/lib/title";

export default function Workspace() {
  usePageTitle("Dashboard · Workspace");
  const club = useClub();
  const toast = useToast();
  const { persona } = club;
  const { departments } = useContent();
  const scopes = isOrgWide(persona) ? departments : departments.filter((d) => d.slug === persona.department);
  const [selected, setSelected] = useState(scopes[0]?.slug ?? "");
  const slug = scopes.some((d) => d.slug === selected) ? selected : (scopes[0]?.slug ?? "");
  const department = departments.find((d) => d.slug === slug);

  if (!department) return <EmptyState icon={Building2} title="No department workspace" text="Your account isn’t assigned to a department yet." />;

  const leadership = persona.role !== "member";
  const team = club.members.filter((m) => m.department === slug && m.status !== "Archived");
  const deptTasks = club.tasks.filter((t) => t.department === slug && canSeeTask(persona, t));
  const completed = deptTasks.filter((t) => t.status === "Completed").length;
  const open = deptTasks.filter((t) => !["Completed", "Cancelled"].includes(t.status));
  const overdue = open.filter(isOverdue).length;
  const events = upcomingEvents(club.events).filter((e) => e.department === slug);
  const notices = club.announcements.filter((a) => a.status === "Published" && canSeeAnnouncement(persona, a) && (a.audience.type === "all" || (a.audience.type === "department" && a.audience.value === slug)));
  const files = club.files.filter((f) => (f.scope === slug || f.scope === "club") && canSeeFile(persona, f.scope)).slice(0, 5);
  const statuses = ["To Do", "In Progress", "Blocked", "Submitted", "Under Review", "Needs Revision", "Completed"] as const;

  const submitReport = () => {
    club.recordAudit("Submitted department report", `${department.name} · ${formatDate(new Date().toISOString(), { month: "long", year: "numeric" })}`, slug);
    toast({ title: "Report submitted", description: "Sent to the Vice President and President for review." });
  };

  return (
    <div className="space-y-6">
      <DashHeader
        crumbs={["Workspace", "Departments", department.name]}
        title="Department workspace"
        text="Overview, team, work and resources — visible only within this department’s scope."
        actions={
          <>
            {scopes.length > 1 && (
              <select value={slug} onChange={(e) => setSelected(e.target.value)} className="input w-auto" aria-label="Choose department">
                {scopes.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name}
                  </option>
                ))}
              </select>
            )}
            {(persona.role === "head" || isOrgWide(persona)) && (
              <button onClick={submitReport} className="button-primary">
                <Send size={14} /> Submit department report
              </button>
            )}
          </>
        }
      />

      <section className="relative isolate overflow-hidden rounded-3xl">
        <Cover src={department.image} accent={department.accent} className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#030816]/90 via-[#030816]/70 to-[#030816]/20" />
        <div className="grid gap-6 p-7 text-white md:grid-cols-[1fr_auto] md:items-end md:p-10">
          <div>
            <p className="text-[10px] font-bold tracking-[0.16em] text-accent">DEPARTMENT {department.number}</p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.04em] md:text-4xl">{department.name}</h2>
            {department.description && <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">{department.description}</p>}
          </div>
          <div className="flex gap-4">
            {[
              ["Head", department.head],
              ["Co-Head", department.coHead],
            ]
              .filter(([, name]) => name)
              .map(([role, name]) => (
              <div key={role} className="flex items-center gap-2 rounded-2xl bg-white/10 px-3 py-2 backdrop-blur">
                <Avatar name={name} size={30} />
                <div>
                  <p className="text-xs font-semibold">{name}</p>
                  <p className="text-[10px] text-white/60">{role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Team members" value={team.filter((m) => m.status === "Active").length} hint={`${team.length} total incl. invited`} />
        <StatCard label={persona.role === "member" ? "My open tasks" : "Open tasks"} value={open.length} hint={`${overdue} overdue`} alert={overdue > 0} index={1} />
        <StatCard label="Completed this term" value={completed} hint="Accepted after review" index={2} />
        <StatCard label="On-time rate" value={deptTasks.length ? Math.round(((deptTasks.length - overdue) / deptTasks.length) * 100) : 100} suffix="%" hint="Tasks not past due" index={3} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Team" action={<span className="text-[11px] text-faint">{leadership ? "Leadership view" : "Names and roles only"}</span>}>
          <ul className="divide-y divide-line">
            {team.map((member) => (
              <li key={member.id} className="flex items-center gap-3 py-3">
                <Avatar name={member.name} size={34} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">{member.name}</p>
                  <p className="truncate text-[11px] text-muted">{leadership ? member.email : roleLabels[member.role]}</p>
                </div>
                {leadership && <span className="hidden text-xs text-muted sm:block">{roleLabels[member.role]}</span>}
                {leadership && <StatusBadge status={member.status} />}
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Work by status" action={<Link to="/dashboard/tasks" className="text-link">Open board</Link>}>
          <ul className="space-y-3">
            {statuses.map((status) => {
              const count = deptTasks.filter((t) => t.status === status).length;
              return (
                <li key={status} className="grid grid-cols-[120px_1fr_24px] items-center gap-3 text-xs">
                  <span className="text-ink-soft">{status}</span>
                  <ProgressBar value={count} max={Math.max(deptTasks.length, 1)} />
                  <span className="text-right font-semibold text-ink">{count}</span>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Upcoming events">
          {events.length === 0 && <p className="text-sm text-muted">No upcoming events for this department.</p>}
          <ul className="space-y-3">
            {events.map((event) => (
              <li key={event.slug} className="rounded-xl border border-line p-3">
                <p className="text-[10px] font-bold text-brand-text">{formatDate(event.date, { day: "2-digit", month: "short" }).toUpperCase()}</p>
                <p className="mt-1 text-sm font-semibold text-ink">{event.title}</p>
                <p className="text-[11px] text-muted">
                  {event.registered}/{event.capacity} registered
                </p>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Internal announcements">
          <ul className="space-y-3">
            {notices.slice(0, 3).map((notice) => (
              <li key={notice.id} className="flex gap-3">
                <Megaphone size={15} className="mt-0.5 shrink-0 text-brand-text" />
                <div>
                  <p className="text-sm font-semibold text-ink">{notice.title}</p>
                  <p className="text-[11px] text-muted">
                    {audienceLabel(notice.audience)} · {relativeTime(notice.at)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Files" action={<Link to="/dashboard/files" className="text-link">All files</Link>}>
          <ul className="space-y-3">
            {files.map((file) => (
              <li key={file.id} className="flex items-center gap-3">
                <FileText size={16} className="shrink-0 text-faint" />
                <span className="min-w-0 flex-1 truncate text-sm text-ink">{file.name}</span>
                <span className="text-[10px] text-faint">v{file.version}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
