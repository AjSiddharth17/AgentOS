const BACKEND_BASE = import.meta.env.VITE_BACKEND_URL || "/api";
const BACKEND_HEALTH_URL = import.meta.env.VITE_BACKEND_HEALTH_URL || "/backend-health";
const AGENT_BASE = import.meta.env.VITE_AGENT_URL || "/agent-api";

const TOKEN_STORAGE_KEY = "agentos_auth_token";
const USER_STORAGE_KEY = "agentos_auth_user";

export class ApiError extends Error {
  constructor(message, { status = 0, code = "UNKNOWN", details = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAuthSession(token, user) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  }
  if (user) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  }
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

async function parseJsonSafe(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

async function backendRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${BACKEND_BASE}${path}`, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch (networkErr) {
    throw new ApiError("Cannot reach Backend API on port 5000.", {
      status: 0,
      code: "BACKEND_UNREACHABLE",
      details: networkErr.message,
    });
  }

  const data = await parseJsonSafe(response);

  if (!response.ok) {
    const isProxyOffline =
      (response.status === 500 || response.status === 502 || response.status === 504) &&
      !data;

    const message = isProxyOffline
      ? "Backend :5000 is offline or unreachable (start `node server.js` in backend/)."
      : data?.message ||
        data?.error ||
        data?.detail ||
        (response.status === 404
          ? `Endpoint ${BACKEND_BASE}${path} returned 404 (route not mounted in backend/server.js).`
          : `Backend request failed (${response.status})`);

    throw new ApiError(message, {
      status: response.status,
      code: isProxyOffline
        ? "BACKEND_UNREACHABLE"
        : response.status === 404
        ? "ROUTE_NOT_FOUND"
        : "BACKEND_ERROR",
      details: data,
    });
  }

  return data;
}

async function agentRequest(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(`${AGENT_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch (networkErr) {
    throw new ApiError("Cannot reach Agent FastAPI service on port 8000.", {
      status: 0,
      code: "AGENT_UNREACHABLE",
      details: networkErr.message,
    });
  }

  const data = await parseJsonSafe(response);

  if (!response.ok) {
    const message =
      data?.detail ||
      data?.message ||
      `Agent service error (${response.status})`;
    throw new ApiError(message, {
      status: response.status,
      code: "AGENT_ERROR",
      details: data,
    });
  }

  return data;
}

/* ==================== HEALTH CHECKS ==================== */

export async function checkAgentHealth() {
  try {
    const data = await agentRequest("/health", { method: "GET" });
    return {
      online: data?.status === "healthy",
      status: data?.status || "unknown",
      raw: data,
    };
  } catch (err) {
    return {
      online: false,
      status: "offline",
      error: err.message,
    };
  }
}

export async function checkBackendHealth() {
  try {
    const response = await fetch(BACKEND_HEALTH_URL, {
      method: "GET",
      credentials: "include",
    });
    const data = await parseJsonSafe(response);
    return {
      online: response.ok,
      message: data?.message || (response.ok ? "Online" : `HTTP ${response.status}`),
    };
  } catch (err) {
    return {
      online: false,
      message: err.message || "Offline",
    };
  }
}

/* ==================== AUTH (backend/models/User.js) ==================== */

export async function registerUser({ name, email, password }) {
  const data = await backendRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
  const token = data?.token || data?.accessToken;
  const user = data?.user || data;
  if (token || user) {
    saveAuthSession(token, user);
  }
  return { token, user };
}

export async function loginUser({ email, password }) {
  const data = await backendRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  const token = data?.token || data?.accessToken;
  const user = data?.user || data;
  if (token || user) {
    saveAuthSession(token, user);
  }
  return { token, user };
}

export async function fetchCurrentUser() {
  return backendRequest("/auth/me", { method: "GET" });
}

/* ==================== TASKS & EXECUTION LOGS (Task.js, ExecutionLog.js) ==================== */

export async function fetchTasks() {
  const data = await backendRequest("/tasks", { method: "GET" });
  return Array.isArray(data) ? data : data?.tasks || [];
}

export async function createTaskRecord({ userId, instruction, status = "pending", plan = [] }) {
  const data = await backendRequest("/tasks", {
    method: "POST",
    body: JSON.stringify({ userId, instruction, status, plan }),
  });
  return data?.task || data;
}

export async function updateTaskRecord(taskId, patch) {
  const data = await backendRequest(`/tasks/${taskId}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  return data?.task || data;
}

export async function deleteTaskRecord(taskId) {
  return backendRequest(`/tasks/${taskId}`, { method: "DELETE" });
}

export async function fetchTaskLogs(taskId) {
  const data = await backendRequest(`/logs?taskId=${encodeURIComponent(taskId)}`, {
    method: "GET",
  });
  return Array.isArray(data) ? data : data?.logs || [];
}

export async function createExecutionLogs(taskId, entries) {
  const payload = entries.map((entry) => ({
    taskId,
    action: entry.action,
    description: entry.description || "",
    status: entry.status || "started",
    screenshotUrl: entry.screenshotUrl || null,
    timestamp: entry.timestamp || new Date().toISOString(),
    step_number: entry.step_number,
    output: entry.output || "",
  }));

  const data = await backendRequest("/logs", {
    method: "POST",
    body: JSON.stringify({ taskId, logs: payload }),
  });
  return Array.isArray(data) ? data : data?.logs || payload;
}

/* ==================== AI AGENT (agent/app/main.py) ==================== */

export async function requestAgentPlan(instruction) {
  return agentRequest("/plan", {
    method: "POST",
    body: JSON.stringify({ instruction }),
  });
}

export async function executeAgentTask(instruction) {
  return agentRequest("/execute", {
    method: "POST",
    body: JSON.stringify({ instruction }),
  });
}
