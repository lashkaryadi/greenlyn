// ============================================================
// CRE ESG PLATFORM — API SERVICE LAYER
// ============================================================
// Centralizes all backend communication.
// Falls back to mock data when the backend is unreachable,
// so the frontend works standalone during development.
// ============================================================

const API_BASE = import.meta.env.VITE_API_URL || "/api";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${path}`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  const token = localStorage.getItem("esg_token");
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `API error: ${res.status}`);
  }

  return res.json();
}

// ── Dashboard ───────────────────────────────────────────────
export const dashboardApi = {
  getOverview: () => request<any>("/dashboard/overview"),
  getSummary: () => request<any>("/dashboard/summary"),
};

// ── Properties ──────────────────────────────────────────────
export const propertiesApi = {
  getAll: (params?: Record<string, string>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return request<any[]>(`/properties${qs}`);
  },
  getById: (id: string) => request<any>(`/properties/${id}`),
  create: (data: any) => request<any>("/properties", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => request<any>(`/properties/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (id: string) => request<any>(`/properties/${id}`, { method: "DELETE" }),
};

// ── Carbon ──────────────────────────────────────────────────
export const carbonApi = {
  getOverview: () => request<any>("/carbon"),
  getTrend: () => request<any[]>("/carbon/trend"),
  getScopes: () => request<any[]>("/carbon/scopes"),
  getNetZero: () => request<any[]>("/carbon/net-zero"),
};

// ── Energy ──────────────────────────────────────────────────
export const energyApi = {
  getOverview: () => request<any>("/energy"),
  getTrend: () => request<any[]>("/energy/trend"),
  getRealTime: () => request<any[]>("/energy/realtime"),
};

// ── Certifications ──────────────────────────────────────────
export const certificationsApi = {
  getAll: () => request<any[]>("/certifications"),
  update: (id: string, data: any) => request<any>(`/certifications/${id}`, { method: "PUT", body: JSON.stringify(data) }),
};

// ── Tenants ─────────────────────────────────────────────────
export const tenantsApi = {
  getAll: (params?: Record<string, string>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return request<any[]>(`/tenants${qs}`);
  },
  getById: (id: string) => request<any>(`/tenants/${id}`),
  create: (data: any) => request<any>("/tenants", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => request<any>(`/tenants/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (id: string) => request<any>(`/tenants/${id}`, { method: "DELETE" }),
};

// ── Compliance ──────────────────────────────────────────────
export const complianceApi = {
  getAll: (params?: Record<string, string>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return request<any[]>(`/compliance${qs}`);
  },
  getById: (id: string) => request<any>(`/compliance/${id}`),
  create: (data: any) => request<any>("/compliance", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => request<any>(`/compliance/${id}`, { method: "PUT", body: JSON.stringify(data) }),
};

// ── Projects ────────────────────────────────────────────────
export const projectsApi = {
  getAll: (params?: Record<string, string>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return request<any[]>(`/projects${qs}`);
  },
  getById: (id: string) => request<any>(`/projects/${id}`),
  create: (data: any) => request<any>("/projects", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => request<any>(`/projects/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (id: string) => request<any>(`/projects/${id}`, { method: "DELETE" }),
};

// ── IoT ─────────────────────────────────────────────────────
export const iotApi = {
  getAll: (params?: Record<string, string>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return request<any[]>(`/iot${qs}`);
  },
  getById: (id: string) => request<any>(`/iot/${id}`),
  updateReading: (id: string, data: any) => request<any>(`/iot/${id}/reading`, { method: "PATCH", body: JSON.stringify(data) }),
};

// ── Reports ─────────────────────────────────────────────────
export const reportsApi = {
  getAll: () => request<any[]>("/reports"),
  generate: (id: string) => request<any>(`/reports/${id}/generate`, { method: "POST" }),
};

// ── Benchmarking ────────────────────────────────────────────
export const benchmarkingApi = {
  getAll: () => request<any[]>("/benchmarking"),
};

// ── Alerts ──────────────────────────────────────────────────
export const alertsApi = {
  getAll: (params?: Record<string, string>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return request<any[]>(`/alerts${qs}`);
  },
  markRead: (id: string) => request<any>(`/alerts/${id}/read`, { method: "PATCH" }),
  markAllRead: () => request<any>("/alerts/read-all", { method: "PATCH" }),
};

// ── Auth ────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    request<{ token: string; user: any }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (data: { name: string; email: string; password: string }) =>
    request<{ token: string; user: any }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getProfile: () => request<{ user: any }>("/auth/profile"),
};
