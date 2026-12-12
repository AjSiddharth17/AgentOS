import { motion } from "framer-motion";
import {
  Plus,
  LogOut,
  Cpu,
  Database,
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  CircleDashed,
  Trash2,
  Play,
  PanelLeftClose,
  Wifi,
} from "lucide-react";
import AgentOSLogo from "./AgentOSLogo";

const STATUS_META = {
  pending: {
    label: "Pending",
    cls: "bg-zinc-800 text-zinc-300 border-zinc-700",
    Icon: CircleDashed,
  },
  planning: {
    label: "Planning",
    cls: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
    Icon: Loader2,
    spin: true,
  },
  running: {
    label: "Running",
    cls: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    Icon: Loader2,
    spin: true,
  },
  waiting_approval: {
    label: "Approval",
    cls: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    Icon: Clock,
  },
  completed: {
    label: "Completed",
    cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    Icon: CheckCircle2,
  },
  failed: {
    label: "Failed",
    cls: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    Icon: XCircle,
  },
  cancelled: {
    label: "Cancelled",
    cls: "bg-zinc-800 text-zinc-400 border-zinc-700",
    Icon: XCircle,
  },
};

function formatTime(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function Sidebar({
  isOpen,
  onToggleCollapse,
  user,
  sessionMode,
  isBusy,
  tasks,
  selectedTaskId,
  onSelectTask,
  onNewTask,
  onRerunTask,
  onDeleteTask,
  health,
  onRefreshHealth,
  onLogout,
  isRefreshingHealth,
}) {
  if (!isOpen) return null;

  return (
    <aside className="relative z-10 w-80 shrink-0 h-screen flex flex-col bg-zinc-950/75 backdrop-blur-xl border-r border-white/10 select-none">
      {/* Header */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2.5">
          <AgentOSLogo size={34} animated active={isBusy} />
          <div>
            <div className="text-sm font-semibold tracking-tight bg-gradient-to-r from-white to-zinc-300 bg-clip-text text-transparent leading-none">
              AgentOS
            </div>
            <div className="text-[11px] font-mono text-zinc-500 mt-0.5">
              {sessionMode === "backend" ? "MongoDB Synced" : "Local Mode"}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleCollapse}
          title="Collapse sidebar"
          className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/5 transition-colors"
        >
          <PanelLeftClose className="w-4 h-4" />
        </button>
      </div>

      {/* + New Task CTA */}
      <div className="p-3 border-b border-white/10 shrink-0">
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.99 }}
          onClick={onNewTask}
          className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:brightness-110 text-white text-sm font-medium py-2.5 px-3 flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-950/50 border border-indigo-400/20"
        >
          <Plus className="w-4 h-4" />
          <span>New Task</span>
        </motion.button>
      </div>

      {/* Tasks & Execution Logs List */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5">
        <div className="flex items-center justify-between px-1.5 mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Tasks &amp; Execution Logs
          </span>
          <span className="text-[11px] font-mono text-zinc-500 tabular-nums">
            {tasks.length}
          </span>
        </div>

        {tasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 bg-zinc-900/40 p-4 text-center">
            <p className="text-xs text-zinc-400">No tasks recorded yet.</p>
            <p className="text-[11px] text-zinc-500 mt-1">
              Run a prompt or voice command to persist execution logs.
            </p>
          </div>
        ) : (
          tasks.map((task) => {
            const id = task._id || task.id;
            const selected = id === selectedTaskId;
            const meta = STATUS_META[task.status] || STATUS_META.pending;
            const StatusIcon = meta.Icon;
            const stepCount = Array.isArray(task.plan) ? task.plan.length : 0;

            return (
              <motion.div
                key={id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16 }}
                onClick={() => onSelectTask(id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectTask(id);
                  }
                }}
                className={`relative group rounded-xl border p-3 cursor-pointer transition-colors ${
                  selected
                    ? "bg-zinc-900/90 border-indigo-500/40 shadow-sm shadow-indigo-950/30"
                    : "bg-zinc-900/40 border-white/5 hover:border-white/15 hover:bg-zinc-900/70"
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="active-task-indicator"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-full bg-gradient-to-b from-indigo-400 to-sky-400"
                  />
                )}

                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-medium text-zinc-100 line-clamp-2 leading-relaxed">
                    {task.task_summary || task.instruction}
                  </p>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    <button
                      type="button"
                      title="Re-run task"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRerunTask(task);
                      }}
                      className="p-1 rounded-md text-zinc-400 hover:text-indigo-300 hover:bg-white/10"
                    >
                      <Play className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      title="Delete task"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteTask(id);
                      }}
                      className="p-1 rounded-md text-zinc-400 hover:text-rose-300 hover:bg-white/10"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${meta.cls}`}
                  >
                    <StatusIcon
                      className={`w-3 h-3 ${meta.spin ? "animate-spin" : ""}`}
                    />
                    {meta.label}
                  </span>

                  <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-500 tabular-nums">
                    <span>{stepCount} steps</span>
                    <span>•</span>
                    <span>{formatTime(task.createdAt)}</span>
                    <span
                      title={
                        task.syncedToDb
                          ? "Persisted in MongoDB"
                          : "Cached locally"
                      }
                      className={`px-1 rounded ${
                        task.syncedToDb
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-zinc-800 text-zinc-400"
                      }`}
                    >
                      {task.syncedToDb ? "DB" : "LOC"}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Live Connection Status Pills */}
      <div className="px-3 py-3 border-t border-white/10 space-y-2 shrink-0 bg-zinc-950/60">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Telemetry
          </span>
          <button
            type="button"
            onClick={onRefreshHealth}
            title="Refresh health checks"
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-white/5"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshingHealth ? "animate-spin" : ""}`}
            />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          <div className="flex items-center justify-between rounded-lg bg-zinc-900/70 border border-white/5 px-2.5 py-1.5 text-xs">
            <span className="flex items-center gap-2 text-zinc-300">
              <Cpu className="w-3.5 h-3.5 text-indigo-400" />
              <span className="font-mono text-[11px]">Agent :8000</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
              <span
                className={`h-2 w-2 rounded-full ${
                  health.agent.online ? "bg-emerald-400" : "bg-rose-400"
                }`}
              />
              <span
                className={
                  health.agent.online ? "text-emerald-300" : "text-rose-300"
                }
              >
                {health.agent.online ? "Healthy" : "Offline"}
              </span>
            </span>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-zinc-900/70 border border-white/5 px-2.5 py-1.5 text-xs">
            <span className="flex items-center gap-2 text-zinc-300">
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-mono text-[11px]">Backend :5000</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
              <span
                className={`h-2 w-2 rounded-full ${
                  health.backend.online ? "bg-emerald-400" : "bg-rose-400"
                }`}
              />
              <span
                className={
                  health.backend.online ? "text-emerald-300" : "text-rose-300"
                }
              >
                {health.backend.online ? "Online" : "Offline"}
              </span>
            </span>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-zinc-900/70 border border-white/5 px-2.5 py-1.5 text-xs">
            <span className="flex items-center gap-2 text-zinc-300">
              <Wifi className="w-3.5 h-3.5 text-sky-400" />
              <span className="font-mono text-[11px]">Socket.IO</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
              <span
                className={`h-2 w-2 rounded-full ${
                  health.socketConnected ? "bg-emerald-400" : "bg-zinc-500"
                }`}
              />
              <span
                className={
                  health.socketConnected ? "text-emerald-300" : "text-zinc-400"
                }
              >
                {health.socketConnected ? "Live" : "Idle"}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* User Profile / Logout Footer */}
      <div className="p-3 border-t border-white/10 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500/30 to-sky-500/20 border border-indigo-400/30 flex items-center justify-center text-xs font-semibold text-indigo-200 shrink-0">
            {(user?.name || "U").slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-zinc-100 truncate">
              {user?.name || "Operator"}
            </div>
            <div className="text-[11px] text-zinc-500 truncate">
              {user?.email || "local@agentos"}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          title="Sign out"
          className="p-2 rounded-lg text-zinc-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors shrink-0"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}
