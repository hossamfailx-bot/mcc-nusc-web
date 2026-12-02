import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Search, ShieldAlert, UserPlus } from "lucide-react";
import { DashHeader } from "@/components/dashboard";
import { useToast } from "@/components/toast";
import { Avatar, Badge, EmptyState, Modal, StatusBadge } from "@/components/ui";
import { departmentBySlug, departments } from "@/data/site";
import { roleLabels, roleOrder, rolePermissions, type AccountStatus, type Member, type RoleKey } from "@/data/workspace";
import { has, isOrgWide } from "@/lib/access";
import { useClub } from "@/lib/store";
import { formatDate } from "@/lib/utils";
import { usePageTitle } from "@/lib/title";

const statuses: ("All statuses" | AccountStatus)[] = ["All statuses", "Active", "Invited", "Pending Activation", "Suspended", "Inactive", "Archived"];
const needsDepartment = (role: RoleKey) => role === "head" || role === "cohead" || role === "member";

function ChangeRoleModal({ member, onClose }: { member: Member | null; onClose: () => void }) {
  const club = useClub();
  const toast = useToast();
  const [role, setRole] = useState<RoleKey>(member?.role ?? "member");
  const [department, setDepartment] = useState<string>(member?.department ?? "technical");
  if (!member) return null;

  const before = new Set(rolePermissions[member.role]);
  const after = new Set(rolePermissions[role]);
  const added = [...after].filter((p) => !before.has(p));
  const removed = [...before].filter((p) => !after.has(p));
  const self = member.name === club.persona.name;
  const highImpact = role === "president" || role === "techadmin";
  const unchanged = role === member.role && (needsDepartment(role) ? department === member.department : true);

  const confirm = () => {
    club.changeMemberRole(member.id, role, needsDepartment(role) ? department : null);
    toast({ title: "Role updated", description: `${member.name} is now ${roleLabels[role]}. Obsolete access was revoked and an audit record written.` });
    onClose();
  };

  return (
    <Modal open onClose={onClose} title={`Change role · ${member.name}`} description={`Current: ${roleLabels[member.role]}${member.department ? ` · ${departmentBySlug(member.department)?.name}` : ""}`} size="lg">
      <div className="grid gap-5 md:grid-cols-2">
        <label className="field">
          New role
          <select value={role} onChange={(e) => setRole(e.target.value as RoleKey)}>
            {roleOrder.map((r) => (
              <option key={r} value={r}>
                {roleLabels[r]}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Department scope
          <select value={department} onChange={(e) => setDepartment(e.target.value)} disabled={!needsDepartment(role)}>
            {departments.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-6 rounded-2xl border border-line p-4">
        <p className="text-sm font-semibold text-ink">Permission impact</p>
        {added.length === 0 && removed.length === 0 ? (
          <p className="mt-2 text-xs text-muted">No permission changes — only the department scope will change.</p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {added.map((p) => (
              <Badge key={p} tone="green">
                + {p}
              </Badge>
            ))}
            {removed.map((p) => (
              <Badge key={p} tone="red">
                − {p}
              </Badge>
            ))}
          </div>
        )}
      </div>
      {(self || highImpact) && (
        <p className="mt-4 flex gap-2 rounded-xl bg-amber-500/10 p-3 text-xs leading-5 text-amber-800 dark:text-amber-200">
          <ShieldAlert size={16} className="shrink-0" />
          {self ? "You can’t change your own role. Ask another authorized administrator." : "High-impact change: assigning this role requires a second approver and can’t be completed here."}
        </p>
      )}
      <div className="mt-6 flex justify-end gap-2">
        <button onClick={onClose} className="button-secondary">
          Cancel
        </button>
        <button onClick={confirm} disabled={self || highImpact || unchanged} className="button-primary disabled:pointer-events-none disabled:opacity-50">
          Confirm change
        </button>
      </div>
    </Modal>
  );
}

function InviteModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const club = useClub();
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", department: "technical" });
  const [error, setError] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (form.name.trim().length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError("Enter a full name and a valid university email.");
    if (club.members.some((m) => m.email.toLowerCase() === form.email.toLowerCase())) return setError("An account with this email already exists.");
    club.inviteMember({ name: form.name.trim(), email: form.email.trim(), department: form.department, role: "member" });
    toast({ title: "Invitation sent", description: `${form.name} can activate their account from the email link.` });
    setForm({ name: "", email: "", department: "technical" });
    setError("");
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title="Invite a member" description="Invitations are for approved members only. Accounts start as Invited until activated.">
      <form onSubmit={submit} noValidate className="space-y-5">
        <label className="field">
          Full name
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <label className="field">
          University email
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@university.edu" />
        </label>
        <label className="field">
          Department
          <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
            {departments.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        {error && <p className="field-error">{error}</p>}
        <button type="submit" className="button-primary w-full">
          Send invitation
        </button>
      </form>
    </Modal>
  );
}

export default function Members() {
  usePageTitle("Dashboard · Members");
  const club = useClub();
  const toast = useToast();
  const { persona } = club;
  const orgWide = isOrgWide(persona);
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("all");
  const [status, setStatus] = useState<(typeof statuses)[number]>("All statuses");
  const [editing, setEditing] = useState<Member | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);

  const list = club.members.filter(
    (m) =>
      (orgWide || m.department === persona.department) &&
      (department === "all" || m.department === department) &&
      (status === "All statuses" || m.status === status) &&
      `${m.name} ${m.email}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const toggleSuspend = (member: Member) => {
    const next: AccountStatus = member.status === "Suspended" ? "Active" : "Suspended";
    club.setMemberStatus(member.id, next);
    toast({ title: next === "Suspended" ? "Account suspended" : "Account reactivated", description: next === "Suspended" ? `${member.name}’s sessions were invalidated.` : `${member.name} can sign in again.` });
  };

  return (
    <div>
      <DashHeader
        crumbs={["Workspace", "Members"]}
        title="Member directory"
        text={orgWide ? "All club members across departments and terms." : `Members of ${departmentBySlug(persona.department)?.name} only.`}
        actions={
          has(persona, "users.invite") && (
            <button onClick={() => setInviteOpen(true)} className="button-primary">
              <UserPlus size={15} /> Invite member
            </button>
          )
        }
      />
      <div className="mt-6 flex flex-wrap gap-3">
        <label className="relative min-w-[220px] flex-1 md:max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or email" aria-label="Search members" className="input pl-9" />
        </label>
        {orgWide && (
          <select value={department} onChange={(e) => setDepartment(e.target.value)} className="input w-auto" aria-label="Filter by department">
            <option value="all">All departments</option>
            {departments.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
        )}
        <select value={status} onChange={(e) => setStatus(e.target.value as (typeof statuses)[number])} className="input w-auto" aria-label="Filter by status">
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      {list.length === 0 ? (
        <div className="mt-6">
          <EmptyState icon={Search} title="No members found" text="Try a different search or filter." />
        </div>
      ) : (
        <div className="dash-card mt-6 overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="table-head">
              <tr>
                {["Member", "Department", "Role", "Status", "Joined", ""].map((head) => (
                  <th key={head} className="px-4 py-3 font-bold">
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((member, index) => (
                <motion.tr key={member.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.02 }} className="transition hover:bg-page-alt">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={member.name} size={34} />
                      <div>
                        <p className="font-semibold text-ink">{member.name}</p>
                        <p className="text-[11px] text-muted">{member.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted">{member.department ? departmentBySlug(member.department)?.name : "Organization"}</td>
                  <td className="px-4 py-3 text-ink-soft">{roleLabels[member.role]}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={member.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{formatDate(member.joined)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {has(persona, "roles.assign") && (
                        <button onClick={() => setEditing(member)} className="rounded-full px-3 py-1.5 text-[11px] font-semibold text-brand-text transition hover:bg-surface-2">
                          Change role
                        </button>
                      )}
                      {has(persona, "users.suspend") && member.name !== persona.name && (
                        <button onClick={() => toggleSuspend(member)} className="rounded-full px-3 py-1.5 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400">
                          {member.status === "Suspended" ? "Reactivate" : "Suspend"}
                        </button>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && <ChangeRoleModal key={editing.id} member={editing} onClose={() => setEditing(null)} />}
      <InviteModal open={inviteOpen} onClose={() => setInviteOpen(false)} />
    </div>
  );
}
