import { Link } from "react-router";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { BinaryField } from "@/components/ui";
import { EASE } from "@/lib/motion";
import { usePageTitle } from "@/lib/title";

export default function NotFound() {
  usePageTitle("Page not found");
  return (
    <section className="relative grid min-h-[72vh] place-items-center overflow-hidden bg-hero px-5 py-24 text-center">
      <BinaryField className="[mask-image:radial-gradient(circle,black,transparent_70%)]" />
      <div className="relative">
        <motion.p initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: EASE }} className="gradient-text text-[clamp(6rem,20vw,12rem)] font-bold leading-none tracking-[-0.06em]">
          404
        </motion.p>
        <h1 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-ink">This page took a different path.</h1>
        <p className="mt-3 text-muted">The link may be outdated, or the page has moved.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/" className="button-primary">
            Back home <ArrowUpRight size={14} />
          </Link>
          <Link to="/events" className="button-secondary">
            See events
          </Link>
        </div>
      </div>
    </section>
  );
}
