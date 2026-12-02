import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { CalendarDays, ExternalLink, Plus, Users } from "lucide-react";
import { DashHeader } from "@/components/dashboard";
import { useToast } from "@/components/toast";
import { Chips, Drawer, EmptyState, Modal, ProgressBar, StatusBadge } from "@/components/ui";
import { departmentBySlug, departments, eventStart, type ClubEvent, type EventCategory } from "@/data/site";
import { has, inScope, isOrgWide } from "@/lib/access";
import { EASE } from "@/lib/motion";
import { useClub } from "@/lib/store";
import { asset, cx, formatDate, formatTime, isoDate } from "@/lib/utils";
import { usePageTitle } from "@/lib/title";

const allTabs = ["Upcoming", "Drafts", "Past"] as const;
type Tab = (typeof allTabs)[number];

function CreateEventModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const club = useClub();
  const toast = useToast();
  const scopes = isOrgWide(club.persona) ? departments : departments.filter((d) => d.slug === club.persona.department);
  const blank = () => ({ title: "", summary: "", category: "Workshop" as EventCategory, department: scopes[0]?.slug ?? "", date: isoDate(14), start: "12:00", end: "14:00", mode: "On campus" as "On campus" | "Online", venue: "", capacity: 50 });
  const [form, setForm] = useState(blank);
  const [error, setError] = useState("");
  const close = () => {
    onClose();
    setForm(blank());
    setError("");
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (form.title.trim().length < 4 || form.summary.trim().length < 10) return setError("Add a title (4+ characters) and a short summary (10+ characters).");
    if (form.end <= form.start) return setError("The end time must be after the start time.");
    club.createEvent({ ...form, title: form.title.trim(), summary: form.summary.trim(), venue: `${form.mode} · ${form.venue.trim() || "Venue to be confirmed"}` });
    toast({ title: "Event draft created", description: "Publish it when it’s ready to appear on the public website." });
    close();
  };
  return (
    <Modal open={open} onClose={close} title="Create event" description="New events start as drafts. Internal planning notes never appear publicly." size="lg">
      <form onSubmit={submit} noValidate className="grid gap-5 md:grid-cols-2">
        <label className="field md:col-span-2">
          Title *
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Intro to UI design" />
        </label>
        <label className="field md:col-span-2">
          Public summary *
          <textarea value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} placeholder="One or two sentences for the public event page" className="!min-h-20" />
        </label>
        <label className="field">
          Category
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as EventCategory })}>
            {(["Workshop", "Community", "Tech talk"] as const).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Organizing department
          <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} disabled={scopes.length < 2}>
            {scopes.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Date
          <input type="date" value={form.date} min={isoDate(0)} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="field">
            Starts
            <input type="time" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} />
          </label>
          <label className="field">
            Ends
            <input type="time" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} />
          </label>
        </div>
        <label className="field">
          Mode
          <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value as "On campus" | "Online" })}>
            <option>On campus</option>
            <option>Online</option>
          </select>
        </label>
        <label className="field">
          Capacity
          <input type="number" min={1} value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Math.max(1, Number(e.target.value)) })} />
        </label>
        <label className="field md:col-span-2">
          Venue or online link note
          <input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} placeholder="e.g. Seminar room 2" />
        </label>
        {error && <p className="field-error md:col-span-2">{error}</p>}
        <div className="flex justify-end gap-2 md:col-span-2">
          <button type="button" onClick={close} className="button-secondary">
            Cancel
          </button>
          <button type="submit" className="button-primary">
            Save draft
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function DashEvents() {
  usePageTitle("Dashboard · Events");
  const club = useClub();
  const toast = useToast();
  const { persona } = club;
  const canCreate = has(persona, "events.manage");
  const canEdit = (event: ClubEvent) => canCreate && inScope(persona, event.department);
  const tabs: Tab[] = canCreate ? [...allTabs] : ["Upcoming", "Past"];
  const [tab, setTab] = useState<Tab>("Upcoming");
  const [selected, setSelected] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const list = club.events
    .filter((e) => (tab === "Upcoming" ? e.status === "Published" : tab === "Drafts" ? e.status === "Draft" && canEdit(e) : e.status === "Completed"))
    .sort((a, b) => (tab === "Past" ? eventStart(b).getTime() - eventStart(a).getTime() : eventStart(a).getTime() - eventStart(b).getTime()));
  const current = club.events.find((e) => e.slug === selected);
  const registrations = club.registrations.filter((r) => r.event === selected);

  const setStatus = (event: ClubEvent, status: ClubEvent["status"]) => {
    club.setEventStatus(event.slug, status);
    toast({ title: status === "Published" ? "Event published" : `Event marked ${status.toLowerCase()}`, description: event.title });
  };

  return (
    <div>
      <DashHeader
        crumbs={["Workspace", "Events"]}
        title="Events & activities"
        text="Plan events, manage registrations and record attendance."
        actions={
          canCreate && (
            <button onClick={() => setCreateOpen(true)} className="button-primary">
              <Plus size={15} /> Create event
            </button>
          )
        }
      />
      <div className="mt-6">
        <Chips options={tabs} value={tab} onChange={setTab} layoutId="dash-event-tab" size="sm" />
      </div>
      <div className="mt-6 space-y-3">
        {list.length === 0 && <EmptyState icon={CalendarDays} title={`No ${tab.toLowerCase()} events`} text={tab === "Drafts" ? "Create an event to start planning." : "Nothing to show here yet."} />}
        {list.map((event, index) => (
          <motion.div
            key={event.slug}
            layout
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04, ease: EASE }}
            className="dash-card grid items-center gap-4 p-4 md:grid-cols-[72px_1.4fr_1fr_auto]"
          >
            <img src={asset(event.image)} alt="" loading="lazy" decoding="async" className="hidden size-[72px] rounded-xl object-cover md:block" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={event.status} />
                <span className="text-[11px] text-faint">{event.category}</span>
              </div>
              <p className="mt-1.5 font-semibold text-ink">{event.title}</p>
              <p className="text-xs text-muted">
                {formatDate(event.date)} · {formatTime(event.start)} · {departmentBySlug(event.department)?.name}
              </p>
            </div>
            <div>
              {event.status === "Completed" ? (
                <p className="text-sm text-ink">
                  <span className="font-semibold">{event.attended}</span> <span className="text-muted">attended of {event.registered}</span>
                </p>
              ) : (
                <>
                  <div className="flex justify-between text-[11px] text-muted">
                    <span>Registrations</span>
                    <span>
                      {event.registered}/{event.capacity}
                    </span>
                  </div>
                  <ProgressBar value={event.registered} max={event.capacity} className="mt-1.5" />
                </>
              )}
            </div>
            <div className="flex flex-wrap gap-2 md:justify-end">
              {event.status === "Draft" && canEdit(event) && (
                <button onClick={() => setStatus(event, "Published")} className="button-primary !py-2.5">
                  Publish
                </button>
              )}
              {event.status === "Published" && canEdit(event) && (
                <button onClick={() => setStatus(event, "Completed")} className="button-secondary !py-2.5">
                  Mark completed
                </button>
              )}
              {canEdit(event) && event.status !== "Draft" && (
                <button onClick={() => setSelected(event.slug)} className="icon-button" aria-label="View registrations" title="Registrations & attendance">
                  <Users size={16} />
                </button>
              )}
              {event.status !== "Draft" && (
                <Link to={`/events/${event.slug}`} className="icon-button" aria-label="Open public page" title="Open public page">
                  <ExternalLink size={15} />
                </Link>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      <Drawer open={!!current} onClose={() => setSelected(null)} label="Event registrations">
        {current && (
          <div>
            <p className="text-[10px] font-bold tracking-[0.12em] text-faint">REGISTRATIONS & ATTENDANCE</p>
            <h2 className="mt-2 pr-12 text-2xl font-bold tracking-[-0.03em] text-ink">{current.title}</h2>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                ["Registered", current.registered],
                ["Waitlist", registrations.filter((r) => r.waitlisted).length],
                ["Checked in", registrations.filter((r) => r.attended).length],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-page-alt p-3 text-center">
                  <p className="text-2xl font-bold text-ink">{value}</p>
                  <p className="text-[10px] text-muted">{label}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm font-semibold text-ink">Registrations from this preview</p>
            {registrations.length === 0 ? (
              <p className="mt-2 text-xs leading-5 text-muted">No one has registered from this browser yet. Try registering on the public event page — it will appear here instantly.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
                {registrations.map((registration) => (
                  <li key={registration.id} className="flex items-center gap-3 p-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink">{registration.name}</p>
                      <p className="truncate text-[11px] text-muted">
                        {registration.email} · {registration.code}
                      </p>
                    </div>
                    {registration.waitlisted && <StatusBadge status="Waitlisted" />}
                    <button
                      onClick={() => club.toggleAttendance(registration.id)}
                      className={cx("rounded-full px-3 py-1.5 text-[11px] font-semibold transition", registration.attended ? "bg-emerald-500 text-white" : "bg-surface-2 text-ink-soft hover:text-ink")}
                    >
                      {registration.attended ? "Checked in" : "Mark attended"}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-6 rounded-xl bg-page-alt p-3 text-[11px] leading-5 text-muted">QR check-in is planned for a later release. Attendance totals feed the event report.</p>
          </div>
        )}
      </Drawer>
      <CreateEventModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}
