import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { PanelLeftOpen, AlertCircle, X, Database } from "lucide-react";
import AuthScreen from "./components/AuthScreen";
import Sidebar from "./components/Sidebar";
import CommandBar from "./components/CommandBar";
import ExecutionInspector from "./components/ExecutionInspector";
import AmbientBackdrop from "./components/AmbientBackdrop";
import AgentOSLogo from "./components/AgentOSLogo";
import { useVoiceCommand } from "./hooks/useVoiceCommand";
import {
  ApiError,
  checkAgentHealth,
  checkBackendHealth,
  clearAuthSession,
  createExecutionLogs,
  createTaskRecord,
  deleteTaskRecord,
  executeAgentTask,
  fetchCurrentUser,
  fetchTaskLogs,
  fetchTasks,
  getStoredToken,
  getStoredUser,
  requestAgentPlan,
  updateTaskRecord,
} from "./services/api";
import { getSocket } from "./services/socket";

function getLocalTasksKey(email) {
  return `agentos_local_tasks_${(email || "default").toLowerCase()}`;
}

function readLocalTasks(email) {
  try {
    const raw = localStorage.getItem(getLocalTasksKey(email));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalTasks(email, tasks) {
  try {
    localStorage.setItem(getLocalTasksKey(email), JSON.stringify(tasks));
  } catch {
    // Ignore storage quota errors
  }
}

export default function App() {
  const [authUser, setAuthUser] = useState(() => getStoredUser());
  const [sessionMode, setSessionMode] = useState(() =>
    getStoredToken() ? "backend" : getStoredUser() ? "local" : null
  );
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [tasks, setTasks] = useState([]);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [instruction, setInstruction] = useState("");
  const [runMode, setRunMode] = useState("execute"); // "plan" | "execute"
  const [voiceAutoRun, setVoiceAutoRun] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [banner, setBanner] = useState(null);
  const [isRefreshingHealth, setIsRefreshingHealth] = useState(false);

  const [health, setHealth] = useState({
    agent: { online: false, status: "checking" },
    backend: { online: false, message: "checking" },
    socketConnected: false,
  });

  const refreshHealth = useCallback(async () => {
    setIsRefreshingHealth(true);
    const [agent, backend] = await Promise.all([
      checkAgentHealth(),
      checkBackendHealth(),
    ]);
    setHealth((prev) => ({
      ...prev,
      agent,
      backend,
    }));
    setIsRefreshingHealth(false);
  }, []);

  // Poll service health on mount + every 15s
  useEffect(() => {
    refreshHealth();
    const timer = setInterval(refreshHealth, 15000);
    return () => clearInterval(timer);
  }, [refreshHealth]);

  // Socket.IO connection synced with backend :5000
  const isAuthenticated = Boolean(authUser);
  useEffect(() => {
    if (!isAuthenticated) return;
    const socket = getSocket();

    const onConnect = () =>
      setHealth((prev) => ({ ...prev, socketConnected: true }));
    const onDisconnect = () =>
      setHealth((prev) => ({ ...prev, socketConnected: false }));

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    if (!socket.connected) {
      socket.connect();
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.disconnect();
    };
  }, [isAuthenticated]);

  // Verify stored JWT and load tasks from DB + local cache on boot/login
  useEffect(() => {
    if (!authUser) return;

    let cancelled = false;
    const initWorkspace = async () => {
      const localCached = readLocalTasks(authUser.email);

      if (sessionMode === "backend" && getStoredToken()) {
        try {
          const me = await fetchCurrentUser();
          if (
            !cancelled &&
            me?.user &&
            (me.user._id !== authUser._id ||
              me.user.email !== authUser.email ||
              me.user.name !== authUser.name)
          ) {
            setAuthUser(me.user);
          }
        } catch (err) {
          if (err instanceof ApiError && err.status === 401) {
            clearAuthSession();
            if (!cancelled) {
              setAuthUser(null);
              setSessionMode(null);
            }
            return;
          }
        }

        try {
          const dbTasks = await fetchTasks();
          if (!cancelled) {
            const normalized = dbTasks.map((t) => ({
              ...t,
              syncedToDb: true,
            }));
            setTasks(normalized);
            writeLocalTasks(authUser.email, normalized);
            if (normalized.length > 0) {
              setSelectedTaskId(
                (prev) => prev || normalized[0]._id || normalized[0].id
              );
            }
          }
          return;
        } catch (err) {
          if (
            !cancelled &&
            err instanceof ApiError &&
            err.code === "ROUTE_NOT_FOUND"
          ) {
            setBanner({
              type: "warning",
              text: "Backend :5000 responded 404 for /api/tasks. Showing locally cached tasks; mount task/log routes in backend/server.js to persist to MongoDB.",
            });
          }
        }
      }

      if (!cancelled) {
        setTasks(localCached);
        if (localCached.length > 0) {
          setSelectedTaskId(
            (prev) => prev || localCached[0]._id || localCached[0].id
          );
        }
      }
    };

    initWorkspace();
    return () => {
      cancelled = true;
    };
  }, [authUser?.email, sessionMode]);

  // Keep local cache updated whenever tasks change
  useEffect(() => {
    if (authUser?.email) {
      writeLocalTasks(authUser.email, tasks);
    }
  }, [tasks, authUser?.email]);

  // Load execution logs from DB when selecting a DB-synced task that lacks logs in memory
  const handleSelectTask = useCallback(
    async (taskId) => {
      setSelectedTaskId(taskId);
      const target = tasks.find((t) => (t._id || t.id) === taskId);
      if (
        !target ||
        !target.syncedToDb ||
        (target.logs && target.logs.length > 0)
      ) {
        return;
      }
      try {
        const dbLogs = await fetchTaskLogs(taskId);
        setTasks((prev) =>
          prev.map((t) =>
            (t._id || t.id) === taskId ? { ...t, logs: dbLogs } : t
          )
        );
      } catch {
        // Ignore if logs endpoint isn't mounted yet
      }
    },
    [tasks]
  );

  const upsertTaskInState = useCallback((updatedTask) => {
    const targetId = updatedTask._id || updatedTask.id;
    setTasks((prev) => {
      const exists = prev.some((t) => (t._id || t.id) === targetId);
      if (exists) {
        return prev.map((t) =>
          (t._id || t.id) === targetId ? { ...t, ...updatedTask } : t
        );
      }
      return [updatedTask, ...prev];
    });
    setSelectedTaskId(targetId);
  }, []);

  const runTaskPipeline = useCallback(
    async (promptText, forcedMode = null) => {
      const trimmed = promptText.trim();
      if (trimmed.length < 3 || isBusy) return;

      const effectiveMode = forcedMode || runMode;
      setIsBusy(true);
      setBanner(null);

      // 1. Create initial Task record in DB (or local fallback if backend routes return 404/offline)
      const localTempId = `local_${Date.now()}`;
      let activeTask = {
        _id: localTempId,
        userId: authUser?._id || authUser?.id || "local",
        instruction: trimmed,
        status: effectiveMode === "plan" ? "planning" : "running",
        plan: [],
        logs: [],
        createdAt: new Date().toISOString(),
        completedAt: null,
        syncedToDb: false,
      };

      if (sessionMode === "backend") {
        try {
          const dbCreated = await createTaskRecord({
            userId: authUser?._id || authUser?.id,
            instruction: trimmed,
            status: activeTask.status,
            plan: [],
          });
          activeTask = {
            ...activeTask,
            ...dbCreated,
            syncedToDb: true,
          };
        } catch (err) {
          if (err instanceof ApiError && err.code === "ROUTE_NOT_FOUND") {
            setBanner({
              type: "warning",
              text: "Backend /api/tasks returned 404 (routes not mounted in backend/server.js). Execution results are saved in local session cache.",
            });
          }
        }
      }

      upsertTaskInState(activeTask);
      const taskId = activeTask._id || activeTask.id;

      try {
        if (effectiveMode === "plan") {
          const planData = await requestAgentPlan(trimmed);
          const steps = Array.isArray(planData?.steps) ? planData.steps : [];
          const patch = {
            status: "waiting_approval",
            plan: steps,
            task_summary: planData?.task_summary || trimmed,
          };

          if (activeTask.syncedToDb) {
            try {
              await updateTaskRecord(taskId, patch);
            } catch {
              // Keep local state updated even if PATCH fails
            }
          }

          upsertTaskInState({
            ...activeTask,
            ...patch,
          });
        } else {
          const execData = await executeAgentTask(trimmed);
          const planSteps = Array.isArray(execData?.plan?.steps)
            ? execData.plan.steps
            : [];
          const results = Array.isArray(execData?.execution_results)
            ? execData.execution_results
            : [];

          const isScheduled =
            execData?.status === "SCHEDULED" || Boolean(execData?.scheduled_at);
          const anyFailed = results.some((r) => r.status === "failed");
          const finalStatus = isScheduled
            ? "scheduled"
            : anyFailed
              ? "failed"
              : "completed";
          const completedAt = isScheduled ? null : new Date().toISOString();

          const normalizedLogs = results.map((r) => ({
            taskId,
            step_number: r.step_number,
            action: r.action,
            description: r.description || r.output || "",
            status:
              r.status === "failed"
                ? "failed"
                : r.status === "scheduled"
                  ? "scheduled"
                  : "success",
            output: r.output || "",
            screenshotUrl: null,
            timestamp: new Date().toISOString(),
          }));

          if (activeTask.syncedToDb) {
            try {
              await updateTaskRecord(taskId, {
                status: finalStatus,
                plan: planSteps,
                scheduledAt: execData?.scheduled_at || null,
                completedAt,
              });
              if (normalizedLogs.length > 0) {
                await createExecutionLogs(taskId, normalizedLogs);
              }
            } catch {
              // Keep UI responsive if DB log route returns error
            }
          }

          upsertTaskInState({
            ...activeTask,
            task_summary: execData?.plan?.task_summary || trimmed,
            status: finalStatus,
            scheduledAt: execData?.scheduled_at || null,
            plan: planSteps,
            logs: normalizedLogs,
            completedAt,
          });
        }
      } catch (err) {
        const failedAt = new Date().toISOString();
        if (activeTask.syncedToDb) {
          try {
            await updateTaskRecord(taskId, {
              status: "failed",
              completedAt: failedAt,
            });
          } catch {
            // Ignore secondary PATCH error
          }
        }
        upsertTaskInState({
          ...activeTask,
          status: "failed",
          completedAt: failedAt,
        });
        setBanner({
          type: "error",
          text: err.message || "Agent execution failed.",
        });
      } finally {
        setIsBusy(false);
      }
    },
    [authUser, isBusy, runMode, sessionMode, upsertTaskInState]
  );

  const voiceAutoRunRef = useRef(voiceAutoRun);
  useEffect(() => {
    voiceAutoRunRef.current = voiceAutoRun;
  }, [voiceAutoRun]);

  const instructionRef = useRef(instruction);
  useEffect(() => {
    instructionRef.current = instruction;
  }, [instruction]);

  const voice = useVoiceCommand({
    onFinalStop: (transcript) => {
      const combined = [instructionRef.current.trim(), transcript.trim()]
        .filter(Boolean)
        .join(" ");
      setInstruction(combined);
      if (voiceAutoRunRef.current && combined.length >= 3) {
        runTaskPipeline(combined, "execute");
      }
    },
  });

  const selectedTask = useMemo(
    () => tasks.find((t) => (t._id || t.id) === selectedTaskId) || null,
    [tasks, selectedTaskId]
  );

  const handleDeleteTask = async (taskId) => {
    const target = tasks.find((t) => (t._id || t.id) === taskId);
    if (target?.syncedToDb) {
      try {
        await deleteTaskRecord(taskId);
      } catch {
        // Ignore if delete route missing
      }
    }
    setTasks((prev) => prev.filter((t) => (t._id || t.id) !== taskId));
    if (selectedTaskId === taskId) {
      setSelectedTaskId(null);
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    setAuthUser(null);
    setSessionMode(null);
    setTasks([]);
    setSelectedTaskId(null);
    setBanner(null);
  };

  if (!authUser) {
    return (
      <AuthScreen
        health={health}
        onAuthenticated={({ user, mode }) => {
          setAuthUser(user);
          setSessionMode(mode);
        }}
        onEnterLocalMode={(localUser) => {
          localStorage.setItem("agentos_auth_user", JSON.stringify(localUser));
          setAuthUser(localUser);
          setSessionMode("local");
        }}
      />
    );
  }

  return (
    <div className="relative min-h-screen w-full flex bg-[#09090B] text-zinc-100 overflow-hidden">
      <AmbientBackdrop intense={isBusy} />

      <Sidebar
        isOpen={sidebarOpen}
        onToggleCollapse={() => setSidebarOpen(false)}
        user={authUser}
        sessionMode={sessionMode}
        isBusy={isBusy}
        tasks={tasks}
        selectedTaskId={selectedTaskId}
        onSelectTask={handleSelectTask}
        onNewTask={() => {
          setSelectedTaskId(null);
          setInstruction("");
        }}
        onRerunTask={(task) => {
          setInstruction(task.instruction);
          runTaskPipeline(task.instruction, "execute");
        }}
        onDeleteTask={handleDeleteTask}
        health={health}
        onRefreshHealth={refreshHealth}
        isRefreshingHealth={isRefreshingHealth}
        onLogout={handleLogout}
      />

      <main className="relative z-10 flex-1 min-w-0 h-screen overflow-y-auto flex flex-col">
        {/* Top Utility Bar */}
        <header className="h-14 px-6 border-b border-white/10 flex items-center justify-between shrink-0 bg-zinc-950/60 backdrop-blur-xl sticky top-0 z-20">
          <div className="flex items-center gap-3">
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                title="Expand sidebar"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/5 transition-colors"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            )}
            {!sidebarOpen && <AgentOSLogo size={26} animated active={isBusy} />}
            <h1 className="text-sm font-medium text-zinc-200">
              Command Workspace
            </h1>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900/80 border border-white/10 px-2.5 py-1 text-zinc-300">
              <span
                className={`h-2 w-2 rounded-full ${health.agent.online ? "bg-emerald-400" : "bg-rose-400"
                  }`}
              />
              Agent :8000
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900/80 border border-white/10 px-2.5 py-1 text-zinc-300">
              <Database className="w-3 h-3 text-zinc-400" />
              {sessionMode === "backend" ? "Backend Auth" : "Local Session"}
            </span>
          </div>
        </header>

        {/* Main Content Stage */}
        <div className="flex-1 px-6 py-8">
          {!selectedTask && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-4xl mx-auto mb-6 flex items-center gap-4"
            >
              <AgentOSLogo size={46} animated active={isBusy} />
              <div>
                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight bg-gradient-to-r from-white via-zinc-100 to-indigo-300 bg-clip-text text-transparent">
                  Autonomous Browser Command
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
                  Speak or type a directive to plan, automate Playwright actions, and persist telemetry.
                </p>
              </div>
            </motion.div>
          )}

          {banner && (
            <div
              className={`max-w-4xl mx-auto mb-5 rounded-xl border p-3.5 text-xs flex items-start justify-between gap-3 backdrop-blur-md ${banner.type === "error"
                  ? "bg-rose-500/10 border-rose-500/25 text-rose-200"
                  : "bg-amber-500/10 border-amber-500/25 text-amber-200"
                }`}
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{banner.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setBanner(null)}
                className="p-0.5 rounded hover:bg-white/10"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <CommandBar
            instruction={instruction}
            onChangeInstruction={setInstruction}
            runMode={runMode}
            onChangeRunMode={setRunMode}
            voiceAutoRun={voiceAutoRun}
            onToggleVoiceAutoRun={() => setVoiceAutoRun((prev) => !prev)}
            voice={voice}
            isBusy={isBusy}
            onSubmit={(prompt) => runTaskPipeline(prompt)}
          />

          <ExecutionInspector
            task={selectedTask}
            isBusy={isBusy}
            onExecuteTask={(task) => runTaskPipeline(task.instruction, "execute")}
          />
        </div>
      </main>
    </div>
  );
}