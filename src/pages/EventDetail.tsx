import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, CalendarDays, CalendarPlus, Check, Clock, MapPin, Share2 } from "lucide-react";
import { useToast } from "@/components/toast";
import { Countdown, Cover, Modal, ProgressBar, RevealTitle, SectionIntro } from "@/components/ui";
import { eventStart, type ClubEvent } from "@/data/site";
import { EASE, reveal } from "@/lib/motion";
import { useContent } from "@/lib/content";
import { registerForEvent } from "@/lib/submissions";
import { usePageTitle } from "@/lib/title";
import { download, eventIcs, formatDate, formatTime } from "@/lib/utils";
import NotFound from "./NotFound";

function RegisterModal({ open, onClose, event }: { open: boolean; onClose: () => void; event: ClubEvent }) {
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", consent: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ code: string; waitlisted: boolean } | null>(null);

  const close = () => {
    onClose();
    window.setTimeout(() => {
      setResult(null);
      setForm({ name: "", email: "", consent: false });
      setErrors({});
    }, 300);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (form.name.trim().length < 3) next.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (!form.consent) next.consent = "Please accept the privacy notice to register.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSending(true);
    try {
      const response = await registerForEvent(event.slug, { name: form.name.trim(), email: form.email.trim() });
      setResult({ code: response.code, waitlisted: Boolean(response.waitlisted) });
    } catch (error) {
      setErrors({ email: error instanceof Error ? error.message : "Something went wrong. Please try again." });
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={result ? (result.waitlisted ? "You’re on the waitlist" : "You’re registered!") : "Register for this event"}
      description={result ? undefined : `${event.title} · ${formatDate(event.date)} · ${formatTime(event.start)}`}
    >
      {result ? (
        <div className="text-center">
          <motion.span
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 16 }}
            className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
          >
            <Check size={28} />
          </motion.span>
          <p className="mt-5 text-sm text-muted">Your confirmation code</p>
          <p className="mt-1 font-mono text-2xl font-bold tracking-[0.1em] text-ink">{result.code}</p>
          <p className="mx-auto mt-3 max-w-sm text-xs leading-5 text-muted">
            {result.waitlisted ? "We’ll let you know as soon as a seat opens up." : "A confirmation and a reminder will be sent before the event."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button onClick={() => download(`${event.slug}.ics`, eventIcs(event), "text/calendar")} className="button-primary">
              <CalendarPlus size={15} /> Add to calendar
            </button>
            <button onClick={close} className="button-secondary">
              Done
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5">
          <label className="field" data-invalid={!!errors.name}>
            Full name *
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" autoComplete="name" />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </label>
          <label className="field" data-invalid={!!errors.email}>
            Email *
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@university.edu" autoComplete="email" />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </label>
          <label className="flex items-start gap-3 text-xs leading-5 text-muted">
            <input type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} className="mt-0.5 size-4 accent-[var(--brand)]" />
            <span>I agree to the privacy notice. My details are used only to manage this registration and are never published. *</span>
          </label>
          {errors.consent && <span className="field-error -mt-3">{errors.consent}</span>}
          <button type="submit" className="button-primary w-full" disabled={sending}>
            Confirm registration <ArrowUpRight size={14} />
          </button>
        </form>
      )}
    </Modal>
  );
}

export default function EventDetail() {
  const { slug } = useParams();
  const { events, departments } = useContent();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const event = events.find((item) => item.slug === slug && item.status !== "Draft");
  usePageTitle(event?.title);
  if (!event) return <NotFound />;

  const department = departments.find((item) => item.slug === event.department);
  const ended = event.status === "Completed";
  const limited = event.capacity > 0;
  const seatsLeft = Math.max(0, event.capacity - event.registered);
  const full = limited && seatsLeft === 0;

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast({ title: "Link copied", description: "Share it with a friend who’d enjoy this event." });
    } catch {
      toast({ title: "Couldn’t copy the link", description: "Copy it from your browser’s address bar instead.", tone: "error" });
    }
  };

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <motion.div initial={{ scale: 1.2 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease: EASE }} className="absolute inset-0 -z-10">
          <Cover src={event.image} className="h-full w-full object-cover" />
        </motion.div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#030816] via-[#030816]/80 to-[#030816]/40" />
        <div className="page-wrap py-16 text-white md:py-28">
          <Link to="/events" className="inline-flex items-center gap-2 text-xs font-semibold text-white/70 transition hover:gap-3 hover:text-white">
            <ArrowLeft size={14} /> All events
          </Link>
          <div className="mt-10 flex flex-wrap gap-2">
            <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold tracking-[0.12em] backdrop-blur">{event.category.toUpperCase()}</span>
            {ended && <span className="rounded-full bg-white px-3 py-1 text-[10px] font-bold tracking-[0.12em] text-[#061b53]">PAST EVENT</span>}
          </div>
          <RevealTitle text={event.title} className="mt-5 max-w-4xl text-[clamp(2.5rem,6vw,4.8rem)] font-bold leading-[1.02] tracking-[-0.055em]" />
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.35, ease: EASE }} className="mt-5 max-w-xl text-lg text-white/80">
            {event.summary}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5, ease: EASE }} className="mt-8 grid max-w-3xl gap-3 sm:grid-cols-3">
            {[
              { icon: CalendarDays, label: "Date", value: formatDate(event.date, { weekday: "short", day: "2-digit", month: "short", year: "numeric" }) },
              { icon: Clock, label: "Time", value: `${formatTime(event.start)} – ${formatTime(event.end)}` },
              { icon: MapPin, label: event.mode, value: event.venue.replace(`${event.mode} · `, "") },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-accent">
                  <Icon size={13} /> {label}
                </p>
                <p className="mt-1.5 text-sm font-semibold">{value}</p>
              </div>
            ))}
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="mt-8 flex flex-wrap gap-3">
            {!ended && (
              <button onClick={() => setOpen(true)} className="button-light">
                {full ? "Join the waitlist" : "Register now"} <ArrowUpRight size={14} />
              </button>
            )}
            {!ended && (
              <button onClick={() => download(`${event.slug}.ics`, eventIcs(event), "text/calendar")} className="button-ghost-light">
                <CalendarPlus size={15} /> Add to calendar
              </button>
            )}
            <button onClick={share} className="button-ghost-light">
              <Share2 size={15} /> Share
            </button>
          </motion.div>
        </div>
      </section>

      <section className="section-pad bg-page">
        <div className="page-wrap grid gap-12 lg:grid-cols-[1.25fr_.75fr]">
          <div>
            <SectionIntro eyebrow="ABOUT THIS EVENT" title={event.summary} />
            {event.description && (
              <motion.p {...reveal(0.1)} className="mt-6 text-base leading-8 text-muted">
                {event.description}
              </motion.p>
            )}
            {event.agenda.length > 0 && (
              <motion.div {...reveal(0.15)} className="mt-12">
                <h3 className="text-xl font-semibold text-ink">Agenda</h3>
                <ol className="mt-6 border-l border-line-strong">
                  {event.agenda.map((item) => (
                    <li key={item.time} className="relative pb-7 pl-7 last:pb-0">
                      <span className="absolute -left-[5px] top-1.5 size-2.5 rounded-full bg-brand ring-4 ring-page" />
                      <p className="text-xs font-bold text-brand-text">{formatTime(item.time)}</p>
                      <p className="mt-1 font-medium text-ink">{item.title}</p>
                    </li>
                  ))}
                </ol>
              </motion.div>
            )}
          </div>
          <motion.aside {...reveal(0.1)} className="space-y-5 lg:sticky lg:top-28 lg:self-start">
            <div className="dash-card p-6">
              {ended ? (
                <>
                  <p className="eyebrow">EVENT ENDED</p>
                  {event.attended ? (
                    <>
                      <p className="mt-4 text-4xl font-bold tracking-[-0.04em] text-ink">{event.attended}</p>
                      <p className="text-sm text-muted">students attended</p>
                    </>
                  ) : (
                    <p className="mt-4 text-sm text-muted">Thanks to everyone who joined us.</p>
                  )}
                </>
              ) : (
                <>
                  {limited ? (
                    <>
                      <div className="flex items-baseline justify-between">
                        <p className="text-sm font-semibold text-ink">{full ? "Fully booked" : `${seatsLeft} seats left`}</p>
                        <p className="text-xs text-muted">
                          {event.registered}/{event.capacity} registered
                        </p>
                      </div>
                      <ProgressBar value={event.registered} max={event.capacity} className="mt-3" />
                    </>
                  ) : (
                    <p className="text-sm font-semibold text-ink">{event.registered} registered</p>
                  )}
                  <div className="mt-6">
                    <Countdown to={eventStart(event)} />
                  </div>
                  <button onClick={() => setOpen(true)} className="button-primary mt-6 w-full">
                    {full ? "Join the waitlist" : "Register now"}
                  </button>
                  <p className="mt-3 text-center text-[11px] text-faint">Free · Confirmation code issued instantly</p>
                </>
              )}
            </div>
            {event.eligibility && (
              <div className="dash-card p-6">
                <p className="eyebrow">ELIGIBILITY</p>
                <p className="mt-3 text-sm leading-6 text-ink-soft">{event.eligibility}</p>
              </div>
            )}
            {department && (
              <Link to={`/departments/${department.slug}`} className="dash-card group flex items-center gap-4 p-5 transition hover:border-line-strong">
                <Cover src={department.image} accent={department.accent} className="size-14 rounded-xl object-cover" />
                <div className="flex-1">
                  <p className="text-[10px] font-bold tracking-[0.1em] text-faint">ORGANIZED BY</p>
                  <p className="font-semibold text-ink">{department.name}</p>
                </div>
                <ArrowUpRight size={18} className="text-faint transition group-hover:text-brand-text" />
              </Link>
            )}
          </motion.aside>
        </div>
      </section>
      {!ended && <RegisterModal open={open} onClose={() => setOpen(false)} event={event} />}
    </>
  );
}
