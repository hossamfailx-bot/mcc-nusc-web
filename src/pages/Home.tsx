import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, HeartHandshake, Lightbulb, Quote, Sparkles, Users } from "lucide-react";
import { DepartmentCard, EventTile, NewsCard } from "@/components/cards";
import { Logo } from "@/components/Logo";
import { Avatar, AvatarStack, BinaryField, Countdown, Counter, Marquee, SectionIntro, StatusBadge } from "@/components/ui";
import { departments, eventStart, news, pastEvents, projects, stats, testimonials, topics, upcomingEvents } from "@/data/site";
import { EASE, reveal, trackPointer } from "@/lib/motion";
import { useClub } from "@/lib/store";
import { asset, cx } from "@/lib/utils";

const headline = ["Your ideas.", "Our community.", "Real impact."];

function Hero() {
  const { events } = useClub();
  const next = upcomingEvents(events)[0];
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  // Pointer-driven 3D tilt for the hero visual.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [7, -7]), { stiffness: 140, damping: 18 });
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-9, 9]), { stiffness: 140, damping: 18 });
  const onMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width - 0.5);
    py.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  return (
    <section ref={ref} className="relative -mt-[76px] overflow-hidden bg-hero pt-[76px]">
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_70%)]" />
      <BinaryField className="[mask-image:radial-gradient(ellipse_at_75%_35%,black,transparent_65%)]" />
      <div className="orb -right-40 top-10 size-[560px]" style={{ background: "var(--glow-1)" }} />
      <div className="orb -left-48 bottom-0 size-[440px] [animation-delay:-9s]" style={{ background: "var(--glow-2)" }} />

      <div className="page-wrap relative pb-14 pt-12 md:pt-20 lg:pb-16">
        <div className="grid items-center gap-20 lg:grid-cols-[1.02fr_.98fr] lg:gap-14">
          <motion.div style={{ y: textY, opacity: fade }}>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface/80 py-1.5 pl-1.5 pr-3.5 text-[10px] font-bold tracking-[0.13em] text-brand-text shadow-sm backdrop-blur"
            >
              <span className="relative flex size-5 items-center justify-center rounded-full bg-brand text-white">
                <span className="absolute inset-0 animate-ping rounded-full bg-brand opacity-40" />
                <Sparkles size={11} className="relative" />
              </span>
              MICROSOFT CAMPUS CLUB · NUSC
            </motion.div>

            <h1 className="mt-7 max-w-3xl text-[clamp(2.4rem,11vw,3.6rem)] md:text-[clamp(3.1rem,7vw,6.4rem)] font-bold leading-[0.95] tracking-[-0.065em] text-ink">
              {headline.map((line, index) => (
                <span key={line} className="block overflow-hidden pb-[0.06em]">
                  <motion.span
                    className={cx("block", index === headline.length - 1 && "gradient-text")}
                    initial={{ y: "110%", rotate: 3 }}
                    animate={{ y: 0, rotate: 0 }}
                    transition={{ duration: 1, delay: 0.15 + index * 0.12, ease: EASE }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.55, ease: EASE }} className="mt-7 max-w-xl text-base leading-7 text-muted md:text-lg">
              A place to learn, create, and grow with students who share your curiosity. This is MCC NUSC — the student tech community of the National University of Sadat City.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.68, ease: EASE }} className="mt-9 flex flex-wrap gap-3">
              <Link to="/join" className="button-primary">
                Find your place <ArrowUpRight size={15} />
              </Link>
              <Link to="/events" className="button-secondary">
                Explore our events
              </Link>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 0.8 }} className="mt-10 flex items-center gap-4">
              <AvatarStack names={["Aya Mohamed", "Omar Hassan", "Jana Ashraf", "Youssef Adel", "Laila Samir"]} max={5} size={34} />
              <p className="text-xs leading-5 text-muted">
                <span className="font-semibold text-ink">148+ students</span> already learning
                <br />
                and building together.
              </p>
            </motion.div>
          </motion.div>

          <div
            onMouseMove={onMove}
            onMouseLeave={() => {
              px.set(0);
              py.set(0);
            }}
            style={{ perspective: 1400 }}
            className="relative mx-auto w-full max-w-[600px]"
          >
            <motion.div
              style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
              initial={{ opacity: 0, scale: 0.94, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1.1, delay: 0.2, ease: EASE }}
              className="relative"
            >
              <div className="absolute inset-10 rounded-[2rem] bg-brand/35 blur-3xl" />
              <motion.div style={{ y: imageY }} className="relative overflow-hidden rounded-[32px] border-[6px] border-surface bg-surface shadow-[0_50px_120px_-50px_var(--shadow)]">
                <motion.img
                  src={asset("images/hero-hackathon.webp")}
                  alt="MCC NUSC students collaborating at a Build Night"
                  fetchPriority="high"
                  decoding="async"
                  initial={{ scale: 1.15 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.8, ease: EASE }}
                  className="aspect-[1.08] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#030816]/60 via-transparent to-transparent" />
                <p className="absolute bottom-5 left-6 text-[10px] font-bold tracking-[0.16em] text-accent">BUILD NIGHT · NOV 2026</p>
              </motion.div>

              <div style={{ transform: "translateZ(70px)" }} className="absolute -left-8 -top-10 hidden sm:block">
                <motion.div
                  animate={{ y: [0, -10, 0], rotate: [-7, -4, -7] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                  className="rounded-3xl border border-line bg-surface/85 p-3 shadow-2xl backdrop-blur-xl"
                >
                  <Logo className="h-16" />
                </motion.div>
              </div>

              {next && (
                <div style={{ transform: "translateZ(90px)" }} className="absolute -bottom-12 left-4 right-4 sm:-right-6 sm:left-auto sm:w-[310px]">
                  <motion.div
                    animate={{ y: [0, 8, 0] }}
                    transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                    className="rounded-2xl border border-white/10 bg-[#061b53]/95 p-4 text-white shadow-2xl backdrop-blur-xl"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-accent">Next up</p>
                    <Link to={`/events/${next.slug}`} className="mt-1 block text-sm font-semibold hover:underline">
                      {next.title}
                    </Link>
                    <div className="mt-3">
                      <Countdown to={eventStart(next)} tone="invert" />
                    </div>
                  </motion.div>
                </div>
              )}
            </motion.div>
          </div>
        </div>

        <motion.div {...reveal(0.1)} className="mt-28 grid grid-cols-2 border-y border-line-strong md:grid-cols-4 md:divide-x md:divide-line-strong">
          {stats.map((stat) => (
            <div key={stat.label} className="py-6 md:px-6 md:first:pl-0">
              <p className="text-3xl font-bold tracking-[-0.04em] text-ink md:text-4xl">
                <Counter to={stat.value} suffix={stat.suffix} />
              </p>
              <p className="mt-1 text-xs font-medium text-muted">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

const pillars = [
  { icon: Lightbulb, title: "Learn by doing", text: "Workshops and peer-led sessions turn new concepts into practical skills." },
  { icon: Users, title: "Build with others", text: "Cross-team projects help students learn from different perspectives." },
  { icon: HeartHandshake, title: "Share what you know", text: "Pass knowledge forward and create a stronger community." },
];

function Intro() {
  return (
    <section className="section-pad bg-page">
      <div className="page-wrap grid gap-14 lg:grid-cols-[.95fr_1.05fr] lg:items-center">
        <div>
          <SectionIntro
            eyebrow="MORE THAN A CAMPUS CLUB"
            title="Turn curiosity into something meaningful."
            body="We bring students together through hands-on learning, collaborative projects, and experiences that make room for every kind of talent."
          />
          <div className="mt-10 space-y-2">
            {pillars.map(({ icon: Icon, title, text }, index) => (
              <motion.div key={title} {...reveal(0.08 * index)} className="group flex gap-4 rounded-2xl p-3 transition-colors hover:bg-page-alt">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-2 text-brand-text transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
                  <Icon size={20} />
                </span>
                <div>
                  <h3 className="font-semibold text-ink">{title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted">{text}</p>
                </div>
              </motion.div>
            ))}
          </div>
          <motion.div {...reveal(0.2)}>
            <Link to="/about" className="text-link mt-8">
              Discover our story <ArrowUpRight size={14} />
            </Link>
          </motion.div>
        </div>

        <div className="grid h-[540px] grid-cols-2 grid-rows-2 gap-4">
          <motion.div {...reveal()} className="group row-span-2 overflow-hidden rounded-3xl">
            <img src={asset("assets/37156.webp")} alt="Students laughing together around a table" loading="lazy" className="h-full w-full object-cover transition duration-[1.2s] group-hover:scale-105" />
          </motion.div>
          <motion.div {...reveal(0.1)} className="group overflow-hidden rounded-3xl">
            <img src={asset("images/dept-learning.webp")} alt="A student explaining a diagram to classmates" loading="lazy" className="h-full w-full object-cover transition duration-[1.2s] group-hover:scale-105" />
          </motion.div>
          <motion.div {...reveal(0.2)} className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-[#075fe4] to-[#0a3aa8] p-6 text-white">
            <BinaryField light className="opacity-70" />
            <p className="relative text-[10px] font-bold tracking-[0.16em] text-white/70">DIFFERENT SKILLS</p>
            <p className="relative text-3xl font-bold leading-[1.02] tracking-[-0.04em]">
              One
              <br />
              community.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function DepartmentsPreview() {
  return (
    <section className="section-pad bg-page-alt">
      <div className="page-wrap">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionIntro eyebrow="FIND YOUR PEOPLE" title="Different talents. Shared possibilities." />
          <motion.div {...reveal(0.1)} className="shrink-0">
            <Link to="/departments" className="button-secondary">
              Explore departments <ArrowUpRight size={14} />
            </Link>
          </motion.div>
        </div>
        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {departments.map((department, index) => (
            <DepartmentCard key={department.slug} department={department} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

function EventsPreview() {
  const { events } = useClub();
  const [featured, ...rest] = upcomingEvents(events);
  if (!featured) return null;
  return (
    <section className="section-pad bg-page">
      <div className="page-wrap">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionIntro eyebrow="LEARN SOMETHING NEW THIS WEEK" title="Good things are on the calendar." />
          <motion.div {...reveal(0.1)} className="shrink-0">
            <Link to="/events" className="button-secondary">
              All events <ArrowUpRight size={14} />
            </Link>
          </motion.div>
        </div>
        <div className="mt-14 grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
          <motion.div {...reveal()}>
            <Link to={`/events/${featured.slug}`} className="group relative block h-full min-h-[440px] overflow-hidden rounded-3xl">
              <img src={asset(featured.image)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition duration-[1.4s] ease-out group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#030816]/95 via-[#030816]/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-7 text-white md:p-9">
                <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold tracking-[0.12em] backdrop-blur">FEATURED {featured.category.toUpperCase()}</span>
                <h3 className="mt-4 text-3xl font-bold tracking-[-0.035em] md:text-4xl">{featured.title}</h3>
                <p className="mt-3 max-w-md text-sm text-white/75">{featured.summary}</p>
                <div className="mt-6 flex flex-wrap items-end justify-between gap-5">
                  <Countdown to={eventStart(featured)} tone="invert" />
                  <span className="button-light">
                    Register now <ArrowUpRight size={14} />
                  </span>
                </div>
              </div>
            </Link>
          </motion.div>
          <div className="flex flex-col gap-4">
            {rest.slice(0, 4).map((event, index) => (
              <EventTile key={event.slug} event={event} index={index} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Impact() {
  const { events } = useClub();
  const attended = pastEvents(events).reduce((sum, event) => sum + (event.attended ?? 0), 0);
  return (
    <section className="section-pad relative overflow-hidden bg-deep text-on-deep">
      <BinaryField light className="opacity-50" />
      <div className="orb -right-40 -top-40 size-[480px] bg-brand/30" />
      <div className="page-wrap relative grid gap-14 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
        <motion.div {...reveal()}>
          <p className="eyebrow !text-accent">IDEAS IN ACTION</p>
          <h2 className="mt-5 text-4xl font-bold leading-[1.02] tracking-[-0.045em] md:text-6xl">
            Don’t just learn it.
            <br />
            Build with it.
          </h2>
          <p className="mt-6 max-w-md leading-7 text-on-deep-muted">Small, mixed teams turn what they learn into projects for the campus community.</p>
          <Link to="/projects" className="button-primary mt-8">
            Explore student projects <ArrowUpRight size={14} />
          </Link>
        </motion.div>
        <div className="grid gap-4 sm:grid-cols-2">
          {projects.slice(0, 2).map((project, index) => (
            <motion.div key={project.slug} {...reveal(index * 0.1)} onMouseMove={trackPointer} className="spotlight relative rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur transition duration-500 hover:-translate-y-1 hover:bg-white/10">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[9px] font-bold tracking-[0.1em] text-accent">{project.label}</p>
                <StatusBadge status={project.status} />
              </div>
              <h3 className="mt-8 text-xl font-semibold text-on-deep">{project.title}</h3>
              <p className="mt-2 text-sm leading-6 text-on-deep-muted">{project.summary}</p>
            </motion.div>
          ))}
          <motion.div {...reveal(0.2)} className="grid grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-white/5 py-6 sm:col-span-2">
            {[
              { value: projects.length, label: "Student projects" },
              { value: pastEvents(events).length, label: "Events delivered" },
              { value: attended, label: "Seats filled" },
            ].map((item) => (
              <div key={item.label} className="px-4 text-center">
                <p className="text-3xl font-bold tracking-[-0.04em] text-on-deep md:text-4xl">
                  <Counter to={item.value} />
                </p>
                <p className="mt-1 text-[11px] text-on-deep-faint">{item.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function NewsPreview() {
  return (
    <section className="section-pad bg-page-alt">
      <div className="page-wrap">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionIntro eyebrow="FROM THE COMMUNITY" title="The latest at MCC NUSC." />
          <motion.div {...reveal(0.1)} className="shrink-0">
            <Link to="/news" className="button-secondary">
              All news <ArrowUpRight size={14} />
            </Link>
          </motion.div>
        </div>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {news.slice(0, 3).map((post, index) => (
            <NewsCard key={post.slug} post={post} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Voices() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setIndex((value) => (value + 1) % testimonials.length), 6500);
    return () => window.clearInterval(id);
  }, []);
  const item = testimonials[index];
  return (
    <section className="section-pad bg-page">
      <div className="page-wrap">
        <motion.div {...reveal()} className="relative overflow-hidden rounded-[32px] border border-line bg-surface p-8 md:p-14">
          <div className="orb -right-24 -top-24 size-72" style={{ background: "var(--glow-1)" }} />
          <p className="eyebrow relative">VOICES FROM THE COMMUNITY</p>
          <Quote size={48} className="relative mt-8 text-brand-text/25" />
          <div className="relative min-h-[260px] md:min-h-[230px]">
            <AnimatePresence mode="wait">
              <motion.figure
                key={index}
                initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -20, filter: "blur(6px)" }}
                transition={{ duration: 0.6, ease: EASE }}
              >
                <blockquote className="mt-4 max-w-4xl text-2xl font-semibold leading-snug tracking-[-0.02em] text-ink md:text-4xl">“{item.quote}”</blockquote>
                <figcaption className="mt-8 flex items-center gap-3 text-sm">
                  <Avatar name={item.name} size={42} />
                  <span>
                    <span className="block font-semibold text-ink">{item.name}</span>
                    <span className="text-muted">{item.role}</span>
                  </span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
          <div className="relative mt-8 flex gap-2">
            {testimonials.map((t, i) => (
              <button
                key={t.name}
                onClick={() => setIndex(i)}
                aria-label={`Show quote from ${t.name}`}
                className={cx("h-1.5 rounded-full transition-all duration-500", i === index ? "w-10 bg-brand" : "w-4 bg-line-strong hover:bg-muted")}
              />
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function JoinCta() {
  return (
    <section className="bg-cta py-20 md:py-24">
      <div className="page-wrap">
        <motion.div {...reveal()} className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#075fe4] to-[#0a3aa8] p-9 text-white md:p-14">
          <BinaryField light className="opacity-60 [mask-image:linear-gradient(to_left,black,transparent_75%)]" />
          <div className="orb -right-20 -top-24 size-80 bg-[#70d8ff]/40" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <h2 className="text-4xl font-bold leading-[1.05] tracking-[-0.045em] md:text-5xl">Your next chapter has a community.</h2>
              <p className="mt-4 max-w-xl leading-7 text-white/75">You don’t need to have it all figured out. Just bring your curiosity.</p>
              <p className="mt-6 text-xs text-white/55">Applications are reviewed by the club. Dashboard access is invite-only.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/join" className="button-light">
                Apply to join <ArrowUpRight size={14} />
              </Link>
              <Link to="/contact" className="button-ghost-light">
                Talk to us
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee items={topics} />
      <Intro />
      <DepartmentsPreview />
      <EventsPreview />
      <Impact />
      <NewsPreview />
      <Voices />
      <JoinCta />
    </>
  );
}
