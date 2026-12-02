import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Lock, Search, UserCheck, UserPlus } from "lucide-react";
import { DashHeader } from "@/components/dashboard";
import { useToast } from "@/components/toast";
import { Avatar, Chips, Drawer, EmptyState, ProgressBar, StatusBadge } from "@/components/ui";
import { departmentBySlug } from "@/data/site";
import { useContent } from "@/lib/content";
import type { ApplicationStatus } from "@/data/workspace";
import { useClub } from "@/lib/store";
import { formatDate, relativeTime } from "@/lib/utils";
import { usePageTitle } from "@/lib/title";

const filters = ["All", "Submitted", "Under Review", "Shortlisted", "Interview Scheduled", "Accepted", "Rejected"] as const;
const colors: Record<string, string> = {
  Submitted: "#8b5cf6",
  "Under Review": "#2f7bff",
  Shortlisted: "#06b6d4",
  "Interview Scheduled": "#a855f7",
  Accepted: "#10b981",
  Rejected: "#f43f5e",
  Withdrawn: "#94a3b8",
};

const nextSteps: Record<ApplicationStatus, ApplicationStatus[]> = {
  Submitted: ["Under Review", "Rejected"],
  "Under Review": ["Shortlisted", "Rejected"],
  Shortlisted: ["Interview Scheduled", "Rejected"],
  "Interview Scheduled": ["Accepted", "Rejected"],
  Accepted: [],
  Rejected: ["Under Review"],
  Withdrawn: [],
};

export default function Recruitment() {
  usePageTitle("Dashboard · Recruitment");
  const club = useClub();
  const { campaign } = useContent().settings;
  const toast = useToast();
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [interview, setInterview] = useState("");

  const apps = club.applications;
  const list = apps.filter((a) => (filter === "All" || a.status === filter) && `${a.ref} ${a.name}`.toLowerCase().includes(query.trim().toLowerCase()));
  const current = apps.find((a) => a.ref === selected);
  const opens = campaign ? new Date(`${campaign.opens}T00:00:00`).getTime() : 0;
  const closes = campaign ? new Date(`${campaign.closes}T23:59:59`).getTime() : 0;
  const elapsed = campaign ? Math.min(100, Math.max(0, ((Date.now() - opens) / (closes - opens)) * 100)) : 0;

  const move = (status: ApplicationStatus) => {
    if (!current) return;
    if (status === "Interview Scheduled" && !interview) {
      toast({ title: "Pick an interview time first", tone: "info" });
      return;
    }
    club.setApplicationStatus(current.ref, status, status === "Interview Scheduled" ? new Date(interview).toISOString() : undefined);
    toast({ title: `${current.ref} → ${status}`, description: "The applicant will be notified by email. Internal notes stay private." });
  };

  const addNote = (event: FormEvent) => {
    event.preventDefault();
    if (!current || !note.trim()) return;
    club.addApplicationNote(current.ref, note.trim());
    setNote("");
  };

  return (
    <div>
      <DashHeader crumbs={["Workspace", "Recruitment"]} title="Recruitment" text="Review applications, schedule interviews and onboard accepted members." />

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="dash-card mt-6 p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold tracking-[0.12em] text-faint">ACTIVE CAMPAIGN</p>
            <p className="mt-1 text-lg font-semibold text-ink">{campaign ? campaign.name : "No active campaign"}</p>
            {campaign && (
              <p className="text-xs text-muted">
                {formatDate(campaign.opens)} → {formatDate(campaign.closes)}
              </p>
            )}
          </div>
          <p className="text-3xl font-bold tracking-[-0.04em] text-ink">
            {apps.length} <span className="text-sm font-medium text-muted">applications</span>
          </p>
        </div>
        {campaign && (
          <>
            <ProgressBar value={elapsed} className="mt-5" />
            <p className="mt-1.5 text-[11px] text-faint">{Math.round(elapsed)}% of the application window has passed</p>
          </>
        )}
        <div className="mt-5 flex h-3 overflow-hidden rounded-full">
          {Object.keys(colors).map((status) => {
            const count = apps.filter((a) => a.status === status).length;
            return count ? (
              <motion.span key={status} title={`${status}: ${count}`} initial={{ width: 0 }} animate={{ width: `${(count / apps.length) * 100}%` }} transition={{ duration: 0.9 }} style={{ background: colors[status] }} />
            ) : null;
          })}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
          {Object.entries(colors).map(([status, color]) => (
            <span key={status} className="flex items-center gap-1.5 text-[11px] text-muted">
              <span className="size-2 rounded-full" style={{ background: color }} /> {status} · {apps.filter((a) => a.status === status).length}
            </span>
          ))}
        </div>
      </motion.div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Chips options={filters} value={filter} onChange={setFilter} layoutId="recruit-filter" size="sm" />
        <label className="relative ml-auto min-w-[200px]">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search reference or name" aria-label="Search applications" className="input pl-9" />
        </label>
      </div>

      <div className="mt-6 grid gap-3">
        {list.length === 0 && <EmptyState icon={UserPlus} title="No applications here" text="Applications submitted on the public Join page appear in this list instantly." />}
        {list.map((app, index) => (
          <motion.button
            key={app.ref}
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.03 }}
            onClick={() => {
              setSelected(app.ref);
              setInterview("");
            }}
            className="dash-card grid items-center gap-3 p-4 text-left transition hover:border-line-strong md:grid-cols-[1.3fr_1fr_1fr_auto]"
          >
            <div className="flex items-center gap-3">
              <Avatar name={app.name} size={36} />
              <div>
                <p className="font-semibold text-ink">{app.name}</p>
                <p className="text-[11px] text-faint">
                  {app.ref} · {relativeTime(app.submitted)}
                </p>
              </div>
            </div>
            <p className="text-xs text-muted">
              {app.faculty} · {app.year}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {app.preferences.map((slug, i) => (
                <span key={slug} className="rounded-full bg-surface-2 px-2.5 py-1 text-[10px] font-semibold text-ink-soft">
                  {i + 1}. {departmentBySlug(slug)?.name}
                </span>
              ))}
            </div>
            <StatusBadge status={app.status} />
          </motion.button>
        ))}
      </div>

      <Drawer open={!!current} onClose={() => setSelected(null)} label="Application details">
        {current && (
          <div>
            <div className="flex items-center gap-2 pr-12">
              <span className="text-xs font-bold text-faint">{current.ref}</span>
              <StatusBadge status={current.status} />
            </div>
            <div className="mt-4 flex items-center gap-4">
              <Avatar name={current.name} size={52} />
              <div>
                <h2 className="text-2xl font-bold tracking-[-0.03em] text-ink">{current.name}</h2>
                <p className="text-sm text-muted">{current.email}</p>
              </div>
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
              {[
                ["Faculty", current.faculty],
                ["Year", current.year],
                ["Student code", current.studentCode ?? "—"],
                ["Submitted", formatDate(current.submitted)],
                ["Preferences", current.preferences.map((s) => departmentBySlug(s)?.name).join(" → ")],
                ["Interview", current.interview ? `${formatDate(current.interview)} · ${new Date(current.interview).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}` : "—"],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.1em] text-faint">{label}</dt>
                  <dd className="mt-1 font-medium text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 space-y-4">
              <div>
                <p className="text-xs font-semibold text-ink">What they’d like to learn or contribute</p>
                <p className="mt-1.5 text-sm leading-6 text-muted">{current.motivation}</p>
              </div>
              {current.experience && (
                <div>
                  <p className="text-xs font-semibold text-ink">Relevant experience</p>
                  <p className="mt-1.5 text-sm leading-6 text-muted">{current.experience}</p>
                </div>
              )}
            </div>

            {nextSteps[current.status].length > 0 && (
              <div className="mt-8 rounded-2xl border border-line p-4">
                <p className="text-sm font-semibold text-ink">Move application</p>
                {nextSteps[current.status].includes("Interview Scheduled") && (
                  <label className="field mt-3">
                    Interview date & time
                    <input type="datetime-local" value={interview} onChange={(e) => setInterview(e.target.value)} />
                  </label>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  {nextSteps[current.status].map((status) => (
                    <button key={status} onClick={() => move(status)} className={status === "Rejected" ? "button-secondary !py-2.5 hover:!border-rose-500 hover:!text-rose-500" : "button-primary !py-2.5"}>
                      {status === "Rejected" ? "Reject" : status === "Under Review" && current.status === "Rejected" ? "Reopen review" : `Move to ${status}`}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {current.status === "Accepted" && (
              <div className="mt-6 rounded-2xl bg-emerald-500/10 p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                  <UserCheck size={16} /> Accepted applicant
                </p>
                <p className="mt-1 text-xs leading-5 text-emerald-800/80 dark:text-emerald-200/80">Convert to a member record and send an account invitation after leadership approval.</p>
                <button
                  disabled={current.converted}
                  onClick={() => {
                    club.convertApplicant(current.ref);
                    toast({ title: "Invitation sent", description: `${current.name} was added to Members as Invited.` });
                  }}
                  className="button-primary mt-3 !py-2.5 disabled:pointer-events-none disabled:opacity-60"
                >
                  {current.converted ? "Invitation sent" : "Convert to member & invite"}
                </button>
              </div>
            )}

            <div className="mt-8 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                <Lock size={14} className="text-amber-600" /> Internal notes
              </p>
              <p className="mt-1 text-[11px] text-muted">Never visible to applicants.</p>
              <ul className="mt-3 space-y-2">
                {current.notes.map((entry, index) => (
                  <li key={index} className="rounded-xl bg-surface p-3 text-sm text-ink-soft">
                    {entry.text}
                    <p className="mt-1 text-[10px] text-faint">
                      {entry.actor} · {relativeTime(entry.at)}
                    </p>
                  </li>
                ))}
              </ul>
              <form onSubmit={addNote} className="mt-3 flex gap-2">
                <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add an internal note" className="input" />
                <button type="submit" className="button-primary !px-4">
                  Add
                </button>
              </form>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
