import { useMemo, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { EventRow } from "@/components/cards";
import { Chips, Countdown, Cover, EmptyState, PageHero, SectionIntro } from "@/components/ui";
import { eventStart, pastEvents, upcomingEvents, type ClubEvent } from "@/data/site";
import { reveal } from "@/lib/motion";
import { useContent } from "@/lib/content";
import { usePageTitle } from "@/lib/title";
import { cx, formatDate, formatTime } from "@/lib/utils";

const categories = ["All", "Workshop", "Community", "Tech talk"] as const;
const modes = ["Any mode", "On campus", "Online"] as const;
const views = ["List", "Calendar"] as const;

function FeaturedEvent({ event }: { event: ClubEvent }) {
  return (
    <section className="bg-page-alt py-16 md:py-20">
      <div className="page-wrap">
        <motion.div {...reveal()} className="grid overflow-hidden rounded-[28px] border border-line bg-surface lg:grid-cols-[1.1fr_.9fr]">
          <div className="group relative min-h-[320px] overflow-hidden">
            <Cover src={event.image} className="absolute inset-0 h-full w-full object-cover transition duration-[1.4s] ease-out group-hover:scale-105" />
          </div>
          <div className="flex flex-col justify-center p-8 md:p-12">
            <span className="w-fit rounded-full bg-surface-2 px-3 py-1 text-[10px] font-bold tracking-[0.1em] text-brand-text">FEATURED {event.category.toUpperCase()}</span>
            <h2 className="mt-5 text-3xl font-bold tracking-[-0.035em] text-ink md:text-4xl">{event.title}</h2>
            <p className="mt-4 leading-7 text-muted">{event.summary}</p>
            <div className="mt-6 space-y-2 text-sm">
              <p className="flex items-center gap-2 font-semibold text-ink">
                <CalendarDays size={15} className="text-brand-text" />
                {formatDate(event.date)} · {formatTime(event.start)}–{formatTime(event.end)}
              </p>
              <p className="flex items-center gap-2 text-muted">
                <MapPin size={15} className="text-brand-text" />
                {event.venue}
              </p>
            </div>
            <div className="mt-6">
              <Countdown to={eventStart(event)} />
            </div>
            <Link to={`/events/${event.slug}`} className="button-primary mt-8 w-fit">
              View event & register <ArrowUpRight size={14} />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

const dayKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

function EventCalendar({ events }: { events: ClubEvent[] }) {
  const first = events[0] ? new Date(`${events[0].date}T00:00:00`) : new Date();
  const [month, setMonth] = useState(() => new Date(first.getFullYear(), first.getMonth(), 1));
  const days = useMemo(() => {
    const offset = (month.getDay() + 6) % 7; // weeks start on Monday
    return Array.from({ length: 42 }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i - offset + 1));
  }, [month]);
  const byDay = useMemo(() => {
    const map = new Map<string, ClubEvent[]>();
    events.forEach((event) => map.set(event.date, [...(map.get(event.date) ?? []), event]));
    return map;
  }, [events]);
  const today = dayKey(new Date());
  const shift = (delta: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + delta, 1));

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="dash-card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line p-5">
        <h3 className="text-lg font-semibold text-ink">{month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</h3>
        <div className="flex gap-2">
          <button className="icon-button size-9" onClick={() => shift(-1)} aria-label="Previous month">
            <ChevronLeft size={16} />
          </button>
          <button className="icon-button size-9" onClick={() => shift(1)} aria-label="Next month">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[620px]">
          <div className="grid grid-cols-7 border-b border-line text-center text-[10px] font-bold uppercase tracking-wider text-faint">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((name) => (
              <div key={name} className="py-3">
                {name}
              </div>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={dayKey(month)} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }} className="grid grid-cols-7">
              {days.map((date) => {
                const key = dayKey(date);
                const list = byDay.get(key) ?? [];
                const inMonth = date.getMonth() === month.getMonth();
                return (
                  <div key={key} className={cx("min-h-[92px] border-b border-r border-line p-1.5 text-xs [&:nth-child(7n)]:border-r-0 sm:p-2", !inMonth && "bg-page-alt/70")}>
                    <span className={cx("inline-grid size-6 place-items-center rounded-full font-semibold", key === today ? "bg-brand text-white" : inMonth ? "text-ink" : "text-faint")}>
                      {date.getDate()}
                    </span>
                    <div className="mt-1 space-y-1">
                      {list.map((event) => (
                        <Link
                          key={event.slug}
                          to={`/events/${event.slug}`}
                          title={event.title}
                          className="block truncate rounded-md bg-brand/10 px-1.5 py-1 text-[10px] font-semibold text-brand-text transition hover:bg-brand hover:text-white"
                        >
                          <span className="hidden sm:inline">{formatTime(event.start)} · </span>
                          {event.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

export default function Events() {
  usePageTitle("Events");
  const { events } = useContent();
  const upcoming = upcomingEvents(events);
  const past = pastEvents(events);
  const featured = upcoming.find((event) => event.featured) ?? upcoming[0];
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [mode, setMode] = useState<(typeof modes)[number]>("Any mode");
  const [view, setView] = useState<(typeof views)[number]>("List");
  const filtered = upcoming.filter((event) => (category === "All" || event.category === category) && (mode === "Any mode" || event.mode === mode));

  return (
    <>
      <PageHero eyebrow="EVENTS & ACTIVITIES" title={"Your next “I learned\nthat here” moment."} body="Workshops, conversations, and experiences. Find something that sparks your curiosity." />
      {featured && <FeaturedEvent event={featured} />}

      <section className="section-pad bg-page">
        <div className="page-wrap">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionIntro eyebrow="COMING UP NEXT" title="Pick your next session." />
            <motion.div {...reveal(0.1)} className="flex flex-wrap items-center gap-3">
              <Chips options={categories} value={category} onChange={setCategory} layoutId="event-category" size="sm" />
              <select value={mode} onChange={(event) => setMode(event.target.value as (typeof modes)[number])} className="input w-auto py-2 text-xs" aria-label="Filter by mode">
                {modes.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
              <Chips options={views} value={view} onChange={setView} layoutId="event-view" size="sm" />
            </motion.div>
          </div>
          <div className="mt-10">
            {view === "List" ? (
              <div className="grid gap-3">
                <AnimatePresence initial={false}>
                  {filtered.map((event, index) => (
                    <EventRow key={event.slug} event={event} index={index} />
                  ))}
                </AnimatePresence>
                {filtered.length === 0 &&
                  (upcoming.length === 0 ? (
                    <EmptyState icon={CalendarDays} title="No upcoming events yet" text="New sessions will appear here as soon as they are announced." />
                  ) : (
                    <EmptyState icon={CalendarDays} title="No events match these filters" text="Try another category or mode." />
                  ))}
              </div>
            ) : (
              <EventCalendar events={filtered} />
            )}
          </div>
        </div>
      </section>

      {past.length > 0 && (
      <section className="section-pad bg-page-alt">
        <div className="page-wrap">
          <SectionIntro eyebrow="FROM THE ARCHIVE" title="Moments we’re proud of." body="Photos are shared only with the consent of the participants pictured." />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {past.map((event, index) => (
              <motion.div key={event.slug} {...reveal(index * 0.08)}>
                <Link to={`/events/${event.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-3xl">
                  <Cover src={event.image} className="absolute inset-0 h-full w-full object-cover transition duration-[1.4s] ease-out group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#030816]/90 via-[#030816]/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                    <p className="text-[10px] font-bold tracking-[0.14em] text-accent">{formatDate(event.date, { month: "long", year: "numeric" }).toUpperCase()}</p>
                    <h3 className="mt-2 text-xl font-semibold">{event.title}</h3>
                    <p className="mt-1 text-xs text-white/70">
                      {event.attended ? `${event.attended} attended · ` : ""}
                      {event.category}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      )}
    </>
  );
}
