const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || `Request failed with status ${res.status}`);
    error.details = data.details || null;
    error.status = res.status;
    throw error;
  }
  return data;
}

export function fetchHealth() {
  return request("/api/health");
}

export function fetchStudents({ q = "", department = "ALL", sort = "newest" } = {}) {
  const params = new URLSearchParams();
  if (q.trim()) params.set("q", q.trim());
  if (department && department !== "ALL") params.set("department", department);
  if (sort) params.set("sort", sort);
  const qs = params.toString();
  return request(`/api/students${qs ? `?${qs}` : ""}`);
}

export function createStudent(payload) {
  return request("/api/students", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateStudent(id, payload) {
  return request(`/api/students/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteStudent(id) {
  return request(`/api/students/${id}`, {
    method: "DELETE",
  });
}
