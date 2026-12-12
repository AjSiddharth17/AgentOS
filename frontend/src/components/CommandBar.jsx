import { motion } from "framer-motion";
import {
  Mic,
  MicOff,
  Play,
  Eye,
  Sparkles,
  Loader2,
  Volume2,
  AlertTriangle,
} from "lucide-react";

const SUGGESTION_CHIPS = [
  {
    label: "Search & Extract Headlines",
    prompt:
      "Search Google for latest AI browser automation trends and extract the top results text",
  },
  {
    label: "Open Wikipedia & Extract",
    prompt:
      "Open https://en.wikipedia.org/wiki/Playwright_(software) and extract the main article text",
  },
  {
    label: "WhatsApp Web Message",
    prompt: "Send a WhatsApp message to Alex saying Hello from AgentOS",
  },
  {
    label: "Google Meet Call",
    prompt: "Call Sarah on Google Meet",
  },
];

export default function CommandBar({
  instruction,
  onChangeInstruction,
  runMode,
  onChangeRunMode,
  voiceAutoRun,
  onToggleVoiceAutoRun,
  voice,
  isBusy,
  onSubmit,
}) {
  const displayValue = voice.isListening
    ? [instruction, voice.finalTranscript, voice.interimTranscript]
        .filter(Boolean)
        .join(" ")
    : instruction;

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isBusy && instruction.trim().length >= 3) {
        onSubmit(instruction.trim());
      }
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-4xl mx-auto"
    >
      {/* Luminous Gradient Border Sheen */}
      <div className="rounded-2xl p-[1px] bg-gradient-to-b from-indigo-400/30 via-white/15 to-white/5 shadow-2xl shadow-black/60">
        <div className="rounded-[15px] bg-zinc-900/80 backdrop-blur-2xl p-4 sm:p-5">
          {/* Top Controls Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-white/10">
            {/* Execution Mode Switch with Spring Pill */}
            <div className="inline-flex rounded-xl bg-zinc-950/85 p-1 border border-white/5">
              {[
                { id: "plan", label: "Plan Preview", Icon: Eye },
                { id: "execute", label: "Execute & Log to DB", Icon: Play },
              ].map((tab) => {
                const active = runMode === tab.id;
                const TabIcon = tab.Icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onChangeRunMode(tab.id)}
                    className={`relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      active ? "text-white" : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="command-mode-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className={`absolute inset-0 rounded-lg ${
                          tab.id === "execute"
                            ? "bg-gradient-to-r from-indigo-600 to-sky-500 shadow-sm shadow-indigo-950/50"
                            : "bg-zinc-800 border border-white/10"
                        }`}
                      />
                    )}
                    <TabIcon
                      className={`relative z-10 w-3.5 h-3.5 ${
                        tab.id === "plan" && !active ? "text-indigo-400" : ""
                      }`}
                    />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Voice Behavior Mode / Fallback Badge */}
            <div className="flex items-center gap-2">
              {voice.isSupported ? (
                <button
                  type="button"
                  onClick={onToggleVoiceAutoRun}
                  title="Choose what happens when you stop speaking"
                  className="inline-flex items-center gap-2 rounded-xl bg-zinc-950/85 border border-white/10 px-3 py-1.5 text-xs text-zinc-300 hover:border-white/20 transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="text-zinc-400">Voice:</span>
                  <span
                    className={`font-medium ${
                      voiceAutoRun ? "text-emerald-300" : "text-indigo-300"
                    }`}
                  >
                    {voiceAutoRun
                      ? "Auto-Run & Log on Stop"
                      : "Dictate to Input First"}
                  </span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 px-3 py-1.5 text-xs text-amber-300">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>SpeechRecognition Unsupported</span>
                </span>
              )}
            </div>
          </div>

          {/* Prompt Input + Mic Ring + Submit */}
          <div className="flex items-end gap-3">
            <div className="relative flex-1">
              <textarea
                rows={2}
                value={displayValue}
                onChange={(e) => onChangeInstruction(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isBusy}
                placeholder="Instruct AgentOS (e.g. 'Search Google for Gemini API docs and extract summary')..."
                className="w-full resize-none rounded-xl bg-zinc-950/85 border border-white/10 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/40 disabled:opacity-60 transition-colors"
              />
              {voice.isListening && (
                <div className="mt-1.5 flex items-center gap-2 text-[11px] font-mono text-emerald-300">
                  <motion.span
                    animate={{ opacity: [1, 0.35, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="h-2 w-2 rounded-full bg-emerald-400"
                  />
                  <span>
                    Listening...{" "}
                    {voice.interimTranscript
                      ? "capturing speech"
                      : "speak your command"}
                  </span>
                </div>
              )}
              {voice.error && (
                <div className="mt-1.5 text-[11px] text-rose-300">
                  {voice.error}
                </div>
              )}
            </div>

            {/* Voice Mic Button with GPU-only transform/opacity rings */}
            <div className="relative flex items-center justify-center shrink-0 mb-0.5">
              {voice.isListening && (
                <>
                  <motion.span
                    aria-hidden="true"
                    initial={{ scale: 0.9, opacity: 0.65 }}
                    animate={{ scale: 1.7, opacity: 0 }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                    className="pointer-events-none absolute inset-0 rounded-xl border border-emerald-400/70 will-change-transform"
                  />
                  <motion.span
                    aria-hidden="true"
                    initial={{ scale: 0.95, opacity: 0.5 }}
                    animate={{ scale: 1.4, opacity: 0 }}
                    transition={{
                      duration: 1.5,
                      delay: 0.45,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                    className="pointer-events-none absolute inset-0 rounded-xl border border-emerald-300/60 will-change-transform"
                  />
                </>
              )}

              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={voice.toggle}
                disabled={!voice.isSupported || isBusy}
                title={
                  !voice.isSupported
                    ? "Web Speech API not supported in this browser"
                    : voice.isListening
                    ? "Stop listening"
                    : "Start voice command"
                }
                className={`relative z-10 h-11 w-11 rounded-xl border flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                  voice.isListening
                    ? "bg-emerald-500/20 border-emerald-400/60 text-emerald-300"
                    : "bg-zinc-950/90 border-white/10 text-zinc-300 hover:text-white hover:border-white/25"
                }`}
              >
                {voice.isListening ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </motion.button>
            </div>

            {/* Primary Action Button */}
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              disabled={isBusy || instruction.trim().length < 3}
              onClick={() => onSubmit(instruction.trim())}
              className="h-11 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500 hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium inline-flex items-center gap-2 transition-all shrink-0 mb-0.5 shadow-lg shadow-indigo-950/50"
            >
              {isBusy ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{runMode === "plan" ? "Planning" : "Executing"}</span>
                </>
              ) : (
                <>
                  {runMode === "plan" ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  <span>{runMode === "plan" ? "Preview Plan" : "Run Agent"}</span>
                </>
              )}
            </motion.button>
          </div>

          {/* Suggestion Chips */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500 mr-1">
              <Sparkles className="w-3 h-3 text-indigo-400" />
              Quick actions:
            </span>
            {SUGGESTION_CHIPS.map((chip) => (
              <motion.button
                key={chip.label}
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                disabled={isBusy}
                onClick={() => onChangeInstruction(chip.prompt)}
                className="rounded-lg bg-zinc-950/75 hover:bg-zinc-800/80 border border-white/10 hover:border-indigo-400/30 px-2.5 py-1 text-[11px] text-zinc-300 hover:text-white transition-colors disabled:opacity-50"
              >
                {chip.label}
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
