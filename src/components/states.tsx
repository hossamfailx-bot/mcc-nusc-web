import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { motion } from "framer-motion";
import { ArrowUpRight, LoaderCircle, TriangleAlert } from "lucide-react";
import { EASE } from "@/lib/motion";
import { usePageTitle } from "@/lib/title";
import NotFound from "@/pages/NotFound";

/** Shown while the site content is being fetched from Supabase. */
export function LoadingState() {
  return (
    <div role="status" aria-live="polite" className="grid min-h-[60vh] place-items-center px-5">
      <div className="flex flex-col items-center gap-4 text-muted">
        <LoaderCircle size={30} className="animate-spin text-brand-text" />
        <p className="text-sm font-medium">Loading…</p>
      </div>
    </div>
  );
}

/** Shown when content cannot be loaded or something unexpected breaks while rendering. */
export function ErrorState({ title = "We couldn’t load this page.", message, onRetry }: { title?: string; message?: string; onRetry?: () => void }) {
  return (
    <section role="alert" className="grid min-h-[60vh] place-items-center bg-hero px-5 py-24 text-center">
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="max-w-md">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-red-500/10 text-red-500">
          <TriangleAlert size={26} />
        </span>
        <h1 className="mt-6 text-3xl font-bold tracking-[-0.03em] text-ink">{title}</h1>
        <p className="mt-3 text-muted">Something went wrong on our side. Please try again in a moment.</p>
        {message && <p className="mt-3 break-words rounded-xl bg-surface-2 px-4 py-2 font-mono text-xs text-muted">{message}</p>}
        <div className="mt-8 flex justify-center gap-3">
          {onRetry && (
            <button onClick={onRetry} className="button-primary">
              Try again
            </button>
          )}
          <Link to="/" className="button-secondary">
            Back home <ArrowUpRight size={14} />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}

/** Router-level error boundary: unknown routes show the 404 page, anything else the error page. */
export function RouteError() {
  const error = useRouteError();
  usePageTitle("Something went wrong");
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;
  return <ErrorState message={error instanceof Error ? error.message : undefined} onRetry={() => window.location.reload()} />;
}
