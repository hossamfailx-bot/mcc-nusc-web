import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useOutlet } from "react-router";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import { ArrowRight, ArrowUp, ArrowUpRight, Mail, MapPin, Menu, X } from "lucide-react";
import { Logo, LogoLink } from "@/components/Logo";
import { ErrorState, LoadingState } from "@/components/states";
import { BinaryField } from "@/components/ui";
import { useContent, useContentState } from "@/lib/content";
import { dashboardEnabled } from "@/lib/features";
import { EASE } from "@/lib/motion";
import { ThemeToggle } from "@/lib/theme";
import { cx } from "@/lib/utils";

export const publicNav = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/departments", label: "Departments" },
  { to: "/events", label: "Events" },
  { to: "/projects", label: "Projects" },
  { to: "/news", label: "News" },
  { to: "/contact", label: "Contact" },
];

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  return <motion.div style={{ scaleX }} className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-brand via-accent to-brand" />;
}

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  const { pathname } = useLocation();
  useMotionValueEvent(scrollY, "change", (value) => setScrolled(value > 16));
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={cx(
        "sticky top-0 z-50 border-b transition-all duration-500",
        scrolled || open ? "border-line bg-page/85 shadow-[0_12px_40px_-28px_var(--shadow)] backdrop-blur-xl" : "border-transparent bg-page/40 backdrop-blur-md",
      )}
    >
      <div className={cx("mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-5 transition-all duration-500 md:px-8", scrolled ? "h-16" : "h-[76px]")}>
        <LogoLink className={scrolled ? "h-9" : "h-11"} />
        <nav className="hidden items-center gap-0.5 rounded-full border border-line bg-surface/60 p-1 backdrop-blur lg:flex" aria-label="Main navigation">
          {publicNav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === "/"} className="nav-link">
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span layoutId="site-nav-pill" className="absolute inset-0 -z-10 rounded-full bg-surface-2" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                  )}
                  <span className={isActive ? "text-brand-text" : ""}>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2.5 md:gap-3">
          <ThemeToggle />
          {dashboardEnabled && (
            <Link to="/login" className="hidden text-xs font-semibold text-ink transition-colors hover:text-brand-text md:block">
              Member login
            </Link>
          )}
          <Link to="/join" className="button-primary hidden h-11 md:inline-flex">
            Join the club <ArrowUpRight size={14} />
          </Link>
          <button
            onClick={() => setOpen((value) => !value)}
            className="icon-button lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="overflow-hidden border-t border-line lg:hidden"
            aria-label="Mobile navigation"
          >
            <div className="page-wrap flex max-h-[calc(100dvh-4.5rem)] flex-col overflow-y-auto py-5">
              {[...publicNav, { to: "/join", label: "Join us" }].map((item, index) => (
                <motion.div key={item.to} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * index, ease: EASE }}>
                  <NavLink
                    to={item.to}
                    end={item.to === "/"}
                    className={({ isActive }) =>
                      cx("flex items-center justify-between border-b border-line py-3.5 text-lg font-semibold tracking-[-0.02em]", isActive ? "text-brand-text" : "text-ink")
                    }
                  >
                    {item.label} <ArrowRight size={16} className="opacity-40" />
                  </NavLink>
                </motion.div>
              ))}
              {dashboardEnabled && (
                <Link to="/login" className="button-secondary mt-5">
                  Member login
                </Link>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function Footer({ compact = false }: { compact?: boolean }) {
  const { socials } = useContent().settings;
  return (
    <footer className="relative overflow-hidden bg-deep text-on-deep dark:border-t dark:border-line dark:bg-[#030816]">
      <BinaryField className={cx("opacity-25 [mask-image:linear-gradient(to_top,black,transparent_80%)]", compact && "opacity-10")} />
      <div className={cx("page-wrap relative", compact ? "py-9" : "py-16")}>
        <div className={cx("grid lg:grid-cols-[1.3fr_1fr_1fr_1fr]", compact ? "gap-6" : "gap-12")}>
          <div>
            <Logo className={compact ? "h-12" : "h-20"} />
            <p className={cx("text-sm text-on-deep-muted", compact ? "mt-3" : "mt-6")}>Learn together. Build what’s next.</p>
            <p className={cx("text-xs text-on-deep-faint", compact ? "mt-1" : "mt-2")}>Microsoft Campus Club · National University of Sadat City</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-on-deep-faint">Explore</p>
            <ul className={cx("text-sm", compact ? "mt-3 space-y-1.5" : "mt-5 space-y-3")}>
              {publicNav.slice(1, 6).map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="link-underline text-on-deep-muted transition-colors hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-on-deep-faint">Get involved</p>
            <ul className={cx("text-sm", compact ? "mt-3 space-y-1.5" : "mt-5 space-y-3")}>
              {[
                ["/join", "Join us"],
                ["/events", "Upcoming events"],
                ["/contact", "Contact us"],
                ...(dashboardEnabled ? [["/login", "Member login"]] : []),
              ].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="link-underline text-on-deep-muted transition-colors hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-on-deep-faint">Connect</p>
            <p className={cx("flex items-start gap-2 text-sm text-on-deep-muted", compact ? "mt-3" : "mt-5")}>
              <MapPin size={15} className="mt-0.5 shrink-0 text-accent" /> National University of Sadat City, Egypt
            </p>
            <Link to="/contact" className={cx("flex items-center gap-2 text-sm text-on-deep-muted transition-colors hover:text-white", compact ? "mt-2" : "mt-3")}>
              <Mail size={15} className="text-accent" /> Send us a message
            </Link>
            <div className={cx("flex flex-wrap gap-2", compact ? "mt-3" : "mt-5")}>
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className={cx(
                    "inline-flex items-center gap-1 rounded-full border border-white/15 text-on-deep-muted transition duration-300 hover:-translate-y-0.5 hover:border-accent hover:text-accent",
                    compact ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs",
                  )}
                >
                  {social.label} <ArrowUpRight size={12} />
                </a>
              ))}
            </div>
          </div>
        </div>
        <div
          className={cx(
            "flex flex-col gap-3 border-t border-white/10 text-[11px] text-on-deep-faint md:flex-row md:items-center md:justify-between",
            compact ? "mt-6 pt-4" : "mt-14 pt-7",
          )}
        >
          <span>© 2026 MCC NUSC · A student community. Not an official Microsoft website.</span>
          <span className="flex gap-5">
            <Link to="/contact" className="hover:text-white">Privacy notice</Link>
            <Link to="/contact" className="hover:text-white">Accessibility</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}

function BackToTop() {
  const [visible, setVisible] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (value) => setVisible(value > 900));
  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          initial={{ opacity: 0, y: 16, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.8 }}
          className="fixed bottom-6 right-6 z-40 grid size-11 place-items-center rounded-full bg-brand text-white shadow-[0_14px_30px_-12px_var(--brand)] transition hover:-translate-y-1 hover:bg-brand-hover"
        >
          <ArrowUp size={17} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export default function SiteLayout() {
  const location = useLocation();
  const outlet = useOutlet();
  const isHome = location.pathname === "/";
  const content = useContentState();
  return (
    <>
      <ScrollProgress />
      <Header />
      <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo({ top: 0 })}>
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          {content.status === "loading" ? <LoadingState /> : content.status === "error" ? <ErrorState message={content.message} onRetry={content.reload} /> : outlet}
        </motion.main>
      </AnimatePresence>
      <Footer compact={isHome} />
      <BackToTop />
    </>
  );
}
