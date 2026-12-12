import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  AlertCircle,
  Sparkles,
  Server,
  Cpu,
} from "lucide-react";
import { loginUser, registerUser, ApiError } from "../services/api";
import AgentOSLogo from "./AgentOSLogo";
import AmbientBackdrop from "./AmbientBackdrop";

export default function AuthScreen({ health, onAuthenticated, onEnterLocalMode }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [routeGapDetected, setRouteGapDetected] = useState(false);

  const isRegister = mode === "register";

  const validate = () => {
    if (isRegister && name.trim().length < 2) {
      return "Please enter your full name (at least 2 characters).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return "Please enter a valid email address.";
    }
    if (password.length < 6) {
      return "Password must be at least 6 characters.";
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setRouteGapDetected(false);
    setSubmitting(true);

    try {
      const result = isRegister
        ? await registerUser({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
          })
        : await loginUser({
            email: email.trim().toLowerCase(),
            password,
          });

      onAuthenticated({
        user: result.user || {
          name: name.trim() || email.split("@")[0],
          email: email.trim().toLowerCase(),
        },
        token: result.token,
        mode: "backend",
      });
    } catch (err) {
      if (
        err instanceof ApiError &&
        (err.code === "ROUTE_NOT_FOUND" || err.code === "BACKEND_UNREACHABLE")
      ) {
        setRouteGapDetected(true);
      }
      setError(err.message || "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError(null);
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center px-4 py-10 overflow-hidden">
      <AmbientBackdrop intense />

      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <AgentOSLogo size={58} animated active={submitting} className="mb-3.5" />
          <h1 className="text-2xl font-semibold tracking-tight bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
            AgentOS
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Autonomous Browser Command &amp; Execution Telemetry
          </p>

          {/* Service Health Strip */}
          <div className="flex items-center gap-2 mt-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900/75 backdrop-blur-md border border-white/10 px-3 py-1 text-xs font-mono text-zinc-300">
              <span
                className={`h-2 w-2 rounded-full ${
                  health.backend.online ? "bg-emerald-400" : "bg-amber-400"
                }`}
              />
              <Server className="w-3 h-3 text-zinc-400" />
              Backend :5000
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900/75 backdrop-blur-md border border-white/10 px-3 py-1 text-xs font-mono text-zinc-300">
              <span
                className={`h-2 w-2 rounded-full ${
                  health.agent.online ? "bg-emerald-400" : "bg-rose-400"
                }`}
              />
              <Cpu className="w-3 h-3 text-zinc-400" />
              Agent :8000
            </span>
          </div>
        </div>

        {/* Floating Obsidian Glass Card with Gradient Border Sheen */}
        <div className="rounded-2xl p-[1px] bg-gradient-to-b from-white/20 via-white/10 to-white/5 shadow-2xl shadow-black/70">
          <div className="rounded-[15px] bg-zinc-900/80 backdrop-blur-2xl p-6">
            {/* Mode Tabs with Spring Sliding Pill */}
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-zinc-950/80 p-1 border border-white/5 mb-6">
              {[
                { id: "login", label: "Sign In" },
                { id: "register", label: "Create Account" },
              ].map((tab) => {
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => switchMode(tab.id)}
                    className={`relative rounded-lg py-2 text-sm font-medium transition-colors ${
                      active ? "text-white" : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="auth-tab-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-lg bg-zinc-800/95 border border-white/10 shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-4"
                >
                  {isRegister && (
                    <div>
                      <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Alex Mercer"
                          autoComplete="name"
                          className="w-full rounded-xl bg-zinc-950/85 border border-white/10 pl-10 pr-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/40 transition-colors"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="operator@agentos.dev"
                        autoComplete="email"
                        className="w-full rounded-xl bg-zinc-950/85 border border-white/10 pl-10 pr-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/40 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        autoComplete={isRegister ? "new-password" : "current-password"}
                        className="w-full rounded-xl bg-zinc-950/85 border border-white/10 pl-10 pr-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/40 transition-colors"
                      />
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl bg-rose-500/10 border border-rose-500/25 p-3 text-xs text-rose-200 flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p>{error}</p>
                    {routeGapDetected && (
                      <p className="text-rose-300/80">
                        You can still launch the live AI Agent workspace below.
                      </p>
                    )}
                  </div>
                </motion.div>
              )}

              <motion.button
                type="submit"
                disabled={submitting}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.99 }}
                className="w-full rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500 hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium text-sm py-2.5 px-4 flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-950/50"
              >
                <span>
                  {submitting
                    ? isRegister
                      ? "Creating Account..."
                      : "Signing In..."
                    : isRegister
                    ? "Create Account"
                    : "Sign In to AgentOS"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </form>

            {/* Local Agent-Only Workspace Fallback */}
            <div className="mt-5 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() =>
                  onEnterLocalMode({
                    name: name.trim() || "Local Operator",
                    email: email.trim() || "local@agentos.session",
                  })
                }
                className="w-full rounded-xl bg-zinc-950/75 hover:bg-zinc-800/80 border border-white/10 text-zinc-300 text-xs font-medium py-2.5 px-3 flex items-center justify-center gap-2 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>Continue in Local Agent Workspace (Port :8000)</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
