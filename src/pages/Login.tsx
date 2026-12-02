import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Eye, EyeOff, LoaderCircle, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/Logo";
import { BinaryField, RevealTitle } from "@/components/ui";
import { personas, roleLabels, roleOrder, type RoleKey } from "@/data/workspace";
import { EASE } from "@/lib/motion";
import { useClub } from "@/lib/store";
import { ThemeToggle } from "@/lib/theme";
import { asset, cx } from "@/lib/utils";
import { usePageTitle } from "@/lib/title";

const testAccounts = [
  { email: "president@mcc-nusc.edu", password: "Demo2026!", role: "president", label: "President · Nour Ahmed" },
  { email: "vp@mcc-nusc.edu", password: "Demo2026!", role: "vp", label: "Vice President · Youssef Adel" },
  { email: "head@mcc-nusc.edu", password: "Demo2026!", role: "head", label: "Department Head · Omar Hassan" },
  { email: "cohead@mcc-nusc.edu", password: "Demo2026!", role: "cohead", label: "Co-Head · Hana Khaled" },
  { email: "member@mcc-nusc.edu", password: "Demo2026!", role: "member", label: "Member · Mariam Hassan" },
  { email: "techadmin@mcc-nusc.edu", password: "Demo2026!", role: "techadmin", label: "Technical Administrator · Ahmed Fathy" },
] as const;

export default function Login() {
  usePageTitle("Member login");
  const { signIn } = useClub();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgot, setForgot] = useState(false);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const enter = (role: RoleKey) => {
    signIn(role);
    navigate("/dashboard");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Enter the university email linked to your invitation.");
    const account = testAccounts.find((item) => item.email === email.trim().toLowerCase() && item.password === password);
    if (!account) return setError("Use one of the demo accounts below, or pick a role to preview.");
    setError("");
    setLoading(true);
    window.setTimeout(() => enter(account.role), 900);
  };

  return (
    <div className="grid min-h-dvh bg-page lg:grid-cols-[minmax(0,620px)_1fr]">
      <aside className="relative hidden flex-col overflow-hidden bg-[#061b53] p-12 text-white lg:flex">
        <BinaryField light className="opacity-60" />
        <div className="orb -right-32 top-40 size-96 bg-[#2f7bff]/40" />
        <Link to="/" className="relative w-fit">
          <Logo className="h-16" />
        </Link>
        <span className="relative mt-14 w-fit rounded-full bg-[#163876] px-3 py-1.5 text-[10px] font-semibold tracking-[0.1em] text-[#70d8ff]">MEMBER WORKSPACE</span>
        <RevealTitle text={"One community.\nA shared space\nto make it happen."} className="relative mt-8 text-5xl font-bold leading-[1.08] tracking-[-0.045em]" />
        <p className="relative mt-6 max-w-md leading-7 text-[#bfcef0]">Your tasks, your team, and your next big idea. All in one place.</p>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.3, ease: EASE }} className="relative mt-auto overflow-hidden rounded-2xl">
          <img src={asset("images/community.webp")} alt="" className="aspect-[1.85] w-full object-cover" />
        </motion.div>
        <p className="relative mt-8 text-xs text-[#bfcef0]">Private by default. Connected by purpose.</p>
      </aside>

      <main className="relative flex flex-col px-5 py-8 md:px-12">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-brand-text transition hover:gap-3">
            <ArrowLeft size={14} /> Back to public website
          </Link>
          <ThemeToggle />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          <Logo className="mb-10 h-14 lg:hidden" />
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }} className="text-4xl font-bold tracking-[-0.04em] text-ink">
            Welcome back.
          </motion.h1>
          <p className="mt-3 text-[15px] text-muted">Sign in with your invited member account.</p>

          <form onSubmit={submit} noValidate className="mt-10 space-y-5">
            <label className="field" data-invalid={!!error && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)}>
              University email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@university.edu" autoComplete="username" />
            </label>
            <label className="field">
              Password
              <span className="relative block">
                <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" className="pr-11" />
                <button type="button" onClick={() => setShow((value) => !value)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 mt-1 -translate-y-1/2 text-faint hover:text-ink">
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </span>
            </label>
            <div className="flex justify-end">
              <button type="button" onClick={() => setForgot((value) => !value)} className="text-xs font-semibold text-brand-text">
                Forgot password?
              </button>
            </div>
            {forgot && (
              <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-surface-2 px-4 py-3 text-xs leading-5 text-ink-soft">
                Password resets are handled by the club’s secure account service. Enter your university email and a reset link will be sent if an account exists.
              </motion.p>
            )}
            {error && (
              <motion.p initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: [0, -6, 6, -3, 0] }} className="field-error">
                {error}
              </motion.p>
            )}
            <button type="submit" disabled={loading} className="button-primary w-full disabled:opacity-80">
              {loading ? <LoaderCircle size={16} className="animate-spin" /> : <>Sign in securely <ArrowRight size={14} /></>}
            </button>
            <p className="flex items-center gap-1.5 text-[11px] text-faint">
              <ShieldCheck size={13} /> Multi-factor verification may be required for your role.
            </p>
          </form>

          <div className="mt-10 rounded-2xl border border-dashed border-line-strong p-5">
            <p className="text-xs font-semibold text-ink">Preview the workspace as…</p>
            <p className="mt-1 text-[11px] leading-5 text-muted">Sign-in is simulated in this prototype. Pick a role to see how access changes.</p>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {roleOrder.map((role) => (
                <button
                  key={role}
                  onClick={() => enter(role)}
                  className={cx("rounded-xl border border-line bg-page px-3 py-2.5 text-left transition duration-300 hover:-translate-y-0.5 hover:border-brand")}
                >
                  <span className="block text-xs font-semibold text-ink">{roleLabels[role]}</span>
                  <span className="block truncate text-[10px] text-muted">{personas[role].name}</span>
                </button>
              ))}
            </div>
            <details className="mt-5 border-t border-line pt-4">
              <summary className="cursor-pointer text-[11px] font-semibold text-ink">Demo sign-in accounts</summary>
              <p className="mt-2 text-[11px] leading-5 text-muted">Use any email below with password <code className="font-mono text-ink">Demo2026!</code>.</p>
              <ul className="mt-2 space-y-1 text-[11px] text-muted">
                {testAccounts.map((account) => (
                  <li key={account.email}>
                    <span className="font-semibold text-ink-soft">{account.label}</span> — {account.email}
                  </li>
                ))}
              </ul>
            </details>
          </div>

          <div className="mt-10 border-t border-line pt-8">
            <p className="text-sm font-semibold text-ink">Don’t have an account?</p>
            <p className="mt-2 text-sm leading-6 text-muted">Access is invite-only for approved members. New here? Explore membership opportunities.</p>
            <Link to="/join" className="text-link mt-4">
              Apply to join <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
