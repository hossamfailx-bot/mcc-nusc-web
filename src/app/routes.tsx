import type { ComponentType } from "react";
import { createBrowserRouter, type RouteObject } from "react-router";
import { LoaderCircle } from "lucide-react";
import { RouteError } from "@/components/states";
import { dashboardEnabled } from "@/lib/features";
import SiteLayout from "@/layouts/SiteLayout";
import Home from "@/pages/Home";
import NotFound from "@/pages/NotFound";

/** Lazy-load every page except Home so the first visit stays light. */
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({ Component: (await load()).default });

function RouteFallback() {
  return (
    <div className="grid min-h-dvh place-items-center bg-page">
      <LoaderCircle size={28} className="animate-spin text-brand-text" />
    </div>
  );
}

const memberRoutes: RouteObject[] = [
  { path: "/login", HydrateFallback: RouteFallback, ErrorBoundary: RouteError, lazy: page(() => import("@/pages/Login")) },
  {
    path: "/dashboard",
    HydrateFallback: RouteFallback,
    ErrorBoundary: RouteError,
    lazy: page(() => import("@/layouts/DashboardLayout")),
    children: [
      { index: true, lazy: page(() => import("@/pages/dashboard/Overview")) },
      { path: "workspace", lazy: page(() => import("@/pages/dashboard/Workspace")) },
      { path: "tasks", lazy: page(() => import("@/pages/dashboard/Tasks")) },
      { path: "events", lazy: page(() => import("@/pages/dashboard/DashEvents")) },
      { path: "members", lazy: page(() => import("@/pages/dashboard/Members")) },
      { path: "recruitment", lazy: page(() => import("@/pages/dashboard/Recruitment")) },
      { path: "files", lazy: page(() => import("@/pages/dashboard/FilesMeetings")) },
      { path: "announcements", lazy: page(() => import("@/pages/dashboard/Announcements")) },
      { path: "reports", lazy: page(() => import("@/pages/dashboard/Reports")) },
      { path: "access", lazy: page(() => import("@/pages/dashboard/Access")) },
    ],
  },
];

export const router = createBrowserRouter([
  {
    path: "/",
    Component: SiteLayout,
    HydrateFallback: RouteFallback,
    ErrorBoundary: RouteError,
    children: [
      { index: true, Component: Home },
      { path: "about", lazy: page(() => import("@/pages/About")) },
      { path: "departments", lazy: page(() => import("@/pages/Departments")) },
      { path: "departments/:slug", lazy: page(() => import("@/pages/DepartmentDetail")) },
      { path: "events", lazy: page(() => import("@/pages/Events")) },
      { path: "events/:slug", lazy: page(() => import("@/pages/EventDetail")) },
      { path: "projects", lazy: page(() => import("@/pages/Projects")) },
      { path: "news", lazy: page(() => import("@/pages/News")) },
      { path: "news/:slug", lazy: page(() => import("@/pages/NewsArticle")) },
      { path: "join", lazy: page(() => import("@/pages/Join")) },
      { path: "contact", lazy: page(() => import("@/pages/Contact")) },
      { path: "*", Component: NotFound },
    ],
  },
  ...(dashboardEnabled ? memberRoutes : []),
]);
