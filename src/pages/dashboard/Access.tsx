import { useState } from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { DashHeader, Panel } from "@/components/dashboard";
import { useToast } from "@/components/toast";
import { Avatar, Badge, StatusBadge } from "@/components/ui";
import { departmentBySlug } from "@/data/site";
import { accessMatrix, delegations, permissionCatalogue, roleLabels, roleOrder, rolePermissions } from "@/data/workspace";
import { has } from "@/lib/access";
import { EASE } from "@/lib/motion";
import { useClub } from "@/lib/store";
import { cx, formatDate, isoDate, relativeTime } from "@/lib/utils";
import { usePageTitle } from "@/lib/title";

const valueTone = (value: string) => (value === "Yes" || value === "All" ? "green" : value.startsWith("No") ? "slate" : "amber");

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button role="switch" aria-checked={checked} aria-label={label} onClick={onChange} className={cx("relative h-6 w-11 shrink-0 rounded-full transition-colors", checked ? "bg-brand" : "bg-line-strong")}>
      <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 32 }} className={cx("absolute top-1 size-4 rounded-full bg-white shadow", checked ? "right-1" : "left-1")} />
    </button>
  );
}

export default function Access() {
  usePageTitle("Dashboard · Access");
  const club = useClub();
  const toast = useToast();
  const { persona } = club;
  const [query, setQuery] = useState("");
  const [settings, setSettings] = useState({ mfa: true, domain: true, maintenance: false, analytics: false });
  const roleColumn = roleOrder.indexOf(persona.role);
  const meaning = Object.fromEntries(permissionCatalogue.map((p) => [p.key, p.meaning]));

  const audit = club.audit.filter((entry) => {
    if (persona.role === "president") return true;
    if (persona.role === "vp") return entry.scope !== "system";
    if (persona.role === "head") return entry.scope === persona.department;
    if (persona.role === "techadmin") return entry.scope === "system";
    return false;
  });
  const shown = audit.filter((entry) => `${entry.actor} ${entry.action} ${entry.target}`.toLowerCase().includes(query.trim().toLowerCase()));

  const flip = (key: keyof typeof settings, label: string) => {
    setSettings((s) => ({ ...s, [key]: !s[key] }));
    club.recordAudit("Updated system setting", `${label} → ${settings[key] ? "off" : "on"}`, "system");
    toast({ title: "Setting updated", description: `${label} is now ${settings[key] ? "off" : "on"}. Recorded in the technical log.` });
  };

  return (
    <div className="space-y-6">
      <DashHeader crumbs={["Workspace", "Roles & access"]} title="Roles & access" text="Least privilege with clear delegation. Every permission change is logged." />

      {has(persona, "settings.manage") && (
        <Panel title="System settings">
          <ul className="divide-y divide-line">
            {(
              [
                ["mfa", "Require MFA for privileged accounts", "President, VP and administrators must verify with a second factor."],
                ["domain", "Restrict sign-in to the university email domain", "Only approved addresses can activate invitations."],
                ["analytics", "Privacy-respecting analytics", "Aggregate, cookie-free usage metrics for the public site."],
                ["maintenance", "Maintenance mode", "Temporarily show a maintenance notice on the dashboard."],
              ] as const
            ).map(([key, label, text]) => (
              <li key={key} className="flex items-center justify-between gap-6 py-4">
                <div>
                  <p className="text-sm font-semibold text-ink">{label}</p>
                  <p className="text-xs text-muted">{text}</p>
                </div>
                <Toggle checked={settings[key]} onChange={() => flip(key, label)} label={label} />
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <Panel title="Capability matrix" action={<span className="text-[11px] text-faint">Your column is highlighted</span>}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-xs">
            <thead className="table-head">
              <tr>
                <th className="py-3 pr-4 font-bold">Capability</th>
                {roleOrder.map((role, index) => (
                  <th key={role} className={cx("px-3 py-3 font-bold", index === roleColumn && "rounded-t-xl bg-brand/10 text-brand-text")}>
                    {roleLabels[role]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {accessMatrix.map((row) => (
                <tr key={row.capability}>
                  <td className="py-3 pr-4 font-medium text-ink">{row.capability}</td>
                  {row.values.map((value, index) => (
                    <td key={index} className={cx("px-3 py-3", index === roleColumn && "bg-brand/5")}>
                      <Badge tone={valueTone(value)}>{value}</Badge>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-[11px] text-faint">*Cross-department access only through an explicit permission grant, without changing the person’s primary role.</p>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Panel title="Default permission bundles">
          <div className="space-y-4">
            {roleOrder.map((role) => (
              <div key={role} className={cx("rounded-xl border p-4 transition", role === persona.role ? "border-brand bg-brand/5" : "border-line")}>
                <p className="text-sm font-semibold text-ink">
                  {roleLabels[role]} <span className="font-normal text-faint">· {rolePermissions[role].length} permissions</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {rolePermissions[role].map((permission) => (
                    <span key={permission} title={meaning[permission]} className="cursor-help rounded-md bg-page-alt px-2 py-1 font-mono text-[10px] text-ink-soft">
                      {permission}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Temporary delegations">
          <ul className="space-y-3">
            {delegations.map((delegation) => {
              const active = delegation.to >= isoDate(0);
              return (
                <li key={delegation.person + delegation.grant} className="rounded-xl border border-line p-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={delegation.person} size={32} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink">{delegation.person}</p>
                      <p className="truncate text-[11px] text-muted">
                        {delegation.grant} · {delegation.scope}
                      </p>
                    </div>
                    <StatusBadge status={active ? "Active" : "Expired"} />
                  </div>
                  <p className="mt-2 text-[11px] text-faint">
                    {formatDate(delegation.from)} → {formatDate(delegation.to)} · expires automatically
                  </p>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>

      <Panel
        title="Audit log"
        action={
          <label className="relative">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter log" aria-label="Filter audit log" className="input w-48 !py-2 pl-8 text-xs" />
          </label>
        }
      >
        {audit.length === 0 ? (
          <p className="text-sm text-muted">Your role has no audit log access.</p>
        ) : (
          <ul className="divide-y divide-line">
            {shown.map((entry, index) => (
              <motion.li key={entry.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.03, ease: EASE }} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                <Avatar name={entry.actor} size={30} />
                <p className="min-w-0 flex-1 text-ink">
                  <span className="font-semibold">{entry.actor}</span> · {entry.action} <span className="text-muted">· {entry.target}</span>
                </p>
                <Badge tone={entry.scope === "system" ? "violet" : entry.scope === "org" ? "blue" : "slate"}>
                  {entry.scope === "org" ? "Organization" : entry.scope === "system" ? "Technical" : (departmentBySlug(entry.scope)?.name ?? entry.scope)}
                </Badge>
                <span className="w-24 text-right text-[11px] text-faint">{relativeTime(entry.at)}</span>
              </motion.li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-[11px] text-faint">Audit records are append-only for ordinary users; access to the log itself is restricted by role.</p>
      </Panel>
    </div>
  );
}
