import { useState } from "react";
import { useSearchParams } from "react-router";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { ListChecks, Plus, Search } from "lucide-react";
import { CreateTaskModal, DashHeader, TaskCard, TaskDrawer } from "@/components/dashboard";
import { AvatarStack, Chips, EmptyState, StatusBadge } from "@/components/ui";
import { departmentBySlug, departments } from "@/data/site";
import type { Task, TaskStatus } from "@/data/workspace";
import { canSeeTask, has, isOrgWide, isOverdue } from "@/lib/access";
import { useClub } from "@/lib/store";
import { cx, formatDate } from "@/lib/utils";
import { usePageTitle } from "@/lib/title";

const columns: { title: string; statuses: TaskStatus[]; dot: string }[] = [
  { title: "To Do", statuses: ["To Do"], dot: "bg-slate-400" },
  { title: "In Progress", statuses: ["In Progress"], dot: "bg-[#2f7bff]" },
  { title: "Blocked", statuses: ["Blocked"], dot: "bg-rose-500" },
  { title: "In review", statuses: ["Submitted", "Under Review"], dot: "bg-violet-500" },
  { title: "Needs revision", statuses: ["Needs Revision"], dot: "bg-amber-500" },
  { title: "Completed", statuses: ["Completed"], dot: "bg-emerald-500" },
];

const views = ["Board", "List"] as const;
const priorities = ["All priorities", "Critical", "High", "Normal", "Low"];

function TaskTable({ tasks, onOpen }: { tasks: Task[]; onOpen: (id: string) => void }) {
  return (
    <div className="dash-card mt-6 overflow-x-auto">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="table-head">
          <tr>
            {["ID", "Task", "Department", "Assignees", "Priority", "Status", "Due"].map((head) => (
              <th key={head} className="px-4 py-3 font-bold">
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {tasks.map((task) => (
            <motion.tr key={task.id} layout onClick={() => onOpen(task.id)} className="cursor-pointer transition hover:bg-page-alt">
              <td className="px-4 py-3 text-xs font-bold text-faint">{task.id}</td>
              <td className="px-4 py-3 font-medium text-ink">{task.title}</td>
              <td className="px-4 py-3 text-muted">{departmentBySlug(task.department)?.name}</td>
              <td className="px-4 py-3">
                <AvatarStack names={task.assignees} size={24} />
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={task.priority} />
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={task.status} />
              </td>
              <td className={cx("px-4 py-3 text-xs", isOverdue(task) ? "font-semibold text-rose-600 dark:text-rose-400" : "text-muted")}>
                {formatDate(task.due, { day: "2-digit", month: "short" })}
                {isOverdue(task) && " · Overdue"}
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Tasks() {
  usePageTitle("Dashboard · Tasks");
  const { persona, tasks } = useClub();
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState<(typeof views)[number]>("Board");
  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState("All priorities");
  const [department, setDepartment] = useState("all");
  const [mine, setMine] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const open = (id: string) => setParams({ task: id }, { replace: true });

  const visible = tasks.filter(
    (task) =>
      canSeeTask(persona, task) &&
      (department === "all" || task.department === department) &&
      (priority === "All priorities" || task.priority === priority) &&
      (!mine || task.assignees.includes(persona.name)) &&
      `${task.id} ${task.title}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const overdueCount = visible.filter(isOverdue).length;

  return (
    <div>
      <DashHeader
        crumbs={["Workspace", "Tasks"]}
        title={persona.role === "member" ? "My tasks" : "Tasks"}
        text={persona.role === "member" ? "Tasks assigned to you or explicitly shared with you." : `${visible.length} tasks in your scope · ${overdueCount} overdue`}
        actions={
          has(persona, "tasks.create") && (
            <button onClick={() => setCreateOpen(true)} className="button-primary">
              <Plus size={15} /> Create task
            </button>
          )
        }
      />

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="relative min-w-[220px] flex-1 md:max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by ID or title" aria-label="Search tasks" className="input pl-9" />
        </label>
        <select value={priority} onChange={(e) => setPriority(e.target.value)} className="input w-auto" aria-label="Filter by priority">
          {priorities.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        {isOrgWide(persona) && (
          <select value={department} onChange={(e) => setDepartment(e.target.value)} className="input w-auto" aria-label="Filter by department">
            <option value="all">All departments</option>
            {departments.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
        )}
        {persona.role !== "member" && (
          <label className="flex items-center gap-2 text-xs font-semibold text-ink-soft">
            <input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} className="size-4 accent-[var(--brand)]" /> Assigned to me
          </label>
        )}
        <div className="ml-auto">
          <Chips options={views} value={view} onChange={setView} layoutId="task-view" size="sm" />
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="mt-6">
          <EmptyState icon={ListChecks} title="No tasks match" text="Try clearing filters. Members only see tasks assigned to them." />
        </div>
      ) : view === "Board" ? (
        <LayoutGroup>
          <div className="thin-scroll mt-6 flex snap-x gap-4 overflow-x-auto pb-4">
            {columns.map((column) => {
              const list = visible.filter((task) => column.statuses.includes(task.status));
              return (
                <div key={column.title} className="w-[284px] shrink-0 snap-start rounded-2xl border border-line bg-surface-2/40 p-3">
                  <div className="flex items-center justify-between px-1">
                    <p className="flex items-center gap-2 text-xs font-semibold text-ink">
                      <span className={cx("size-2 rounded-full", column.dot)} /> {column.title}
                    </p>
                    <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold text-muted">{list.length}</span>
                  </div>
                  <div className="mt-3 space-y-3">
                    <AnimatePresence initial={false}>
                      {list.map((task) => (
                        <TaskCard key={task.id} task={task} onOpen={() => open(task.id)} />
                      ))}
                    </AnimatePresence>
                    {list.length === 0 && <p className="rounded-xl border border-dashed border-line-strong p-5 text-center text-[11px] text-faint">Nothing here</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </LayoutGroup>
      ) : (
        <TaskTable tasks={visible} onOpen={open} />
      )}

      <TaskDrawer taskId={params.get("task")} onClose={() => setParams({}, { replace: true })} />
      <CreateTaskModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}
