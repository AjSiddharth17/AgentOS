import { useState } from "react";
import { motion } from "framer-motion";
import {
  Globe,
  MousePointerClick,
  Keyboard,
  CornerDownLeft,
  ArrowDownUp,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  CircleDashed,
  Loader2,
  ChevronDown,
  Copy,
  Check,
  Play,
  Database,
  Sparkles,
} from "lucide-react";

const ACTION_CONFIG = {
  open_url: {
    label: "open_url",
    Icon: Globe,
    cls: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  },
  click: {
    label: "click",
    Icon: MousePointerClick,
    cls: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  },
  type: {
    label: "type",
    Icon: Keyboard,
    cls: "bg-violet-500/15 text-violet-300 border-violet-500/30",
  },
  press_key: {
    label: "press_key",
    Icon: CornerDownLeft,
    cls: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  scroll: {
    label: "scroll",
    Icon: ArrowDownUp,
    cls: "bg-teal-500/15 text-teal-300 border-teal-500/30",
  },
  extract_text: {
    label: "extract_text",
    Icon: FileText,
    cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  wait: {
    label: "wait",
    Icon: Clock,
    cls: "bg-zinc-700/40 text-zinc-300 border-zinc-600/40",
  },
};

function StatusBadge({ status }) {
  if (status === "success") {
    return (
      <span className="inline-flex w-24 justify-center items-center gap-1 rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2 py-1 text-[11px] font-medium text-emerald-300 shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5" />
        success
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className="inline-flex w-24 justify-center items-center gap-1 rounded-md bg-rose-500/15 border border-rose-500/30 px-2 py-1 text-[11px] font-medium text-rose-300 shrink-0">
        <XCircle className="w-3.5 h-3.5" />
        failed
      </span>
    );
  }
  if (status === "started" || status === "running") {
    return (
      <span className="inline-flex w-24 justify-center items-center gap-1 rounded-md bg-sky-500/15 border border-sky-500/30 px-2 py-1 text-[11px] font-medium text-sky-300 shrink-0">
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
        running
      </span>
    );
  }
  return (
    <span className="inline-flex w-24 justify-center items-center gap-1 rounded-md bg-zinc-800/80 border border-white/10 px-2 py-1 text-[11px] font-medium text-zinc-400 shrink-0">
      <CircleDashed className="w-3.5 h-3.5" />
      planned
    </span>
  );
}

function StepCard({ step, logEntry, index, isLast }) {
  const [drawerOpen, setDrawerOpen] = useState(
    step.action === "extract_text" && Boolean(logEntry?.output)
  );
  const [copied, setCopied] = useState(false);

  const actionMeta = ACTION_CONFIG[step.action] || {
    label: step.action,
    Icon: FileText,
    cls: "bg-zinc-800 text-zinc-300 border-zinc-700",
  };
  const ActionIcon = actionMeta.Icon;

  const status = logEntry?.status || "planned";
  const outputText = logEntry?.output || "";
  const hasOutput = Boolean(outputText);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.22,
        delay: Math.min(index * 0.045, 0.36),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="relative pl-9"
    >
      {/* Vertical Timeline Rail */}
      {!isLast && (
        <span
          aria-hidden="true"
          className="absolute left-[13px] top-8 bottom-[-12px] w-px bg-gradient-to-b from-indigo-500/40 via-white/10 to-transparent"
        />
      )}

      {/* Fixed Step Number Node */}
      <div
        className={`absolute left-0 top-3.5 h-7 w-7 rounded-lg border flex items-center justify-center text-xs font-mono font-semibold tabular-nums ${status === "success"
          ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-300"
          : status === "failed"
            ? "bg-rose-500/15 border-rose-400/40 text-rose-300"
            : "bg-zinc-950 border-white/15 text-zinc-300"
          }`}
      >
        {step.step_number}
      </div>

      <div className="rounded-xl bg-zinc-900/75 border border-white/10 hover:border-white/15 p-4 transition-colors">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-mono ${actionMeta.cls}`}
              >
                <ActionIcon className="w-3 h-3" />
                {actionMeta.label}
              </span>

              <span className="text-sm font-medium text-zinc-100">
                {step.description}
              </span>
            </div>

            {(step.target || step.value) && (
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                {step.target && (
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-zinc-950/90 border border-white/5 px-2 py-0.5 text-zinc-300 break-all">
                    <span className="text-zinc-500">target:</span>
                    <span>{step.target}</span>
                  </span>
                )}
                {step.value && (
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-zinc-950/90 border border-white/5 px-2 py-0.5 text-indigo-300 break-all">
                    <span className="text-zinc-500">value:</span>
                    <span>{step.value}</span>
                  </span>
                )}
              </div>
            )}
          </div>

          <StatusBadge status={status} />
        </div>

        {/* Expandable Output / Extract Text Drawer */}
        {hasOutput && (
          <div className="mt-3 pt-3 border-t border-white/5">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setDrawerOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 hover:text-white transition-colors"
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${drawerOpen ? "rotate-180" : ""
                    }`}
                />
                <span>
                  {step.action === "extract_text"
                    ? "Extracted Output Reader"
                    : "Execution Output"}
                </span>
                <span className="text-[11px] font-mono text-zinc-500 tabular-nums">
                  ({outputText.length} chars)
                </span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-zinc-400 hover:text-zinc-100 hover:bg-white/5 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {drawerOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.16 }}
                className="mt-2 rounded-lg bg-zinc-950/95 border border-white/10 p-3 max-h-72 overflow-y-auto"
              >
                <pre className="text-xs font-mono text-zinc-300 whitespace-pre-wrap break-words leading-relaxed">
                  {outputText}
                </pre>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function ExecutionInspector({ task, isBusy, onExecuteTask }) {
  if (!task) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay: 0.08 }}
        className="w-full max-w-4xl mx-auto mt-6 rounded-2xl border border-dashed border-white/10 bg-zinc-900/40 backdrop-blur-md p-10 text-center"
      >
        <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-400/20 px-3 py-1 text-[11px] font-mono text-indigo-300 mb-3">
          <Sparkles className="w-3 h-3" />
          <span>Playwright + AI Planner Ready</span>
        </div>
        <p className="text-sm font-medium text-zinc-200">
          Ready for Autonomous Browser Execution
        </p>
        <p className="text-xs text-zinc-500 mt-1.5 max-w-md mx-auto leading-relaxed">
          Enter an instruction or click the Voice Mic above. Choose{" "}
          <span className="text-zinc-300">Plan Preview</span> to inspect steps
          first, or <span className="text-zinc-300">Execute &amp; Log to DB</span>{" "}
          to launch live browser automation and persist telemetry.
        </p>
      </motion.div>
    );
  }

  const steps = Array.isArray(task.plan) ? task.plan : [];
  const logs = Array.isArray(task.logs) ? task.logs : [];

  const findLogForStep = (step, idx) => {
    const byNumber = logs.find((l) => l.step_number === step.step_number);
    if (byNumber) return byNumber;
    return logs[idx] || null;
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="w-full max-w-4xl mx-auto mt-6 space-y-4"
    >
      {/* Task Summary Header */}
      <div className="rounded-2xl p-[1px] bg-gradient-to-b from-white/15 via-white/10 to-white/5">
        <div className="rounded-[15px] bg-zinc-900/80 backdrop-blur-xl p-5 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-indigo-400">
                {task.status}
              </span>
              <span className="text-zinc-600">•</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-400">
                <Database className="w-3 h-3" />
                {task.syncedToDb
                  ? "Persisted in MongoDB"
                  : "Local session cache"}
              </span>
            </div>

            <h2 className="text-base font-semibold text-zinc-100 leading-snug">
              {task.task_summary || task.instruction}
            </h2>
            {task.task_summary && task.task_summary !== task.instruction && (
              <p className="text-xs text-zinc-400">Prompt: {task.instruction}</p>
            )}
          </div>

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            disabled={isBusy}
            onClick={() => onExecuteTask(task)}
            className="rounded-xl bg-gradient-to-r from-indigo-600 to-sky-500 hover:brightness-110 disabled:opacity-50 text-white text-xs font-medium px-3.5 py-2 inline-flex items-center gap-1.5 transition-all shrink-0 shadow-md shadow-indigo-950/40"
          >
            {isBusy ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            <span>{logs.length > 0 ? "Re-run Execution" : "Execute Plan"}</span>
          </motion.button>
        </div>
      </div>

      {/* Step Cards */}
      {steps.length > 0 ? (
        <div className="space-y-3">
          {steps.map((step, idx) => (
            <StepCard
              key={`${task._id || task.id}-step-${step.step_number}-${idx}`}
              step={step}
              logEntry={findLogForStep(step, idx)}
              index={idx}
              isLast={idx === steps.length - 1}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl bg-zinc-900/60 border border-white/10 p-6 text-center text-xs text-zinc-400">
          {isBusy
            ? "Generating plan..."
            : "No steps generated for this task yet."}
        </div>
      )}
    </motion.section>
  );
}
