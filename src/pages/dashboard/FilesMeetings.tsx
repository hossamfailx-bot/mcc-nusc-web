import { useRef, useState, type ChangeEvent } from "react";
import { motion } from "framer-motion";
import { CalendarDays, CircleCheck, Download, FileText, LoaderCircle, Upload, Users } from "lucide-react";
import { DashHeader } from "@/components/dashboard";
import { useToast } from "@/components/toast";
import { AvatarStack, Badge, Chips, EmptyState } from "@/components/ui";
import { departmentBySlug } from "@/data/site";
import { canManageTasks, canSeeFile, has, inScope, isOrgWide } from "@/lib/access";
import { EASE } from "@/lib/motion";
import { useClub } from "@/lib/store";
import { formatDate, relativeTime } from "@/lib/utils";
import { usePageTitle } from "@/lib/title";

const tabs = ["Files", "Meetings"] as const;

const scopeLabel = (scope: string) => (scope === "club" ? "Club-wide" : scope === "leadership" ? "Leadership" : (departmentBySlug(scope)?.name ?? scope));

export default function FilesMeetings() {
  usePageTitle("Dashboard · Files & meetings");
  const club = useClub();
  const toast = useToast();
  const { persona } = club;
  const [tab, setTab] = useState<(typeof tabs)[number]>("Files");
  const [folder, setFolder] = useState("All");
  const input = useRef<HTMLInputElement>(null);

  const files = club.files.filter((file) => canSeeFile(persona, file.scope));
  const folders = ["All", ...Array.from(new Set(files.map((file) => file.folder)))];
  const shown = files.filter((file) => folder === "All" || file.folder === folder);
  const meetings = club.meetings.filter((meeting) => (meeting.department ? inScope(persona, meeting.department) : isOrgWide(persona) || persona.role === "head"));

  const upload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 25 * 1_048_576) {
      toast({ title: "File too large", description: "The maximum upload size is 25 MB.", tone: "error" });
      return;
    }
    club.addFile(file.name, file.size, folder === "All" ? "Shared" : folder, persona.department ?? "club");
    toast({ title: "Uploading securely", description: "Files are scanned for malware before they become available." });
    event.target.value = "";
  };

  return (
    <div>
      <DashHeader
        crumbs={["Workspace", "Files & meetings"]}
        title="Files & meetings"
        text="Private by default. Downloads use authenticated, expiring links."
        actions={
          tab === "Files" &&
          has(persona, "files.manage") && (
            <>
              <input ref={input} type="file" className="hidden" onChange={upload} />
              <button onClick={() => input.current?.click()} className="button-primary">
                <Upload size={15} /> Upload file
              </button>
            </>
          )
        }
      />
      <div className="mt-6">
        <Chips options={tabs} value={tab} onChange={setTab} layoutId="files-tab" size="sm" />
      </div>

      {tab === "Files" ? (
        <>
          <div className="mt-5 flex flex-wrap gap-1.5">
            {folders.map((name) => (
              <button key={name} onClick={() => setFolder(name)} className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${folder === name ? "bg-ink text-page" : "text-ink-soft hover:bg-surface"}`}>
                {name}
              </button>
            ))}
          </div>
          <div className="dash-card mt-4 overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="table-head">
                <tr>
                  {["Name", "Folder", "Access", "Version", "Uploaded", ""].map((head) => (
                    <th key={head} className="px-4 py-3 font-bold">
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map((file) => (
                  <motion.tr key={file.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="transition hover:bg-page-alt">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 place-items-center rounded-lg bg-surface-2 text-brand-text">
                          <FileText size={16} />
                        </span>
                        <div>
                          <p className="font-medium text-ink">{file.name}</p>
                          <p className="text-[11px] text-faint">{file.size}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted">{file.folder}</td>
                    <td className="px-4 py-3">
                      <Badge tone={file.scope === "club" ? "blue" : file.scope === "leadership" ? "violet" : "slate"}>{scopeLabel(file.scope)}</Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">v{file.version}</td>
                    <td className="px-4 py-3 text-xs text-muted">
                      {file.uploadedBy} · {relativeTime(file.at)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {file.status === "Scanning" ? (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-600 dark:text-amber-300">
                          <LoaderCircle size={13} className="animate-spin" /> Scanning
                        </span>
                      ) : (
                        <button
                          onClick={() => toast({ title: "Secure link created", description: `${file.name} · expires in 10 minutes`, tone: "info" })}
                          className="icon-button ml-auto size-9"
                          aria-label={`Download ${file.name}`}
                        >
                          <Download size={15} />
                        </button>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          {meetings.length === 0 && <EmptyState icon={CalendarDays} title="No meetings in your scope" text="Meeting records you’re invited to will appear here." />}
          {meetings.map((meeting, index) => {
            const canConvert = meeting.department ? canManageTasks(persona, meeting.department) : isOrgWide(persona);
            return (
              <motion.article key={meeting.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06, ease: EASE }} className="dash-card p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.12em] text-faint">{meeting.department ? departmentBySlug(meeting.department)?.name.toUpperCase() : "LEADERSHIP"}</p>
                    <h2 className="mt-1 text-lg font-semibold text-ink">{meeting.title}</h2>
                    <p className="text-xs text-muted">
                      {formatDate(meeting.date)} · Organized by {meeting.organizer}
                    </p>
                  </div>
                  <span className="flex items-center gap-2 text-xs text-muted">
                    <Users size={14} /> <AvatarStack names={meeting.attendees} max={3} size={24} />
                  </span>
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-ink">Agenda</p>
                    <ul className="mt-2 space-y-1 text-xs text-muted">
                      {meeting.agenda.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-ink">Decisions</p>
                    <ul className="mt-2 space-y-1 text-xs text-muted">
                      {meeting.decisions.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <p className="mt-5 text-xs font-semibold text-ink">Action items</p>
                <ul className="mt-2 space-y-2">
                  {meeting.actions.map((action, i) => (
                    <li key={action.text} className="flex items-center gap-3 rounded-xl border border-line p-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-ink">{action.text}</p>
                        <p className="text-[11px] text-muted">
                          {action.owner} · due {formatDate(action.due, { day: "2-digit", month: "short" })}
                        </p>
                      </div>
                      {action.task ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          <CircleCheck size={13} /> {action.task}
                        </span>
                      ) : (
                        canConvert && (
                          <button
                            onClick={() => {
                              const id = club.convertActionItem(meeting.id, i);
                              if (id) toast({ title: `Task ${id} created`, description: `${action.owner} was assigned and notified.` });
                            }}
                            className="shrink-0 rounded-full bg-surface-2 px-3 py-1.5 text-[11px] font-semibold text-brand-text transition hover:bg-brand hover:text-white"
                          >
                            Convert to task
                          </button>
                        )
                      )}
                    </li>
                  ))}
                </ul>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
