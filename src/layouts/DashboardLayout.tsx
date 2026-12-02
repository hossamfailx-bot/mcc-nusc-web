import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, Navigate, NavLink, useLocation, useNavigate, useOutlet } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Bell,
  Building2,
  CalendarDays,
  ChevronDown,
  ExternalLink,
  FolderOpen,
  LayoutGrid,
  LifeBuoy,
  ListChecks,
  LogOut,
  Megaphone,
  Menu,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { useToast } from "@/components/toast";
import { Avatar, EmptyState } from "@/components/ui";
import { departmentBySlug } from "@/data/site";
import { roleLabels, roleOrder, personas, type Persona } from "@/data/workspace";
import { canSeeTask, has, isOrgWide } from "@/lib/access";
import { EASE } from "@/lib/motion";
import { canSeeAnnouncement, canSeeNotice, useClub } from "@/lib/store";
import { ThemeToggle } from "@/lib/theme";
import { cx, relativeTime } from "@/lib/utils";

type NavItem = { to: string; label: string; icon: LucideIcon; allow: (p: Persona) => boolean };

export const dashboardNav: NavItem[] = [
  { to: "/dashboard", label: "Overview", icon: LayoutGrid, allow: () => true },
  { to: "/dashboard/workspace", label: "Department workspace", icon: Building2, allow: (p) => p.role !== "techadmin" },
  { to: "/dashboard/tasks", label: "Tasks", icon: ListChecks, allow: (p) => p.role !== "techadmin" },
  { to: "/dashboard/events", label: "Events", icon: CalendarDays, allow: () => true },
  { to: "/dashboard/members", label: "Members", icon: Users, allow: (p) => has(p, "users.view") },
  { to: "/dashboard/recruitment", label: "Recruitment", icon: UserPlus, allow: (p) => has(p, "applications.review") },
  { to: "/dashboard/files", label: "Files & meetings", icon: FolderOpen, allow: (p) => p.role !== "techadmin" },
  { to: "/dashboard/announcements", label: "Announcements", icon: Megaphone, allow: (p) => p.role !== "techadmin" },
  { to: "/dashboard/reports", label: "Reports", icon: BarChart3, allow: (p) => has(p, "reports.view") },
  { to: "/dashboard/access", label: "Roles & access", icon: ShieldCheck, allow: (p) => has(p, "roles.view") || has(p, "audit.view") || has(p, "settings.manage") },
];

function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => !ref.current?.contains(event.target as Node) && close();
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);
  return ref;
}

function Popover({ open, children, className = "" }: { open: boolean; children: ReactNode; className?: string }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          transition={{ duration: 0.2, ease: EASE }}
          className={cx("absolute right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_30px_70px_-30px_var(--shadow)]", className)}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { persona, signOut } = useClub();
  const navigate = useNavigate();
  const items = dashboardNav.filter((item) => item.allow(persona));
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-5 pt-6">
        <Link to="/" onClick={onNavigate} className="inline-block">
          <Logo className="h-12" />
        </Link>
        <p className="mt-2 text-[9px] font-bold tracking-[0.14em] text-brand-text">MEMBER WORKSPACE</p>
      </div>
      <div className="mx-4 rounded-2xl bg-page-alt p-4">
        <p className="text-sm font-semibold text-ink">Club workspace</p>
        <p className="mt-1 text-[11px] text-muted">
          2026 / 2027 term · {persona.department ? departmentBySlug(persona.department)?.name : "All departments"}
        </p>
      </div>
      <p className="mt-6 px-6 text-[10px] font-bold uppercase tracking-[0.12em] text-faint">Workspace</p>
      <nav className="thin-scroll mt-2 flex-1 space-y-0.5 overflow-y-auto px-3" aria-label="Dashboard">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === "/dashboard"} onClick={onNavigate} className="relative isolate flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors">
            {({ isActive }) => (
              <>
                {isActive && <motion.span layoutId="dash-nav" className="absolute inset-0 -z-10 rounded-xl bg-surface-2" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                <Icon size={17} className={isActive ? "text-brand-text" : "text-faint"} />
                <span className={isActive ? "text-brand-text" : "text-ink-soft hover:text-ink"}>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="mx-4 mt-4 rounded-2xl bg-page-alt p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink">
          <LifeBuoy size={15} className="text-brand-text" /> A little help?
        </p>
        <Link to="/dashboard/files" onClick={onNavigate} className="text-link mt-2">
          Open the member guide
        </Link>
      </div>
      <div className="m-4 flex items-center gap-3 border-t border-line pt-4">
        <Avatar name={persona.name} size={38} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">{persona.name}</p>
          <p className="truncate text-[11px] text-muted">{persona.title}</p>
        </div>
        <button
          onClick={() => {
            signOut();
            navigate("/login");
          }}
          className="icon-button size-9"
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut size={15} />
        </button>
      </div>
    </div>
  );
}

function GlobalSearch() {
  const club = useClub();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const ref = useDismiss(open, () => setOpen(false));

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.key === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA")) {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Only records the current persona is authorized to see are searchable (spec §7).
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const p = club.persona;
    return [
      ...club.tasks.filter((t) => canSeeTask(p, t) && `${t.id} ${t.title}`.toLowerCase().includes(q)).map((t) => ({ type: "Task", label: `${t.id} · ${t.title}`, to: `/dashboard/tasks?task=${t.id}` })),
      ...(has(p, "users.view")
        ? club.members.filter((m) => (isOrgWide(p) || m.department === p.department) && m.name.toLowerCase().includes(q)).map((m) => ({ type: "Member", label: m.name, to: "/dashboard/members" }))
        : []),
      ...club.events.filter((e) => e.title.toLowerCase().includes(q)).map((e) => ({ type: "Event", label: e.title, to: "/dashboard/events" })),
      ...club.announcements.filter((a) => canSeeAnnouncement(p, a) && a.title.toLowerCase().includes(q)).map((a) => ({ type: "Announcement", label: a.title, to: "/dashboard/announcements" })),
    ].slice(0, 8);
  }, [query, club.persona, club.tasks, club.members, club.events, club.announcements]);

  return (
    <div ref={ref} className="relative w-full min-w-0 max-w-md">
      <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
      <input
        ref={inputRef}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder="Search within your access…"
        aria-label="Search the workspace"
        className="input rounded-xl !bg-page-alt pl-10 pr-12"
      />
      <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-line px-1.5 py-0.5 text-[10px] text-faint sm:block">/</kbd>
      <Popover open={open && query.trim().length >= 2} className="left-0 w-full">
        {results.length === 0 ? (
          <p className="p-4 text-sm text-muted">No accessible results for “{query}”.</p>
        ) : (
          <ul className="max-h-80 overflow-y-auto p-2">
            {results.map((result) => (
              <li key={result.type + result.label}>
                <button
                  onClick={() => {
                    navigate(result.to);
                    setOpen(false);
                    setQuery("");
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-page-alt"
                >
                  <span className="w-24 shrink-0 text-[10px] font-bold uppercase tracking-[0.08em] text-faint">{result.type}</span>
                  <span className="truncate text-ink">{result.label}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Popover>
    </div>
  );
}

function Notifications() {
  const club = useClub();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  const visible = club.notifications.filter((n) => canSeeNotice(club.persona, n));
  const unread = visible.filter((n) => !n.read);
  return (
    <div ref={ref} className="sm:relative">
      <button onClick={() => setOpen((value) => !value)} className="icon-button" aria-label={`Notifications (${unread.length} unread)`}>
        <Bell size={17} />
        <AnimatePresence>
          {unread.length > 0 && (
            <motion.span key={unread.length} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-brand text-[10px] font-bold text-white ring-2 ring-surface">
              {unread.length}
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      <Popover open={open} className="w-[min(92vw,360px)] max-sm:inset-x-4 max-sm:w-auto">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <p className="text-sm font-semibold text-ink">Notifications</p>
          <button onClick={() => club.markAllRead(visible.map((n) => n.id))} className="text-xs font-semibold text-brand-text disabled:text-faint" disabled={unread.length === 0}>
            Mark all as read
          </button>
        </div>
        <ul className="max-h-96 overflow-y-auto">
          {visible.length === 0 && <li className="p-4 text-sm text-muted">You’re all caught up.</li>}
          {visible.map((n) => (
            <li key={n.id}>
              <button
                onClick={() => {
                  club.markRead(n.id);
                  if (n.link) navigate(n.link);
                  setOpen(false);
                }}
                className="flex w-full gap-3 border-b border-line px-4 py-3 text-left transition last:border-0 hover:bg-page-alt"
              >
                <span className={cx("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-brand")} />
                <span>
                  <span className={cx("block text-sm", n.read ? "text-muted" : "font-medium text-ink")}>{n.text}</span>
                  <span className="mt-0.5 block text-[11px] text-faint">{relativeTime(n.at)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Popover>
    </div>
  );
}

function RoleSwitcher() {
  const club = useClub();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((value) => !value)} className="flex items-center gap-2 rounded-full border border-line bg-surface py-1.5 pl-1.5 pr-3 text-left transition hover:border-line-strong" aria-haspopup="menu" aria-expanded={open}>
        <Avatar name={club.persona.name} size={28} />
        <span className="hidden md:block">
          <span className="block text-[9px] font-bold uppercase tracking-[0.1em] text-faint">Previewing as</span>
          <span className="block text-xs font-semibold text-ink">{roleLabels[club.role]}</span>
        </span>
        <ChevronDown size={14} className="text-faint" />
      </button>
      <Popover open={open} className="w-72 p-2">
        <p className="px-3 pb-2 pt-1 text-[11px] leading-5 text-muted">Switch roles to preview role-based access. In production, roles come from your account.</p>
        {roleOrder.map((role) => (
          <button
            key={role}
            onClick={() => {
              club.setRole(role);
              setOpen(false);
              toast({ title: `Previewing as ${roleLabels[role]}`, description: `${personas[role].name} · ${personas[role].title}`, tone: "info" });
            }}
            className={cx("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition", club.role === role ? "bg-surface-2" : "hover:bg-page-alt")}
          >
            <Avatar name={personas[role].name} size={30} />
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-ink">{roleLabels[role]}</span>
              <span className="block truncate text-[11px] text-muted">{personas[role].title}</span>
            </span>
          </button>
        ))}
        <button
          onClick={() => {
            club.resetDemo();
            setOpen(false);
            toast({ title: "Preview data reset", tone: "info" });
          }}
          className="mt-1 w-full rounded-xl px-3 py-2 text-left text-[11px] font-semibold text-faint transition hover:text-ink"
        >
          Reset preview data
        </button>
      </Popover>
    </div>
  );
}

function Restricted() {
  const { persona } = useClub();
  return (
    <EmptyState
      icon={ShieldCheck}
      title="You don’t have access to this area"
      text={`${persona.title} accounts can’t open this page. Access depends on role and department scope — in production the backend enforces this on every request, not just the interface.`}
      action={
        <Link to="/dashboard" className="button-primary">
          Back to overview
        </Link>
      }
    />
  );
}

export default function DashboardLayout() {
  const { session, persona } = useClub();
  const location = useLocation();
  const outlet = useOutlet();
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    setMenu(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  if (!session) return <Navigate to="/login" replace />;
  const current = dashboardNav.find((item) => item.to === location.pathname);
  const allowed = !current || current.allow(persona);

  return (
    <div className="min-h-dvh bg-page-alt">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] border-r border-line bg-surface lg:block">
        <Sidebar />
      </aside>

      <AnimatePresence>
        {menu && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-[#030816]/50 backdrop-blur-sm lg:hidden" onPointerDown={() => setMenu(false)}>
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              onPointerDown={(event) => event.stopPropagation()}
              className="h-full w-[284px] border-r border-line bg-surface"
            >
              <button onClick={() => setMenu(false)} className="icon-button absolute right-4 top-5 size-9" aria-label="Close menu">
                <X size={16} />
              </button>
              <Sidebar onNavigate={() => setMenu(false)} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-20 border-b border-line bg-surface/85 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 md:px-8">
            <button onClick={() => setMenu(true)} className="icon-button shrink-0 lg:hidden" aria-label="Open menu">
              <Menu size={17} />
            </button>
            <GlobalSearch />
            <div className="ml-auto flex shrink-0 items-center gap-2 md:gap-3">
              <span className="hidden rounded-full bg-page-alt px-3 py-1.5 text-xs font-semibold text-ink-soft xl:inline">2026 / 2027</span>
              <Notifications />
              <ThemeToggle />
              <Link to="/" className="icon-button hidden md:grid" aria-label="View public website" title="View public website">
                <ExternalLink size={16} />
              </Link>
              <RoleSwitcher />
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1280px] px-4 py-6 md:px-8 md:py-8">
          <motion.div key={location.pathname + persona.role} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
            {allowed ? outlet : <Restricted />}
          </motion.div>
          <p className="mt-10 flex flex-wrap justify-between gap-2 border-t border-line pt-5 text-[11px] text-faint">
            <span>Preview data · private workspace</span>
            <span>Access shown here is simulated — production access is enforced by the backend.</span>
          </p>
        </main>
      </div>
    </div>
  );
}
