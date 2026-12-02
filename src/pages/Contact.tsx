import { useRef, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, ChevronDown, LockKeyhole, MapPin, ShieldCheck, Users } from "lucide-react";
import { RevealTitle, SectionIntro } from "@/components/ui";
import { contactTopics } from "@/data/site";
import { useContent } from "@/lib/content";
import { dashboardEnabled } from "@/lib/features";
import { sendMessage } from "@/lib/submissions";
import { usePageTitle } from "@/lib/title";
import { EASE, reveal } from "@/lib/motion";
import { cx } from "@/lib/utils";

function Faq() {
  const { faqs } = useContent().settings;
  const [open, setOpen] = useState(0);
  if (!faqs.length) return null;
  return (
    <section className="section-pad bg-page">
      <div className="page-wrap grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
        <SectionIntro eyebrow="GOOD TO KNOW" title="Questions we hear a lot." body="Can’t find your answer? Send us a message and we’ll get back to you." />
        <motion.div {...reveal(0.1)} className="divide-y divide-line rounded-2xl border border-line bg-surface">
          {faqs.map((faq, index) => (
            <div key={faq.q}>
              <button onClick={() => setOpen(open === index ? -1 : index)} aria-expanded={open === index} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left">
                <span className="font-semibold text-ink">{faq.q}</span>
                <ChevronDown size={18} className={cx("shrink-0 text-faint transition-transform duration-300", open === index && "rotate-180 text-brand-text")} />
              </button>
              <AnimatePresence initial={false}>
                {open === index && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} className="overflow-hidden">
                    <p className="px-6 pb-5 text-sm leading-6 text-muted">{faq.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export default function Contact() {
  usePageTitle("Contact");
  const { socials } = useContent().settings;
  const loadedAt = useRef(Date.now());
  const [form, setForm] = useState({ name: "", email: "", topic: "", message: "", consent: false, company: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<{ ticket: string } | null>(null);
  const [sending, setSending] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = "Please tell us your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Enter a valid email address so we can reply.";
    if (!form.topic) next.topic = "Choose a topic so we can route your message.";
    if (form.message.trim().length < 10) next.message = "Your message needs at least 10 characters.";
    if (!form.consent) next.consent = "Please agree to the privacy notice.";
    // Spam protection: honeypot field and a minimum time on page.
    if (form.company || Date.now() - loadedAt.current < 2500) next.message = "Our spam protection flagged this as automated. Please wait a moment and try again.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSending(true);
    try {
      const result = await sendMessage({ name: form.name.trim(), email: form.email.trim(), topic: form.topic, message: form.message.trim() });
      setSent({ ticket: result.ticket });
    } catch (error) {
      setErrors({ message: error instanceof Error ? error.message : "Something went wrong. Please try again." });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <section className="relative overflow-hidden bg-page-alt">
        <div className="orb -right-40 top-20 size-[460px]" style={{ background: "var(--glow-1)" }} />
        <div className="page-wrap relative grid gap-12 py-14 md:py-20 lg:grid-cols-[.9fr_1.1fr]">
          <div>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="eyebrow">
              GET IN TOUCH
            </motion.p>
            <RevealTitle text={"Good things start\nwith a hello."} className="mt-6 text-[clamp(2.6rem,5vw,4.2rem)] font-bold leading-[1.02] tracking-[-0.055em] text-ink" />
            <p className="mt-6 max-w-md leading-7 text-muted">Questions about joining, activities, or collaborating? Send a message to the MCC NUSC team.</p>
            <div className="mt-10 space-y-4">
              <motion.div {...reveal(0.1)} className="flex gap-4 rounded-2xl border border-line bg-surface p-5">
                <MapPin size={20} className="mt-0.5 shrink-0 text-brand-text" />
                <div>
                  <p className="font-semibold text-ink">Find us on campus</p>
                  <p className="mt-1 text-sm leading-6 text-muted">
                    National University of Sadat City
                    <br />
                    Sadat City, Egypt
                  </p>
                </div>
              </motion.div>
              {dashboardEnabled && (
                <motion.div {...reveal(0.15)} className="flex gap-4 rounded-2xl border border-line bg-surface p-5">
                  <Users size={20} className="mt-0.5 shrink-0 text-brand-text" />
                  <div>
                    <p className="font-semibold text-ink">For current members</p>
                    <p className="mt-1 text-sm leading-6 text-muted">Use your dashboard for private club work, member support, and department questions.</p>
                    <Link to="/login" className="text-link mt-3">
                      Member login <ArrowUpRight size={13} />
                    </Link>
                  </div>
                </motion.div>
              )}
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              {socials.map((social) => (
                <a key={social.label} href={social.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-ink-soft transition hover:-translate-y-0.5 hover:border-brand hover:text-brand-text">
                  {social.label} <ArrowUpRight size={12} />
                </a>
              ))}
            </div>
          </div>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease: EASE }} className="rounded-[28px] border border-line bg-surface p-6 shadow-[0_30px_80px_-50px_var(--shadow)] md:p-10">
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div key="sent" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="py-10 text-center">
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 15 }} className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-500 text-white">
                    <Check size={28} />
                  </motion.span>
                  <h2 className="mt-6 text-3xl font-bold tracking-[-0.03em] text-ink">Message sent.</h2>
                  <p className="mx-auto mt-3 max-w-sm text-muted">Thanks for reaching out — we usually reply within two working days.</p>
                  <div className="mx-auto mt-6 grid max-w-sm gap-2 rounded-2xl border border-line bg-page p-4 text-left text-sm">
                    <p className="flex justify-between gap-4">
                      <span className="text-muted">Ticket</span>
                      <span className="font-mono font-bold text-ink">{sent.ticket}</span>
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setSent(null);
                      setForm({ name: "", email: "", topic: "", message: "", consent: false, company: "" });
                      loadedAt.current = Date.now();
                    }}
                    className="button-secondary mt-8"
                  >
                    Send another message
                  </button>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={submit} noValidate exit={{ opacity: 0, y: -12 }} className="space-y-5">
                  <h2 className="text-2xl font-bold tracking-[-0.03em] text-ink md:text-3xl">How can we help?</h2>
                  <input type="text" tabIndex={-1} autoComplete="off" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="absolute -left-[9999px] h-0 w-0 opacity-0" aria-hidden="true" />
                  <label className="field" data-invalid={!!errors.name}>
                    Your name *
                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" autoComplete="name" />
                    {errors.name && <span className="field-error">{errors.name}</span>}
                  </label>
                  <label className="field" data-invalid={!!errors.email}>
                    Email address *
                    <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" autoComplete="email" />
                    {errors.email && <span className="field-error">{errors.email}</span>}
                  </label>
                  <label className="field" data-invalid={!!errors.topic}>
                    Topic *
                    <select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
                      <option value="">Choose a topic</option>
                      {contactTopics.map((topic) => (
                        <option key={topic}>{topic}</option>
                      ))}
                    </select>
                    {errors.topic && <span className="field-error">{errors.topic}</span>}
                  </label>
                  <label className="field" data-invalid={!!errors.message}>
                    Message *
                    <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us a little more…" />
                    {errors.message && <span className="field-error">{errors.message}</span>}
                  </label>
                  <label className="flex items-start gap-3 text-xs leading-5 text-muted">
                    <input type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} className="mt-0.5 size-4 accent-[var(--brand)]" />
                    I agree to the privacy notice. *
                  </label>
                  {errors.consent && <span className="field-error -mt-3">{errors.consent}</span>}
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1.5 text-[10px] font-semibold text-ink-soft">
                      <ShieldCheck size={12} className="text-emerald-500" /> Spam protection enabled
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[10px] text-faint">
                      <LockKeyhole size={11} /> Routed only to the authorized team mailbox
                    </span>
                  </div>
                  <button type="submit" className="button-primary" disabled={sending}>
                    Send message <ArrowUpRight size={14} />
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>
      <Faq />
    </>
  );
}
