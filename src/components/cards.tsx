import { Link } from "react-router";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { departmentBySlug, type ClubEvent, type Department, type NewsPost, type Project } from "@/data/site";
import { EASE, reveal, trackPointer } from "@/lib/motion";
import { asset, formatDate, formatTime } from "@/lib/utils";
import { StatusBadge } from "./ui";

export function DepartmentCard({ department, index = 0 }: { department: Department; index?: number }) {
  const Icon = department.icon;
  return (
    <motion.div {...reveal((index % 3) * 0.08)} className="h-full">
      <Link to={`/departments/${department.slug}`} onMouseMove={trackPointer} className="card spotlight group flex h-full flex-col overflow-hidden">
        <div className="relative aspect-[16/10] overflow-hidden rounded-t-2xl">
          <img src={asset(department.image)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-[1.2s] ease-out group-hover:scale-110" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#030816]/75 via-[#030816]/10 to-transparent" />
          <span className="absolute left-4 top-4 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold text-[#061b53] backdrop-blur">{department.number}</span>
          <span className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition duration-500 group-hover:rotate-45 group-hover:bg-white group-hover:text-[#061b53]">
            <ArrowUpRight size={16} />
          </span>
          <span className="absolute bottom-4 left-4 grid size-11 place-items-center rounded-xl text-white shadow-lg transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" style={{ background: department.accent }}>
            <Icon size={20} />
          </span>
        </div>
        <div className="flex flex-1 flex-col p-6">
          <h3 className="text-xl font-semibold text-ink">{department.name}</h3>
          <p className="mt-2 text-sm font-medium text-ink-soft">{department.tagline}</p>
          <p className="mt-3 text-sm leading-6 text-muted">{department.summary}</p>
          <span className="text-link mt-auto pt-6">
            Explore opportunities <ArrowUpRight size={13} />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

const day = (event: ClubEvent) => formatDate(event.date, { day: "2-digit" });
const month = (event: ClubEvent) => formatDate(event.date, { month: "short" }).toUpperCase();

/** Compact date tile card used in event lists. */
export function EventTile({ event, index = 0 }: { event: ClubEvent; index?: number }) {
  return (
    <motion.div {...reveal(index * 0.08)}>
      <Link to={`/events/${event.slug}`} onMouseMove={trackPointer} className="card spotlight group flex items-center gap-5 overflow-hidden p-5">
        <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-surface-2 text-center text-brand-text transition-colors duration-500 group-hover:bg-brand group-hover:text-white">
          <div>
            <strong className="block text-xl font-bold leading-none">{day(event)}</strong>
            <span className="mt-1 block text-[9px] font-bold">{month(event)}</span>
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold tracking-[0.1em] text-brand-text">{event.category.toUpperCase()}</p>
          <h3 className="mt-1 truncate font-semibold text-ink">{event.title}</h3>
          <p className="mt-1 text-xs text-muted">
            {event.mode} · {formatTime(event.start)}
          </p>
        </div>
        <ArrowUpRight size={18} className="shrink-0 text-faint transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-text" />
      </Link>
    </motion.div>
  );
}

/** Full-width event row (Figma "Coming up next" list). */
export function EventRow({ event, index = 0 }: { event: ClubEvent; index?: number }) {
  return (
    <motion.div layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.45, delay: index * 0.05, ease: EASE }}>
      <Link
        to={`/events/${event.slug}`}
        onMouseMove={trackPointer}
        className="card spotlight group grid items-center gap-3 overflow-hidden p-5 sm:grid-cols-[120px_1fr_auto_auto] sm:gap-6 sm:px-7"
      >
        <p className="text-xl font-bold text-brand-text">
          {day(event)} {month(event)}
        </p>
        <div>
          <h3 className="text-lg font-semibold text-ink transition-colors group-hover:text-brand-text">{event.title}</h3>
          <p className="mt-1 text-xs text-muted">
            {event.mode} · {formatTime(event.start)} · {departmentBySlug(event.department)?.name}
          </p>
        </div>
        <span className="w-fit rounded-full border border-line bg-page px-3 py-1 text-[10px] font-semibold text-ink-soft">{event.category}</span>
        <span className="text-link">
          Details <ArrowUpRight size={13} />
        </span>
      </Link>
    </motion.div>
  );
}

export function NewsCard({ post, index = 0 }: { post: NewsPost; index?: number }) {
  return (
    <motion.div {...reveal((index % 3) * 0.08)} className="h-full">
      <Link to={`/news/${post.slug}`} className="card group flex h-full flex-col overflow-hidden">
        <div className="aspect-[16/10] overflow-hidden rounded-t-2xl">
          <img src={asset(post.cover)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-[1.2s] ease-out group-hover:scale-105" />
        </div>
        <div className="flex flex-1 flex-col p-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-brand-text">{post.category}</p>
          <h3 className="mt-3 text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-brand-text">{post.title}</h3>
          <p className="mt-2 text-sm leading-6 text-muted">{post.excerpt}</p>
          <p className="mt-auto pt-6 text-xs text-faint">
            {formatDate(post.date)} · {post.readTime} min read
          </p>
        </div>
      </Link>
    </motion.div>
  );
}

const qrPattern = "1110111101011011010110111011100101100111010110110101101110111";

export function ProjectVisual({ project }: { project: Project }) {
  if (project.visual === 0) {
    return (
      <div className="mx-auto w-[74%] rounded-xl border border-line bg-surface p-4 shadow-[0_20px_40px_-28px_var(--shadow)] transition-transform duration-700 group-hover:-translate-y-1.5">
        <p className="text-sm font-semibold text-ink">Campus companion</p>
        <p className="mt-1 text-[10px] text-muted">Find your next favourite spot.</p>
        {["Study spaces", "Campus resources", "What’s happening"].map((item, i) => (
          <div key={item} className="mt-2 rounded-md bg-page-alt px-3 py-2 text-[10px] font-medium text-brand-text transition-transform duration-500 group-hover:translate-x-1" style={{ transitionDelay: `${i * 60}ms` }}>
            {item}
          </div>
        ))}
      </div>
    );
  }
  if (project.visual === 1) {
    return (
      <div className="px-8">
        <p className="text-4xl font-bold leading-[1] tracking-[-0.045em] text-ink">
          Learning,
          <br />
          shared.
        </p>
        <span className="mt-6 inline-block rounded-full bg-surface px-4 py-1.5 text-[10px] font-semibold text-brand-text shadow-sm transition-transform duration-500 group-hover:translate-x-2">
          A guide for the curious
        </span>
      </div>
    );
  }
  if (project.visual === 2) {
    return (
      <div className="px-8">
        <p className="text-[2rem] font-bold leading-[1.02] tracking-[-0.045em] text-ink">
          Good ideas
          <br />
          bring people
          <br />
          together.
        </p>
        <p className="mt-5 text-[9px] font-bold tracking-[0.1em] text-ink-soft">THE COMMUNITY TOOLKIT</p>
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center gap-6 px-8">
      <div className="grid grid-cols-8 gap-1 rounded-xl bg-surface p-3 shadow-sm transition-transform duration-700 group-hover:rotate-3">
        {qrPattern.split("").map((bit, i) => (
          <span key={i} className={bit === "1" ? "size-2.5 rounded-[2px] bg-ink" : "size-2.5"} />
        ))}
      </div>
      <div>
        <p className="text-2xl font-bold tracking-[-0.04em] text-ink">Check in.</p>
        <p className="text-2xl font-bold tracking-[-0.04em] text-brand-text">In seconds.</p>
      </div>
    </div>
  );
}

export function ProjectCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.5, ease: EASE }}
      whileHover={{ y: -6 }}
      className="card group flex flex-col p-3"
    >
      <div className={`${project.tint} flex aspect-[1.6] flex-col justify-center overflow-hidden rounded-xl`}>
        <ProjectVisual project={project} />
      </div>
      <div className="flex flex-1 flex-col px-4 pb-4 pt-6">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[9px] font-bold tracking-[0.08em] text-brand-text">{project.label}</p>
          <StatusBadge status={project.status} />
        </div>
        <h3 className="mt-4 text-xl font-semibold text-ink">{project.title}</h3>
        <p className="mt-3 text-sm leading-6 text-muted">{project.summary}</p>
        <p className="mt-5 text-[11px] text-faint">Team credits · {project.team.join(" + ")}</p>
        <button onClick={onOpen} className="text-link mt-4 w-fit">
          Explore project <ArrowUpRight size={13} />
        </button>
      </div>
    </motion.article>
  );
}
