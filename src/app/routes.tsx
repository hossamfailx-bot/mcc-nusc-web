import type { ComponentType } from "react";
import { createBrowserRouter } from "react-router";
import { LoaderCircle } from "lucide-react";
import SiteLayout from "@/layouts/SiteLayout";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import DepartmentDetail from "@/pages/DepartmentDetail";
import Departments from "@/pages/Departments";
import EventDetail from "@/pages/EventDetail";
import Events from "@/pages/Events";
import Home from "@/pages/Home";
import Join from "@/pages/Join";
import News from "@/pages/News";
import NewsArticle from "@/pages/NewsArticle";
import NotFound from "@/pages/NotFound";
import Projects from "@/pages/Projects";

/** Lazy-load private areas so the public site stays light. */
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({ Component: (await load()).default });

function RouteFallback() {
  return (
    <div className="grid min-h-screen place-items-center bg-page">
      <LoaderCircle size={28} className="animate-spin text-brand-text" />
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    Component: SiteLayout,
    children: [
      { index: true, Component: Home },
      { path: "about", Component: About },
      { path: "departments", Component: Departments },
      { path: "departments/:slug", Component: DepartmentDetail },
      { path: "events", Component: Events },
      { path: "events/:slug", Component: EventDetail },
      { path: "projects", Component: Projects },
      { path: "news", Component: News },
      { path: "news/:slug", Component: NewsArticle },
      { path: "join", Component: Join },
      { path: "contact", Component: Contact },
      { path: "*", Component: NotFound },
    ],
  },
  { path: "/login", HydrateFallback: RouteFallback, lazy: page(() => import("@/pages/Login")) },
  {
    path: "/dashboard",
    HydrateFallback: RouteFallback,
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
]);
