import { useRef } from "react";
import { Link } from "react-router";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, CircleCheck, Compass, HeartHandshake, Lightbulb, Target, Users } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Cover, PageHero, SectionIntro } from "@/components/ui";
import { useContent } from "@/lib/content";
import { reveal, trackPointer } from "@/lib/motion";
import { usePageTitle } from "@/lib/title";
import { asset } from "@/lib/utils";
import { JoinCta } from "./Home";

const objectives = ["Practical, hands-on skills", "Collaboration across faculties", "Leadership opportunities", "Confidence for future careers"];

function MissionVision() {
  const items = [
    {
      icon: Target,
      eyebrow: "OUR MISSION",
      title: "Make learning a shared experience.",
      text: "Create practical opportunities for students to build skills, collaborate across interests, and contribute to their campus community.",
    },
    {
      icon: Compass,
      eyebrow: "OUR VISION",
      title: "A community that grows together.",
      text: "A campus where curiosity leads to action, every contribution matters, and knowledge becomes something we share.",
    },
  ];
  return (
    <section className="section-pad bg-page-alt">
      <div className="page-wrap">
        <div className="grid gap-5 md:grid-cols-2">
          {items.map(({ icon: Icon, eyebrow, title, text }, index) => (
            <motion.div key={eyebrow} {...reveal(index * 0.1)} onMouseMove={trackPointer} className="card spotlight group overflow-hidden p-8 md:p-10">
              <span className="grid size-12 place-items-center rounded-2xl bg-surface-2 text-brand-text transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
                <Icon size={22} />
              </span>
              <p className="eyebrow mt-8">{eyebrow}</p>
              <h2 className="mt-4 text-2xl font-bold tracking-[-0.03em] text-ink md:text-3xl">{title}</h2>
              <p className="mt-4 leading-7 text-muted">{text}</p>
            </motion.div>
          ))}
        </div>
        <motion.div {...reveal(0.15)} className="mt-5 grid gap-3 rounded-2xl border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
          {objectives.map((objective) => (
            <p key={objective} className="flex items-center gap-2.5 text-sm font-medium text-ink-soft">
              <CircleCheck size={17} className="shrink-0 text-brand-text" /> {objective}
            </p>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function HowWeGrow() {
  const { values } = useContent().settings;
  const steps = [
    { icon: Lightbulb, title: "Learn by doing", text: "Workshops and peer-led sessions turn new concepts into practical skills." },
    { icon: Users, title: "Build with others", text: "Cross-team projects help students learn from different perspectives." },
    { icon: HeartHandshake, title: "Share what you know", text: "Pass knowledge forward and create a stronger community for the next generation." },
  ];
  return (
    <section className="section-pad bg-page">
      <div className="page-wrap">
        <SectionIntro eyebrow="HOW WE GROW" title="Learn. Create. Give back." body="How the club supports student learning, collaboration and practical skills — every single term." />
        <div className="mt-14 grid gap-10 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <motion.div key={title} {...reveal(index * 0.1)} className="group border-t border-line-strong pt-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-brand-text">0{index + 1}</span>
                <Icon size={20} className="text-faint transition-colors duration-500 group-hover:text-brand-text" />
              </div>
              <h3 className="mt-8 text-xl font-semibold text-ink">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted">{text}</p>
            </motion.div>
          ))}
        </div>
        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value, index) => (
            <motion.div key={value.title} {...reveal(index * 0.08)} whileHover={{ y: -6 }} className="rounded-2xl bg-page-alt p-6">
              <span className="text-5xl font-bold tracking-[-0.05em] text-brand-text/25">{value.title[0]}</span>
              <h3 className="mt-4 font-semibold text-ink">{value.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{value.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Timeline() {
  const { milestones } = useContent().settings;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 25 });
  if (!milestones.length) return null;
  return (
    <section className="section-pad bg-page-alt">
      <div className="page-wrap grid gap-14 lg:grid-cols-[.8fr_1.2fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionIntro eyebrow="OUR STORY" title="Small beginnings, shared momentum." body="The milestones that shaped the club." />
        </div>
        <div ref={ref} className="relative pl-12">
          <div className="absolute bottom-2 left-[11px] top-2 w-px bg-line-strong" />
          <motion.div style={{ scaleY }} className="absolute bottom-2 left-[11px] top-2 w-px origin-top bg-gradient-to-b from-brand to-accent" />
          {milestones.map((milestone) => (
            <motion.div key={milestone.title} {...reveal(0.05)} className="relative pb-14 last:pb-0">
              <span className="absolute -left-12 top-0.5 grid size-[23px] place-items-center rounded-full border-2 border-brand bg-page">
                <span className="size-2 rounded-full bg-brand" />
              </span>
              <p className="text-xs font-bold tracking-[0.12em] text-brand-text">{milestone.when.toUpperCase()}</p>
              <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">{milestone.title}</h3>
              <p className="mt-2 max-w-lg text-sm leading-6 text-muted">{milestone.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Leadership() {
  const { leaders } = useContent();
  if (!leaders.length) return null;
  return (
    <section className="section-pad bg-page">
      <div className="page-wrap">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionIntro eyebrow="THE PEOPLE BEHIND IT" title="Built by students, for students." />
        </div>
        <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {leaders.map((leader, index) => (
            <motion.article key={leader.name} {...reveal(index * 0.06)} className="group">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface-2">
                <Cover src={leader.image} alt={leader.name} className="h-full w-full object-cover grayscale-[40%] transition duration-700 group-hover:scale-105 group-hover:grayscale-0" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#030816]/90 via-[#030816]/10 to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
                <p className="absolute inset-x-3 bottom-3 translate-y-3 text-[11px] leading-5 text-white opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">{leader.bio}</p>
              </div>
              <h3 className="mt-4 font-semibold text-ink">{leader.name}</h3>
              <p className="mt-0.5 text-xs text-brand-text">{leader.role}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Statement() {
  return (
    <section className="section-pad bg-page-alt">
      <div className="page-wrap">
        <motion.div {...reveal()} className="grid gap-10 rounded-[28px] border border-line bg-surface p-8 md:p-12 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="eyebrow">OUR RELATIONSHIP WITH MICROSOFT</p>
            <h2 className="mt-4 text-3xl font-bold tracking-[-0.035em] text-ink md:text-4xl">Built by students. Open to possibility.</h2>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-muted">
              Microsoft Campus Club – National University of Sadat City is a student community. Community affiliation wording and any use of third-party marks require club approval. No Microsoft endorsement or partnership is represented on this website.
            </p>
            <p className="mt-6 text-xs font-semibold text-brand-text">Curiosity / Collaboration / Respect / Shared ownership</p>
            <Link to="/contact" className="text-link mt-6">
              Questions about the club? Contact us <ArrowUpRight size={13} />
            </Link>
          </div>
          <motion.div whileHover={{ rotate: -3, scale: 1.04 }} transition={{ type: "spring", stiffness: 260, damping: 16 }}>
            <Logo large className="h-36 md:h-44" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export default function About() {
  usePageTitle("About");
  const { departments } = useContent();
  return (
    <>
      <PageHero
        eyebrow="ABOUT MCC NUSC"
        title={"A place to belong.\nA space to become."}
        body="A student-led community at the National University of Sadat City, built around learning, collaboration and practical skills."
        aside={
          <div className="relative">
            <div className="absolute inset-8 rounded-[2rem] bg-brand/30 blur-3xl" />
            <div className="relative overflow-hidden rounded-[28px] border-[6px] border-surface shadow-[0_40px_100px_-45px_var(--shadow)]">
              <img src={asset("images/community.webp")} alt="MCC NUSC members working together" loading="lazy" decoding="async" className="aspect-[1.25] w-full object-cover" />
            </div>
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-6 left-6 rounded-2xl border border-line bg-surface px-5 py-4 shadow-xl"
            >
              <p className="text-sm font-semibold text-ink">{departments.length} teams · one community</p>
            </motion.div>
          </div>
        }
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/join" className="button-primary">
            Join the community <ArrowUpRight size={14} />
          </Link>
          <Link to="/departments" className="button-secondary">
            Meet the departments
          </Link>
        </div>
      </PageHero>
      <MissionVision />
      <HowWeGrow />
      <Timeline />
      <Leadership />
      <Statement />
      <JoinCta />
    </>
  );
}
