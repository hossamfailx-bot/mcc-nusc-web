import { useMemo, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown, RotateCcw } from "lucide-react";
import { DepartmentCard } from "@/components/cards";
import { Cover, PageHero, SectionIntro } from "@/components/ui";
import { useContent } from "@/lib/content";
import { EASE, reveal } from "@/lib/motion";
import { usePageTitle } from "@/lib/title";

function Quiz() {
  const { departments, settings } = useContent();
  const { quiz } = settings;
  const [answers, setAnswers] = useState<string[]>([]);
  const step = answers.length;
  const done = step >= quiz.length;

  const result = useMemo(() => {
    const counts = new Map<string, number>();
    answers.forEach((answer) => counts.set(answer, (counts.get(answer) ?? 0) + 1));
    let best = answers[0];
    counts.forEach((count, slug) => {
      if (count > (counts.get(best) ?? 0)) best = slug;
    });
    return departments.find((department) => department.slug === best);
  }, [answers, departments]);

  if (!quiz.length) return null;

  return (
    <section className="section-pad bg-cta">
      <div className="page-wrap grid gap-12 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
        <SectionIntro
          eyebrow="NOT SURE WHERE YOU FIT?"
          title="Let’s find out in a few questions."
          body="Answer honestly — there are no wrong choices. You can share department preferences when you apply."
        />
        <motion.div {...reveal(0.1)} className="dash-card relative overflow-hidden p-6 shadow-[0_30px_80px_-50px_var(--shadow)] md:p-8">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>{done ? "Your match" : `Question ${step + 1} of ${quiz.length}`}</span>
            {step > 0 && (
              <button onClick={() => setAnswers([])} className="inline-flex items-center gap-1.5 font-semibold text-brand-text">
                <RotateCcw size={12} /> Start over
              </button>
            )}
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">
            <motion.div className="h-full rounded-full bg-brand" animate={{ width: `${(Math.min(step, quiz.length) / quiz.length) * 100}%` }} transition={{ duration: 0.5, ease: EASE }} />
          </div>
          <AnimatePresence mode="wait">
            {!done ? (
              <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.35, ease: EASE }} className="mt-7">
                <h3 className="text-2xl font-bold tracking-[-0.03em] text-ink">{quiz[step].question}</h3>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {quiz[step].options.map((option) => (
                    <button
                      key={option.label}
                      onClick={() => setAnswers((list) => [...list, option.department])}
                      className="rounded-xl border border-line bg-page p-4 text-left text-sm font-medium text-ink transition duration-300 hover:-translate-y-0.5 hover:border-brand hover:bg-surface-2"
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              result && (
                <motion.div key="result" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: EASE }} className="mt-7 grid gap-6 sm:grid-cols-[170px_1fr] sm:items-center">
                  <Cover src={result.image} accent={result.accent} className="aspect-square w-full rounded-2xl object-cover" />
                  <div>
                    <p className="eyebrow">YOU MIGHT LOVE</p>
                    <h3 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-ink">{result.name}</h3>
                    <p className="mt-2 text-sm text-muted">{result.tagline}</p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <Link to={`/join?department=${result.slug}`} className="button-primary">
                        Apply with this preference <ArrowUpRight size={14} />
                      </Link>
                      <Link to={`/departments/${result.slug}`} className="button-secondary">
                        Learn more
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}

export default function Departments() {
  usePageTitle("Departments");
  const { departments } = useContent();
  return (
    <>
      <PageHero
        eyebrow="OUR DEPARTMENTS"
        title={"There’s more than one way\nto make an impact."}
        body="Discover where your interests meet a team. Every department plays a part in our shared story."
      >
        <button
          onClick={() => document.getElementById("teams")?.scrollIntoView({ behavior: "smooth" })}
          className="inline-flex items-center gap-2 rounded-full bg-surface-2 px-4 py-2 text-xs font-semibold text-brand-text transition-all hover:gap-3"
        >
          Explore the teams below <ChevronDown size={14} />
        </button>
      </PageHero>
      <section id="teams" className="section-pad scroll-mt-16 bg-page-alt">
        <div className="page-wrap grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {departments.map((department, index) => (
            <DepartmentCard key={department.slug} department={department} index={index} />
          ))}
        </div>
      </section>
      <Quiz />
    </>
  );
}
