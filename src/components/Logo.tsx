import { Link } from "react-router";
import { asset, cx } from "@/lib/utils";

export function Logo({ className = "h-10", large = false }: { className?: string; large?: boolean }) {
  return (
    <img
      src={asset(large ? "brand/mcc-nusc-logo.webp" : "brand/mcc-nusc-logo-sm.webp")}
      alt="MCC NUSC — Microsoft Campus Club, National University of Sadat City"
      draggable={false}
      className={cx("w-auto select-none drop-shadow-[0_6px_14px_rgba(6,27,83,0.22)]", className)}
    />
  );
}

export function LogoLink({ className = "h-10", to = "/" }: { className?: string; to?: string }) {
  return (
    <Link to={to} aria-label="MCC NUSC home" className="group inline-flex shrink-0 items-center">
      <Logo className={cx("transition-transform duration-500 group-hover:-rotate-2 group-hover:scale-105", className)} />
    </Link>
  );
}
