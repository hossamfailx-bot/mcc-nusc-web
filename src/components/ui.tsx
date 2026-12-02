import { useEffect, useRef, useState, type ImgHTMLAttributes, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useInView } from "framer-motion";
import { Sparkles, X, type LucideIcon } from "lucide-react";
import { EASE, reveal } from "@/lib/motion";
import { asset, cx, initials } from "@/lib/utils";

/* -------------------------------- Images -------------------------------- */

/** An image that degrades to a tinted block while the backend has not supplied a picture yet. */
export function Cover({ src, accent, className, alt = "", ...rest }: { src?: string | null; accent?: string } & ImgHTMLAttributes<HTMLImageElement>) {
  const url = asset(src);
  if (!url) {
    return <div aria-hidden="true" className={cx("bg-surface-2", className)} style={accent ? { background: `linear-gradient(135deg, ${accent}55, ${accent}12)` } : undefined} />;
  }
  return <img src={url} alt={alt} loading="lazy" decoding="async" className={className} {...rest} />;
}

/* ------------------------------ Typography ----------------------------- */

export function SectionIntro({
  eyebrow,
  title,
  body,
  center = false,
  invert = false,
}: {
  eyebrow: string;
  title: string;
  body?: string;
  center?: boolean;
  invert?: boolean;
}) {
  return (
    <motion.div {...reveal()} className={center ? "mx-auto max-w-3xl text-center" : ""}>
      <p className={cx("eyebrow", invert && "!text-accent", center && "justify-center")}>{eyebrow}</p>
      <h2 className={cx("section-title", center && "mx-auto", invert && "!text-on-deep")}>{title}</h2>
      {body && (
        <p className={cx("mt-5 max-w-2xl text-base leading-7 md:text-lg", center && "mx-auto", invert ? "text-on-deep-muted" : "text-muted")}>
          {body}
        </p>
      )}
    </motion.div>
  );
}

/** Line-by-line masked reveal used by page heroes. */
export function RevealTitle({ text, className = "", delay = 0.1 }: { text: string; className?: string; delay?: number }) {
  return (
    <h1 className={className}>
      {text.split("\n").map((line, index) => (
        <span key={line} className="block overflow-hidden pb-[0.08em]">
          <motion.span
            className="block"
            initial={{ y: "108%", rotate: 2 }}
            animate={{ y: 0, rotate: 0 }}
            transition={{ duration: 0.95, delay: delay + index * 0.11, ease: EASE }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </h1>
  );
}

export function PageHero({
  eyebrow,
  title,
  body,
  children,
  aside,
}: {
  eyebrow: string;
  title: string;
  body?: string;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-hero">
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_15%,transparent_70%)]" />
      <BinaryField className="opacity-35 [mask-image:radial-gradient(ellipse_at_85%_20%,black,transparent_65%)]" />
      <div className="orb -right-40 -top-40 size-[480px]" style={{ background: "var(--glow-1)" }} />
      <div className="orb -left-48 bottom-[-220px] size-[380px] [animation-delay:-8s]" style={{ background: "var(--glow-2)" }} />
      <div className={cx("page-wrap relative grid items-center gap-12 py-16 md:py-24", !!aside && "lg:grid-cols-[1.05fr_.95fr]")}>
        <div>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="eyebrow">
            {eyebrow}
          </motion.p>
          <RevealTitle text={title} className="mt-6 max-w-4xl text-[clamp(2.5rem,6vw,4.9rem)] font-bold leading-[1.02] tracking-[-0.055em] text-ink" />
          {body && (
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.45, ease: EASE }}
              className="mt-6 max-w-2xl text-base leading-7 text-muted md:text-lg"
            >
              {body}
            </motion.p>
          )}
          {children && (
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.58, ease: EASE }} className="mt-8">
              {children}
            </motion.div>
          )}
        </div>
        {aside && (
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 1, delay: 0.2, ease: EASE }}>
            {aside}
          </motion.div>
        )}
      </div>
    </section>
  );
}

/* ------------------------------ Decorative ----------------------------- */

const binaryColumns = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i / 16) * 100 + 2}%`,
  duration: 22 + ((i * 5) % 15),
  delay: -((i * 4.3) % 22),
  text: Array.from({ length: 30 }, (_, j) => ((i * 31 + j * 17) % 4 === 0 ? "1" : "0")).join("\n"),
}));

/** Slowly falling binary digits — a nod to the MCC NUSC logo background. */
export function BinaryField({ className = "", light = false }: { className?: string; light?: boolean }) {
  return (
    <div aria-hidden="true" className={cx("pointer-events-none absolute inset-0 overflow-hidden", light ? "text-white" : "text-brand-text", className)}>
      {binaryColumns.map((column, index) => (
        <span
          key={index}
          className="binary-col"
          style={{ left: column.left, animationDuration: `${column.duration}s`, animationDelay: `${column.delay}s` }}
        >
          {column.text}
          {"\n"}
          {column.text}
        </span>
      ))}
    </div>
  );
}

export function Marquee({ items }: { items: string[] }) {
  return (
    <div className="marquee-mask overflow-hidden border-y border-line bg-page py-5" aria-hidden="true">
      <div className="marquee-track flex w-max">
        {[...items, ...items].map((item, index) => (
          <span key={index} className="flex items-center gap-10 whitespace-nowrap pr-10 text-sm font-medium text-muted">
            {item}
            <Sparkles size={13} className="text-brand-text" />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------- Numbers ------------------------------- */

export function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const from = useRef(0);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  useEffect(() => {
    if (!inView) return;
    const controls = animate(from.current, to, {
      duration: 1.8,
      ease: EASE,
      onUpdate: (value) => {
        from.current = value;
        if (ref.current) ref.current.textContent = `${Math.round(value)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [inView, to, suffix]);
  return <span ref={ref}>0{suffix}</span>;
}

export function Countdown({ to, tone = "default" }: { to: Date; tone?: "default" | "invert" }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const diff = Math.max(0, to.getTime() - now);
  if (diff === 0) return <span className="text-sm font-semibold text-brand-text">Happening now</span>;
  const parts = [
    ["Days", Math.floor(diff / 86_400_000)],
    ["Hrs", Math.floor(diff / 3_600_000) % 24],
    ["Min", Math.floor(diff / 60_000) % 60],
    ["Sec", Math.floor(diff / 1000) % 60],
  ] as const;
  return (
    <div className="flex gap-2" aria-label="Time until the event starts">
      {parts.map(([label, value]) => (
        <div
          key={label}
          className={cx(
            "min-w-[52px] rounded-xl px-2 py-2 text-center",
            tone === "invert" ? "bg-white/10 text-white ring-1 ring-white/15" : "bg-surface-2 text-ink",
          )}
        >
          <span className="block text-lg font-bold tabular-nums leading-none">{String(value).padStart(2, "0")}</span>
          <span className={cx("mt-1 block text-[9px] font-semibold uppercase tracking-wider", tone === "invert" ? "text-white/60" : "text-muted")}>
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}

export function ProgressBar({ value, max = 100, className = "", tone = "bg-brand" }: { value: number; max?: number; className?: string; tone?: string }) {
  const pct = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className={cx("h-2 overflow-hidden rounded-full bg-surface-2", className)}>
      <motion.div
        className={cx("h-full rounded-full", tone)}
        initial={{ width: 0 }}
        whileInView={{ width: `${pct}%` }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, ease: EASE }}
      />
    </div>
  );
}

/* ---------------------------- Badges & people --------------------------- */

export type Tone = "blue" | "green" | "amber" | "red" | "violet" | "cyan" | "slate";

const toneClasses: Record<Tone, string> = {
  blue: "bg-brand/10 text-brand-text ring-brand/20",
  green: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25 dark:text-emerald-300",
  amber: "bg-amber-500/10 text-amber-700 ring-amber-500/25 dark:text-amber-300",
  red: "bg-rose-500/10 text-rose-600 ring-rose-500/25 dark:text-rose-300",
  violet: "bg-violet-500/10 text-violet-700 ring-violet-500/25 dark:text-violet-300",
  cyan: "bg-cyan-500/10 text-cyan-700 ring-cyan-500/25 dark:text-cyan-300",
  slate: "bg-ink/5 text-muted ring-line-strong",
};

const statusTones: Record<string, Tone> = {
  "To Do": "slate", "In Progress": "blue", Blocked: "red", Submitted: "violet", "Under Review": "violet", "Needs Revision": "amber",
  Completed: "green", Cancelled: "slate", Active: "green", Invited: "blue", "Pending Activation": "amber", Suspended: "red",
  Inactive: "slate", Archived: "slate", Shortlisted: "cyan", "Interview Scheduled": "violet", Accepted: "green", Rejected: "red",
  Withdrawn: "slate", Draft: "slate", Scheduled: "amber", Published: "green", Expired: "slate", Low: "slate", Normal: "blue",
  High: "amber", Critical: "red", Concept: "slate", "In progress": "blue", Pilot: "green", Ready: "green", Scanning: "amber",
  Overdue: "red", Waitlisted: "amber",
};

export function Badge({ tone = "blue", children, className = "" }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset", toneClasses[tone], className)}>
      {children}
    </span>
  );
}

export const StatusBadge = ({ status, className = "" }: { status: string; className?: string }) => (
  <Badge tone={statusTones[status] ?? "slate"} className={className}>
    {status}
  </Badge>
);

const avatarTones = [
  "from-[#2f7bff] to-[#70d8ff]",
  "from-[#a855f7] to-[#ec4899]",
  "from-[#14b8a6] to-[#22c55e]",
  "from-[#f59e0b] to-[#ef4444]",
  "from-[#06b6d4] to-[#3b82f6]",
  "from-[#6366f1] to-[#a855f7]",
];

export function Avatar({ name, size = 32, ring = false }: { name: string; size?: number; ring?: boolean }) {
  const hash = [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return (
    <span
      title={name}
      style={{ width: size, height: size, fontSize: Math.max(9, size * 0.36) }}
      className={cx(
        "inline-grid shrink-0 place-items-center rounded-full bg-gradient-to-br font-bold text-white",
        avatarTones[hash % avatarTones.length],
        ring && "ring-2 ring-surface",
      )}
    >
      {initials(name)}
    </span>
  );
}

export function AvatarStack({ names, max = 4, size = 28 }: { names: string[]; max?: number; size?: number }) {
  return (
    <div className="flex -space-x-2">
      {names.slice(0, max).map((name) => (
        <Avatar key={name} name={name} size={size} ring />
      ))}
      {names.length > max && (
        <span style={{ width: size, height: size }} className="grid place-items-center rounded-full bg-surface-2 text-[10px] font-bold text-ink ring-2 ring-surface">
          +{names.length - max}
        </span>
      )}
    </div>
  );
}

/* ------------------------------ Controls ------------------------------ */

export function Chips<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  size = "md",
}: {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  size?: "sm" | "md";
}) {
  return (
    <div className="flex flex-wrap gap-1.5" role="tablist">
      {options.map((option) => (
        <button
          key={option}
          role="tab"
          aria-selected={value === option}
          onClick={() => onChange(option)}
          className={cx(
            "relative rounded-full font-semibold transition-colors",
            size === "sm" ? "px-3 py-1.5 text-[11px]" : "px-4 py-2 text-xs",
            value === option ? "text-white" : "bg-surface text-ink-soft ring-1 ring-line hover:text-ink hover:ring-line-strong",
          )}
        >
          {value === option && (
            <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full bg-brand shadow-[0_8px_20px_-10px_var(--brand)]" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
          )}
          <span className="relative">{option}</span>
        </button>
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center rounded-2xl border border-dashed border-line-strong px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-surface-2 text-brand-text">
        <Icon size={22} />
      </span>
      <p className="mt-4 font-semibold text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
}

/* ------------------------------ Overlays ------------------------------ */

function useOverlay(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  size?: "md" | "lg";
}) {
  useOverlay(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-[#030816]/60 p-4 backdrop-blur-md"
          onMouseDown={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.35, ease: EASE }}
            onMouseDown={(event) => event.stopPropagation()}
            className={cx("my-8 w-full rounded-3xl border border-line bg-surface p-6 shadow-2xl md:p-8", size === "lg" ? "max-w-2xl" : "max-w-lg")}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-[-0.03em] text-ink">{title}</h2>
                {description && <p className="mt-1.5 text-sm text-muted">{description}</p>}
              </div>
              <button onClick={onClose} aria-label="Close" className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-2 text-ink transition hover:rotate-90">
                <X size={16} />
              </button>
            </div>
            <div className="mt-6">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Drawer({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: ReactNode; label: string }) {
  useOverlay(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] bg-[#030816]/50 backdrop-blur-sm" onMouseDown={onClose}>
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={label}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            onMouseDown={(event) => event.stopPropagation()}
            className="absolute inset-y-0 right-0 flex w-full max-w-xl flex-col border-l border-line bg-surface shadow-2xl"
          >
            <button onClick={onClose} aria-label="Close" className="absolute right-5 top-5 z-10 grid size-9 place-items-center rounded-full bg-surface-2 text-ink transition hover:rotate-90">
              <X size={16} />
            </button>
            <div className="flex-1 overflow-y-auto p-6 md:p-8">{children}</div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
