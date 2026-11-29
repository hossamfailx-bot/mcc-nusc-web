import { useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, CircleCheck, Trophy } from "lucide-react";
import { ProjectCard, ProjectVisual } from "@/components/cards";
import { Chips, Counter, Modal, PageHero, SectionIntro, StatusBadge } from "@/components/ui";
import { departments, pastEvents, projects, type Project } from "@/data/site";
import { reveal } from "@/lib/motion";
import { useClub } from "@/lib/store";
import { formatDate } from "@/lib/utils";

const filters = ["All projects", "Product & technology", "Community"] as const;

function Achievements() {
  const { events } = useClub();
  const past = pastEvents(events);
  const items = [
    { value: departments.length, label: "Departments launched", text: "Six teams, one shared mission — opened in November 2026." },
    { value: past.reduce((sum, event) => sum + (event.attended ?? 0), 0), label: "Seats filled at our events", text: `Across ${past.length} events, from Welcome Day to Build Night.` },
    { value: projects.length, label: "Student-led projects", text: "From concept to pilot — always built by mixed teams." },
  ];
  return (
    <section className="section-pad bg-page">
      <div className="page-wrap">
        <SectionIntro eyebrow="ACHIEVEMENTS" title="Milestones approved for publication." />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {items.map((item, index) => (
            <motion.div key={item.label} {...reveal(index * 0.08)} className="rounded-2xl border border-line bg-surface p-7">
              <Trophy size={20} className="text-brand-text" />
              <p className="mt-6 text-5xl font-bold tracking-[-0.05em] text-ink">
                <Counter to={item.value} />
              </p>
              <p className="mt-2 font-semibold text-ink">{item.label}</p>
              <p className="mt-2 text-sm leading-6 text-muted">{item.text}</p>
            </motion.div>
          ))}
        </div>
        <motion.ul {...reveal(0.1)} className="mt-6 grid gap-3 md:grid-cols-2">
          {past.map((event) => (
            <li key={event.slug} className="flex items-center gap-3 rounded-xl bg-page-alt px-4 py-3 text-sm text-ink-soft">
              <CircleCheck size={17} className="shrink-0 text-emerald-500" />
              <span className="font-medium text-ink">{event.title}</span>
              <span className="ml-auto text-xs text-faint">{formatDate(event.date, { month: "short", year: "numeric" })}</span>
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All projects");
  const [open, setOpen] = useState<Project | null>(null);
  const list = projects.filter((project) => filter === "All projects" || project.category === filter);

  return (
    <>
      <PageHero
        eyebrow="PROJECTS & ACHIEVEMENTS"
        title={"Small teams. Ideas with\na bigger purpose."}
        body="Explore what students can create when skills, curiosity, and collaboration come together."
      >
        <Chips options={filters} value={filter} onChange={setFilter} layoutId="project-filter" />
      </PageHero>

      <section className="section-pad bg-page-alt">
        <div className="page-wrap grid gap-5 md:grid-cols-2">
          <AnimatePresence initial={false}>
            {list.map((project) => (
              <ProjectCard key={project.slug} project={project} onOpen={() => setOpen(project)} />
            ))}
          </AnimatePresence>
        </div>
      </section>

      <Achievements />

      <section className="bg-cta py-20">
        <div className="page-wrap flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <motion.div {...reveal()}>
            <h2 className="text-3xl font-bold tracking-[-0.035em] text-ink md:text-4xl">An idea worth building? Bring it with you.</h2>
            <p className="mt-3 text-muted">Find a department, meet your collaborators, and take the first step.</p>
          </motion.div>
          <motion.div {...reveal(0.1)}>
            <Link to="/join" className="button-primary">
              Join the community <ArrowUpRight size={14} />
            </Link>
          </motion.div>
        </div>
      </section>

      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.title ?? ""} description={open?.label} size="lg">
        {open && (
          <div>
            <div className={`${open.tint} group flex aspect-[2.2] flex-col justify-center overflow-hidden rounded-2xl`}>
              <ProjectVisual project={open} />
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <StatusBadge status={open.status} />
              <span className="text-xs text-muted">{open.category}</span>
            </div>
            <p className="mt-4 leading-7 text-ink-soft">{open.summary}</p>
            <h3 className="mt-6 text-sm font-semibold text-ink">Outcomes so far</h3>
            <ul className="mt-3 space-y-2">
              {open.outcomes.map((outcome) => (
                <li key={outcome} className="flex gap-2.5 text-sm text-muted">
                  <CircleCheck size={16} className="mt-0.5 shrink-0 text-brand-text" /> {outcome}
                </li>
              ))}
            </ul>
            <p className="mt-6 rounded-xl bg-page-alt px-4 py-3 text-xs text-muted">
              Team credits · {open.team.join(" + ")} · Concept project, awaiting publication approval.
            </p>
          </div>
        )}
      </Modal>
    </>
  );
}
