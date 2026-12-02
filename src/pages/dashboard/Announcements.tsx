import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Globe2, Megaphone, Plus } from "lucide-react";
import { DashHeader } from "@/components/dashboard";
import { useToast } from "@/components/toast";
import { Avatar, Badge, Chips, EmptyState, Modal, StatusBadge } from "@/components/ui";
import { departments } from "@/data/site";
import { roleLabels, roleOrder, type Announcement, type AnnouncementStatus, type Audience, type RoleKey } from "@/data/workspace";
import { has, isOrgWide } from "@/lib/access";
import { EASE } from "@/lib/motion";
import { audienceLabel, canSeeAnnouncement, useClub } from "@/lib/store";
import { relativeTime } from "@/lib/utils";
import { usePageTitle } from "@/lib/title";

const tabs = ["All", "Published", "Scheduled", "Draft", "Archived"] as const;

function ComposeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const club = useClub();
  const toast = useToast();
  const { persona } = club;
  const orgWide = isOrgWide(persona);
  const blank = () => ({ title: "", body: "", audienceType: orgWide ? "all" : "department", department: persona.department ?? "technical", role: "member" as RoleKey, publishAt: "", public: false });
  const [form, setForm] = useState(blank);
  const [error, setError] = useState("");

  const save = (draft: boolean) => (event?: FormEvent) => {
    event?.preventDefault();
    if (form.title.trim().length < 4 || form.body.trim().length < 10) return setError("Add a title (4+ characters) and a message (10+ characters).");
    const audience: Audience =
      form.audienceType === "all" ? { type: "all" } : form.audienceType === "department" ? { type: "department", value: form.department } : { type: "role", value: form.role };
    club.createAnnouncement({ title: form.title.trim(), body: form.body.trim(), audience, public: form.public, publishAt: form.publishAt || null, draft });
    toast({ title: draft ? "Draft saved" : form.publishAt ? "Announcement scheduled" : "Announcement published", description: `Audience: ${audienceLabel(audience)}` });
    setForm(blank());
    setError("");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="New announcement" description="Target everyone, a department or a role. Public posts also appear on the website’s News page." size="lg">
      <form onSubmit={save(false)} noValidate className="space-y-5">
        <label className="field">
          Title
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </label>
        <label className="field">
          Message
          <textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
        </label>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="field">
            Audience
            <select value={form.audienceType} onChange={(e) => setForm({ ...form, audienceType: e.target.value })}>
              {orgWide && <option value="all">All members</option>}
              <option value="department">A department</option>
              {orgWide && <option value="role">A role</option>}
            </select>
          </label>
          {form.audienceType === "department" && (
            <label className="field">
              Department
              <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} disabled={!orgWide}>
                {departments.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {form.audienceType === "role" && (
            <label className="field">
              Role
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as RoleKey })}>
                {roleOrder.map((r) => (
                  <option key={r} value={r}>
                    {roleLabels[r]}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="field">
            Schedule (optional)
            <input type="datetime-local" value={form.publishAt} onChange={(e) => setForm({ ...form, publishAt: e.target.value })} />
          </label>
        </div>
        <label className="flex items-start gap-3 text-sm text-ink-soft">
          <input
            type="checkbox"
            checked={form.public}
            disabled={!has(persona, "content.publish")}
            onChange={(e) => setForm({ ...form, public: e.target.checked })}
            className="mt-0.5 size-4 accent-[var(--brand)] disabled:opacity-40"
          />
          <span>
            Also publish on the public website
            {!has(persona, "content.publish") && <span className="block text-[11px] text-faint">Requires the content.publish permission.</span>}
          </span>
        </label>
        {error && <p className="field-error">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => save(true)()} className="button-secondary">
            Save draft
          </button>
          <button type="submit" className="button-primary">
            {form.publishAt ? "Schedule" : "Publish now"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function Announcements() {
  usePageTitle("Dashboard · Announcements");
  const club = useClub();
  const toast = useToast();
  const { persona } = club;
  const [tab, setTab] = useState<(typeof tabs)[number]>("All");
  const [composeOpen, setComposeOpen] = useState(false);
  const visible = club.announcements.filter((item) => canSeeAnnouncement(persona, item));
  const list = visible.filter((item) => tab === "All" || item.status === tab || (tab === "Archived" && item.status === "Expired"));
  const canManage = (item: Announcement) => isOrgWide(persona) || item.author === persona.name;

  const setStatus = (item: Announcement, status: AnnouncementStatus) => {
    club.setAnnouncementStatus(item.id, status);
    toast({ title: `Announcement ${status.toLowerCase()}`, description: item.title });
  };

  return (
    <div>
      <DashHeader
        crumbs={["Workspace", "Announcements"]}
        title="Announcements"
        text="Draft, schedule, publish and archive updates for the right audience."
        actions={
          has(persona, "announcements.create") && (
            <button onClick={() => setComposeOpen(true)} className="button-primary">
              <Plus size={15} /> New announcement
            </button>
          )
        }
      />
      <div className="mt-6">
        <Chips options={tabs} value={tab} onChange={setTab} layoutId="announce-tab" size="sm" />
      </div>
      <div className="mt-6 grid gap-4">
        {list.length === 0 && <EmptyState icon={Megaphone} title="Nothing here yet" text="Announcements for your audience will appear here." />}
        <AnimatePresence initial={false}>
          {list.map((item) => (
            <motion.article key={item.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.35, ease: EASE }} className="dash-card p-5 md:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={item.status} />
                <Badge tone="slate">{audienceLabel(item.audience)}</Badge>
                {item.public && (
                  <Badge tone="cyan">
                    <Globe2 size={11} /> Public website
                  </Badge>
                )}
                <span className="ml-auto text-[11px] text-faint">
                  {item.status === "Scheduled" ? "Publishes " : ""}
                  {relativeTime(item.at)}
                </span>
              </div>
              <h2 className="mt-3 text-lg font-semibold text-ink">{item.title}</h2>
              <p className="mt-1.5 text-sm leading-6 text-muted">{item.body}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-xs text-muted">
                  <Avatar name={item.author} size={24} /> {item.author}
                </span>
                {canManage(item) && (
                  <div className="flex gap-2">
                    {(item.status === "Draft" || item.status === "Scheduled") && (
                      <button onClick={() => setStatus(item, "Published")} className="button-primary !py-2">
                        Publish now
                      </button>
                    )}
                    {item.status === "Published" && (
                      <button onClick={() => setStatus(item, "Archived")} className="button-secondary !py-2">
                        Archive
                      </button>
                    )}
                    {(item.status === "Archived" || item.status === "Expired") && (
                      <button onClick={() => setStatus(item, "Draft")} className="button-secondary !py-2">
                        Restore as draft
                      </button>
                    )}
                  </div>
                )}
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
      <ComposeModal open={composeOpen} onClose={() => setComposeOpen(false)} />
    </div>
  );
}
