import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { RouterProvider } from "react-router";
import { ToastProvider } from "@/components/toast";
import { ClubProvider } from "@/lib/store";
import { ThemeProvider } from "@/lib/theme";
import { router } from "./routes";

/** Feeds the pointer position to the fixed ambient binary backdrop. */
function usePointerReactiveBackdrop() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;

    const root = document.documentElement;
    let frame = 0;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;

    const apply = () => {
      frame = 0;
      const width = Math.max(window.innerWidth, 1);
      const height = Math.max(window.innerHeight, 1);
      root.style.setProperty("--pointer-x", `${x}px`);
      root.style.setProperty("--pointer-y", `${y}px`);
      root.style.setProperty("--binary-shift-x", `${((0.5 - x / width) * 18).toFixed(1)}px`);
      root.style.setProperty("--binary-shift-y", `${((0.5 - y / height) * 12).toFixed(1)}px`);
      root.style.setProperty("--pointer-fade", "1");
    };

    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = window.requestAnimationFrame(apply);
    };

    const onLeave = () => {
      root.style.setProperty("--pointer-fade", "0");
      root.style.setProperty("--binary-shift-x", "0px");
      root.style.setProperty("--binary-shift-y", "0px");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      if (frame) window.cancelAnimationFrame(frame);
      onLeave();
    };
  }, []);
}

export default function App() {
  usePointerReactiveBackdrop();

  return (
    <ThemeProvider>
      <ClubProvider>
        <ToastProvider>
          <MotionConfig reducedMotion="user">
            <div className="app-shell">
              <RouterProvider router={router} />
            </div>
          </MotionConfig>
        </ToastProvider>
      </ClubProvider>
    </ThemeProvider>
  );
}
