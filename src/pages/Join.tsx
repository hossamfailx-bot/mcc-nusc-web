import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, PencilLine } from "lucide-react";
import { useToast } from "@/components/toast";
import { BinaryField, RevealTitle } from "@/components/ui";
import { departmentBySlug, faculties, studyYears } from "@/data/site";
import { useContent } from "@/lib/content";
import { EASE } from "@/lib/motion";
import { submitApplication } from "@/lib/submissions";
import { usePageTitle } from "@/lib/title";
import { cx, formatDate } from "@/lib/utils";

type Form = {
  name: string;
  email: string;
  studentCode: string;
  phone: string;
  faculty: string;
  year: string;
  first: string;
  second: string;
  experience: string;
  motivation: string;
  consent: boolean;
  website: string; // honeypot — must stay empty
};
type Errors = Partial<Record<keyof Form, string>>;

const steps = ["Tell us about you", "Choose your interests", "We review your application"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Field({ label, error, children, className = "" }: { label: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cx("field", className)} data-invalid={!!error}>
      {label}
      {children}
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}

export default function Join() {
  const [params] = useSearchParams();
  usePageTitle("Join the club");
  const { departments, settings } = useContent();
  const { campaign } = settings;
  const [sending, setSending] = useState(false);
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [errors, setErrors] = useState<Errors>({});
  const [reference, setReference] = useState<string | null>(null);
  const [form, setForm] = useState<Form>(() => ({
    name: "",
    email: "",
    studentCode: "",
    phone: "",
    faculty: "",
    year: "",
    first: departmentBySlug(params.get("department"))?.slug ?? "",
    second: "",
    experience: "",
    motivation: "",
    consent: false,
    website: "",
  }));
  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((current) => ({ ...current, [key]: value }));

  const validate = (target: number) => {
    const next: Errors = {};
    if (target === 0) {
      if (form.name.trim().length < 3) next.name = "Please enter your full name.";
      if (!EMAIL.test(form.email)) next.email = "Enter a valid university email address.";
      if (form.phone && !/^[+\d\s()-]{7,}$/.test(form.phone)) next.phone = "Enter a valid phone number or leave it empty.";
      if (!form.faculty) next.faculty = "Select your faculty or field of study.";
      if (!form.year) next.year = "Select your year of study.";
    }
    if (target === 1) {
      if (!form.first) next.first = "Choose your first department preference.";
      if (form.second && form.second === form.first) next.second = "Pick a different second preference, or leave it empty.";
      if (form.motivation.trim().length < 20) next.motivation = "Tell us a little more — at least 20 characters.";
    }
    if (target === 2 && !form.consent) next.consent = "Please agree to the privacy notice to submit your application.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const goTo = (target: number) => {
    if (target > step && !validate(step)) return;
    setDirection(target > step ? 1 : -1);
    setStep(target);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (step < 2) return goTo(step + 1);
    if (form.website) return; // silently drop bot submissions
    if (!validate(2)) return;
    setSending(true);
    try {
      const result = await submitApplication({
        name: form.name.trim(),
        email: form.email.trim(),
        studentCode: form.studentCode.trim() || undefined,
        phone: form.phone.trim() || undefined,
        faculty: form.faculty,
        year: form.year,
        preferences: [form.first, form.second].filter(Boolean),
        experience: form.experience.trim(),
        motivation: form.motivation.trim(),
      });
      setReference(result.ref);
    } catch (error) {
      setDirection(-1);
      setStep(0);
      setErrors({ email: error instanceof Error ? error.message : "Something went wrong. Please try again." });
      return;
    } finally {
      setSending(false);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const copy = async () => {
    if (!reference) return;
    try {
      await navigator.clipboard.writeText(reference);
      toast({ title: "Reference copied", description: reference });
    } catch {
      toast({ title: "Couldn’t copy", description: "Please note your reference manually.", tone: "error" });
    }
  };

  const summary = [
    ["Full name", form.name],
    ["University email", form.email],
    ["Student code", form.studentCode || "—"],
    ["Faculty", form.faculty],
    ["Year of study", form.year],
    ["First preference", departmentBySlug(form.first)?.name ?? "—"],
    ["Second preference", departmentBySlug(form.second)?.name ?? "—"],
  ];

  return (
    <section className="relative overflow-hidden bg-page-alt">
      <div className="orb -left-40 top-40 size-[420px]" style={{ background: "var(--glow-1)" }} />
      <div className="page-wrap relative grid gap-12 py-14 md:py-20 lg:grid-cols-[.85fr_1.15fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="eyebrow">
            JOIN MCC NUSC
          </motion.p>
          <RevealTitle text={"Bring your\ncuriosity.\nFind your people."} className="mt-6 text-[clamp(2.6rem,5vw,4.2rem)] font-bold leading-[1.02] tracking-[-0.055em] text-ink" />
          <p className="mt-6 max-w-md leading-7 text-muted">You don’t need to have it all figured out. Tell us a little about yourself and what you’d like to explore.</p>

          {campaign && (
            <div className="mt-8 inline-flex items-center gap-2.5 rounded-full border border-line bg-surface px-4 py-2 text-xs">
              <span className="relative flex size-2.5">
                <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500 opacity-60" />
                <span className="relative size-2.5 rounded-full bg-emerald-500" />
              </span>
              <span className="font-semibold text-ink">{campaign.name}</span>
              <span className="text-muted">· open until {formatDate(campaign.closes)}</span>
            </div>
          )}

          <ol className="mt-10 space-y-4">
            {steps.map((label, index) => {
              const state = reference || index < step ? "done" : index === step ? "active" : "todo";
              return (
                <li key={label} className="flex items-center gap-4 text-sm font-medium">
                  <span
                    className={cx(
                      "grid size-9 place-items-center rounded-full text-xs font-bold transition-all duration-500",
                      state === "done" && "bg-emerald-500 text-white",
                      state === "active" && "bg-brand text-white shadow-[0_8px_20px_-8px_var(--brand)]",
                      state === "todo" && "bg-surface-2 text-brand-text",
                    )}
                  >
                    {state === "done" ? <Check size={15} /> : `0${index + 1}`}
                  </span>
                  <span className={state === "todo" ? "text-muted" : "text-ink"}>{label}</span>
                </li>
              );
            })}
          </ol>

          <div className="mt-10 rounded-2xl border border-line bg-surface-2/60 p-6">
            <p className="font-semibold text-ink">What happens next?</p>
            <p className="mt-2 text-sm leading-6 text-muted">
              You’ll receive an application reference after submitting. The recruitment team will review your application and contact you about next steps.
            </p>
            <p className="mt-3 text-xs leading-5 text-brand-text">Accepted members receive a separate account invitation. Applying does not create dashboard access.</p>
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease: EASE }} className="relative overflow-hidden rounded-[28px] border border-line bg-surface p-6 shadow-[0_30px_80px_-50px_var(--shadow)] md:p-10">
          <AnimatePresence mode="wait">
            {reference ? (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: EASE }} className="relative py-8 text-center">
                <BinaryField className="opacity-60 [mask-image:radial-gradient(circle,black,transparent_70%)]" />
                <motion.span
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 240, damping: 15, delay: 0.15 }}
                  className="relative mx-auto grid size-20 place-items-center rounded-full bg-emerald-500 text-white shadow-[0_20px_40px_-16px_rgb(16_185_129)]"
                >
                  <Check size={34} />
                </motion.span>
                <h2 className="relative mt-7 text-3xl font-bold tracking-[-0.035em] text-ink">Application received!</h2>
                <p className="relative mx-auto mt-3 max-w-md text-muted">Thank you, {form.name.split(" ")[0]}. Keep your reference number — you’ll need it if you contact the recruitment team.</p>
                <div className="relative mx-auto mt-8 flex w-fit items-center gap-3 rounded-2xl border border-line bg-page px-5 py-4">
                  <div className="text-left">
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-faint">Application reference</p>
                    <p className="font-mono text-2xl font-bold tracking-[0.08em] text-ink">{reference}</p>
                  </div>
                  <button onClick={copy} className="icon-button" aria-label="Copy reference">
                    <Copy size={16} />
                  </button>
                </div>
                <div className="relative mt-8 flex flex-wrap justify-center gap-3">
                  <Link to="/events" className="button-primary">
                    Explore upcoming events <ArrowUpRight size={14} />
                  </Link>
                  <Link to="/" className="button-secondary">
                    Back to home
                  </Link>
                </div>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={submit} noValidate exit={{ opacity: 0, y: -12 }}>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-bold tracking-[-0.03em] text-ink md:text-3xl">Your next chapter starts here</h2>
                    <p className="mt-1.5 text-xs text-muted">Required fields are marked with *</p>
                  </div>
                  <p className="text-xs font-semibold text-brand-text">
                    Step {step + 1} of {steps.length}
                  </p>
                </div>
                <div className="mt-6 grid grid-cols-3 gap-2">
                  {steps.map((label, index) => (
                    <div key={label} className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                      <motion.div className="h-full bg-brand" initial={false} animate={{ width: index <= step ? "100%" : "0%" }} transition={{ duration: 0.5, ease: EASE }} />
                    </div>
                  ))}
                </div>

                {/* Honeypot field for spam protection: hidden from people, tempting to bots. */}
                <input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set("website", e.target.value)} className="absolute -left-[9999px] h-0 w-0 opacity-0" aria-hidden="true" />

                <div className="relative mt-8 min-h-[430px]">
                  <AnimatePresence mode="wait" custom={direction}>
                    <motion.div
                      key={step}
                      custom={direction}
                      initial={{ opacity: 0, x: direction * 40 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: direction * -40 }}
                      transition={{ duration: 0.35, ease: EASE }}
                    >
                      {step === 0 && (
                        <div className="grid gap-5 md:grid-cols-2">
                          <Field label="Full name *" error={errors.name} className="md:col-span-2">
                            <input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Your full name" autoComplete="name" />
                          </Field>
                          <Field label="University email *" error={errors.email} className="md:col-span-2">
                            <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@university.edu" autoComplete="email" />
                          </Field>
                          <Field label="Student code (if required)">
                            <input value={form.studentCode} onChange={(e) => set("studentCode", e.target.value)} placeholder="Optional" />
                          </Field>
                          <Field label="Phone (optional)" error={errors.phone}>
                            <input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+20 …" autoComplete="tel" />
                          </Field>
                          <Field label="Faculty / field of study *" error={errors.faculty}>
                            <select value={form.faculty} onChange={(e) => set("faculty", e.target.value)}>
                              <option value="">Select your faculty</option>
                              {faculties.map((faculty) => (
                                <option key={faculty}>{faculty}</option>
                              ))}
                            </select>
                          </Field>
                          <Field label="Year of study *" error={errors.year}>
                            <select value={form.year} onChange={(e) => set("year", e.target.value)}>
                              <option value="">Select year</option>
                              {studyYears.map((year) => (
                                <option key={year}>{year}</option>
                              ))}
                            </select>
                          </Field>
                        </div>
                      )}

                      {step === 1 && (
                        <div className="space-y-6">
                          <div>
                            <p className="text-xs font-semibold text-ink">Preferred department *</p>
                            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                              {departments.map((department) => {
                                const Icon = department.icon;
                                const selected = form.first === department.slug;
                                return (
                                  <button
                                    type="button"
                                    key={department.slug}
                                    onClick={() => set("first", department.slug)}
                                    aria-pressed={selected}
                                    className={cx(
                                      "flex items-center gap-3 rounded-xl border p-3 text-left transition duration-300",
                                      selected ? "border-brand bg-brand/10 shadow-[0_10px_24px_-18px_var(--brand)]" : "border-line bg-page hover:border-line-strong",
                                    )}
                                  >
                                    <span className="grid size-9 shrink-0 place-items-center rounded-lg text-white" style={{ background: department.accent }}>
                                      <Icon size={16} />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                      <span className="block text-sm font-semibold text-ink">{department.name}</span>
                                      <span className="block truncate text-[11px] text-muted">{department.tagline}</span>
                                    </span>
                                    {selected && <Check size={16} className="shrink-0 text-brand-text" />}
                                  </button>
                                );
                              })}
                            </div>
                            {errors.first && <span className="field-error">{errors.first}</span>}
                          </div>
                          <Field label="Second preference (optional)" error={errors.second}>
                            <select value={form.second} onChange={(e) => set("second", e.target.value)}>
                              <option value="">No second preference</option>
                              {departments.map((department) => (
                                <option key={department.slug} value={department.slug}>
                                  {department.name}
                                </option>
                              ))}
                            </select>
                          </Field>
                          <Field label="Relevant experience (optional)">
                            <textarea value={form.experience} onChange={(e) => set("experience", e.target.value)} placeholder="Tell us what you’ve tried or what you enjoy…" />
                          </Field>
                          <Field label="What would you like to learn or contribute? *" error={errors.motivation}>
                            <textarea value={form.motivation} onChange={(e) => set("motivation", e.target.value)} placeholder="There’s no perfect answer. We’d love to hear yours." />
                          </Field>
                        </div>
                      )}

                      {step === 2 && (
                        <div>
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-semibold text-ink">Review your application</p>
                            <button type="button" onClick={() => goTo(0)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text">
                              <PencilLine size={13} /> Edit
                            </button>
                          </div>
                          <dl className="mt-4 divide-y divide-line rounded-2xl border border-line">
                            {summary.map(([label, value]) => (
                              <div key={label} className="grid grid-cols-[150px_1fr] gap-4 px-4 py-3 text-sm">
                                <dt className="text-muted">{label}</dt>
                                <dd className="font-medium text-ink">{value}</dd>
                              </div>
                            ))}
                          </dl>
                          <label className="mt-6 flex items-start gap-3 text-xs leading-5 text-muted">
                            <input type="checkbox" checked={form.consent} onChange={(e) => set("consent", e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-[var(--brand)]" />
                            <span>
                              I agree to the privacy notice and consent to my application being reviewed by the authorized recruitment team. We collect only what’s needed, never publish applicant data, and delete unsuccessful applications after the retention period. *
                            </span>
                          </label>
                          {errors.consent && <span className="field-error">{errors.consent}</span>}
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
                  {step > 0 ? (
                    <button type="button" onClick={() => goTo(step - 1)} className="button-secondary">
                      <ArrowLeft size={14} /> Back
                    </button>
                  ) : (
                    <span className="text-xs text-faint">Your information is not public.</span>
                  )}
                  <button type="submit" className="button-primary" disabled={sending}>
                    {step < 2 ? (
                      <>
                        Continue <ArrowRight size={14} />
                      </>
                    ) : (
                      <>
                        Submit application <ArrowUpRight size={14} />
                      </>
                    )}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
