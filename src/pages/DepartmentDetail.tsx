import { Link, useParams } from "react-router";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, CircleCheck } from "lucide-react";
import { EventTile } from "@/components/cards";
import { Avatar, Cover, RevealTitle, SectionIntro } from "@/components/ui";
import { upcomingEvents } from "@/data/site";
import { useContent } from "@/lib/content";
import { EASE, reveal, trackPointer } from "@/lib/motion";
import { usePageTitle } from "@/lib/title";
import NotFound from "./NotFound";

export default function DepartmentDetail() {
  const { slug } = useParams();
  const { events, departments } = useContent();
  const department = departments.find((item) => item.slug === slug);
  usePageTitle(department?.name);
  if (!department) return <NotFound />;

  const Icon = department.icon;
  const next = departments[(departments.indexOf(department) + 1) % departments.length];
  const related = upcomingEvents(events).filter((event) => event.department === department.slug);

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <motion.div initial={{ scale: 1.2 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease: EASE }} className="absolute inset-0 -z-10">
          <Cover src={department.image} accent={department.accent} className="h-full w-full object-cover" />
        </motion.div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#030816] via-[#030816]/75 to-[#030816]/35" />
        <div className="page-wrap py-20 text-white md:py-32">
          <Link to="/departments" className="inline-flex items-center gap-2 text-xs font-semibold text-white/70 transition hover:gap-3 hover:text-white">
            <ArrowLeft size={14} /> All departments
          </Link>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="mt-10 flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl text-white shadow-lg" style={{ background: department.accent }}>
              <Icon size={22} />
            </span>
            <span className="text-xs font-bold tracking-[0.16em] text-white/70">DEPARTMENT {department.number}</span>
          </motion.div>
          <RevealTitle text={department.name} className="mt-6 text-[clamp(2.8rem,7vw,5.5rem)] font-bold leading-[1] tracking-[-0.055em]" />
          {department.tagline && (
            <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.35, ease: EASE }} className="mt-5 max-w-xl text-lg text-white/80">
              {department.tagline}
            </motion.p>
          )}
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5, ease: EASE }} className="mt-8 flex flex-wrap gap-3">
            <Link to={`/join?department=${department.slug}`} className="button-light">
              Apply to {department.name} <ArrowUpRight size={14} />
            </Link>
            <button onClick={() => document.getElementById("activities")?.scrollIntoView({ behavior: "smooth" })} className="button-ghost-light">
              See what we do
            </button>
          </motion.div>
        </div>
      </section>

      <section className="section-pad bg-page">
        <div className="page-wrap grid gap-12 lg:grid-cols-[1.2fr_.8fr]">
          <div>
            <SectionIntro eyebrow="ABOUT THE DEPARTMENT" title={department.summary || department.name} />
            {department.description && (
              <motion.p {...reveal(0.1)} className="mt-6 text-base leading-8 text-muted">
                {department.description}
              </motion.p>
            )}
            <motion.ul {...reveal(0.15)} className="mt-10 grid gap-3 sm:grid-cols-2">
              {department.responsibilities.map((item) => (
                <li key={item} className="flex gap-3 rounded-2xl border border-line bg-surface p-4 text-sm leading-6 text-ink-soft">
                  <CircleCheck size={18} className="mt-0.5 shrink-0" style={{ color: department.accent }} />
                  {item}
                </li>
              ))}
            </motion.ul>
          </div>
          <motion.aside {...reveal(0.1)} className="space-y-5 lg:sticky lg:top-28 lg:self-start">
            {(department.head || department.coHead) && (
            <div className="dash-card p-6">
              <p className="eyebrow">LEADS</p>
              {[
                ["Head", department.head],
                ["Co-Head", department.coHead],
              ]
                .filter(([, name]) => name)
                .map(([role, name]) => (
                <div key={role} className="mt-5 flex items-center gap-3">
                  <Avatar name={name} size={44} />
                  <div>
                    <p className="font-semibold text-ink">{name}</p>
                    <p className="text-xs text-muted">{role}</p>
                  </div>
                </div>
              ))}
            </div>
            )}
            {department.skills.length > 0 && (
              <div className="dash-card p-6">
                <p className="eyebrow">SKILLS YOU’LL BUILD</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {department.skills.map((skill) => (
                    <span key={skill} className="rounded-full bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink-soft">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      </section>

      <section id="activities" className="section-pad scroll-mt-16 bg-page-alt">
        <div className="page-wrap">
          <SectionIntro eyebrow="PUBLIC ACTIVITIES" title="What a normal month looks like." />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {department.activities.map((activity, index) => (
              <motion.div key={activity.title} {...reveal(index * 0.08)} onMouseMove={trackPointer} whileHover={{ y: -6 }} className="card spotlight overflow-hidden p-7">
                <span className="text-xs font-bold" style={{ color: department.accent }}>
                  0{index + 1}
                </span>
                <h3 className="mt-10 text-xl font-semibold text-ink">{activity.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted">{activity.text}</p>
              </motion.div>
            ))}
          </div>
          {related.length > 0 && (
            <div className="mt-14">
              <h3 className="text-xl font-semibold text-ink">Upcoming {department.name} events</h3>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {related.map((event, index) => (
                  <EventTile key={event.slug} event={event} index={index} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <Link to={`/departments/${next.slug}`} className="group relative block overflow-hidden bg-deep text-white">
        <Cover src={next.image} className="absolute inset-0 h-full w-full object-cover opacity-25 transition duration-[1.4s] group-hover:scale-105 group-hover:opacity-40" />
        <div className="page-wrap relative flex items-center justify-between gap-6 py-16 md:py-20">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-accent">NEXT DEPARTMENT</p>
            <p className="mt-3 text-4xl font-bold tracking-[-0.045em] md:text-6xl">{next.name}</p>
          </div>
          <span className="grid size-16 shrink-0 place-items-center rounded-full border border-white/25 transition duration-500 group-hover:-rotate-45 group-hover:bg-white group-hover:text-[#061b53]">
            <ArrowRight size={24} />
          </span>
        </div>
      </Link>
    </>
  );
}
