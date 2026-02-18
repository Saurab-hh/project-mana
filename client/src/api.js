const API = '/api';

function headers(extra = {}) {
  const t = localStorage.getItem('pm_token');
  return {
    'Content-Type': 'application/json',
    ...(t ? { Authorization: `Bearer ${t}` } : {}),
    ...extra,
  };
}

// Auth
export async function login(email, password) {
  const res = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  return data;
}

export async function signup(body) {
  const res = await fetch(`${API}/auth/signup`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Signup failed');
  return data;
}

export async function getMe() {
  const res = await fetch(`${API}/auth/me`, { headers: headers() });
  if (!res.ok) throw new Error('Not authorized');
  return res.json();
}

// Dashboard
export async function getDashboardStats() {
  const res = await fetch(`${API}/dashboard/stats`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to fetch stats');
  return res.json();
}

export async function getProjectProgressChart() {
  const res = await fetch(`${API}/dashboard/charts/project-progress`, { headers: headers() });
  if (!res.ok) throw new Error('Failed');
  return res.json();
}

export async function getTeamPerformanceChart(teamId) {
  const res = await fetch(`${API}/dashboard/charts/team-performance?teamId=${teamId}`, { headers: headers() });
  if (!res.ok) throw new Error('Failed');
  return res.json();
}

export async function getIndividualProductivityChart() {
  const res = await fetch(`${API}/dashboard/charts/individual-productivity`, { headers: headers() });
  if (!res.ok) throw new Error('Failed');
  return res.json();
}

// Projects
export async function getProjects() {
  const res = await fetch(`${API}/projects`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to fetch projects');
  return res.json();
}

export async function getProject(id) {
  const res = await fetch(`${API}/projects/${id}`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to fetch project');
  return res.json();
}

export async function createProject(data) {
  const res = await fetch(`${API}/projects`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(data),
  });
  const out = await res.json();
  if (!res.ok) throw new Error(out.error || 'Failed');
  return out;
}

export async function updateProject(id, data) {
  const res = await fetch(`${API}/projects/${id}`, {
    method: 'PATCH',
    headers: headers(),
    body: JSON.stringify(data),
  });
  const out = await res.json();
  if (!res.ok) throw new Error(out.error || 'Failed');
  return out;
}

export async function deleteProject(id) {
  const res = await fetch(`${API}/projects/${id}`, { method: 'DELETE', headers: headers() });
  if (!res.ok) throw new Error('Failed');
}

// Tasks
export async function getTasks(params = {}) {
  const q = new URLSearchParams(params).toString();
  const res = await fetch(`${API}/tasks${q ? `?${q}` : ''}`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to fetch tasks');
  return res.json();
}

export async function createTask(data) {
  const res = await fetch(`${API}/tasks`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(data),
  });
  const out = await res.json();
  if (!res.ok) throw new Error(out.error || 'Failed');
  return out;
}

export async function updateTask(id, data) {
  const res = await fetch(`${API}/tasks/${id}`, {
    method: 'PATCH',
    headers: headers(),
    body: JSON.stringify(data),
  });
  const out = await res.json();
  if (!res.ok) throw new Error(out.error || 'Failed');
  return out;
}

export async function deleteTask(id) {
  const res = await fetch(`${API}/tasks/${id}`, { method: 'DELETE', headers: headers() });
  if (!res.ok) throw new Error('Failed');
}

// Teams
export async function getTeams() {
  const res = await fetch(`${API}/teams`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to fetch teams');
  return res.json();
}

export async function getTeam(id) {
  const res = await fetch(`${API}/teams/${id}`, { headers: headers() });
  if (!res.ok) throw new Error('Failed');
  return res.json();
}

export async function getTeamPerformance(id) {
  const res = await fetch(`${API}/teams/${id}/performance`, { headers: headers() });
  if (!res.ok) throw new Error('Failed');
  return res.json();
}

export async function createTeam(data) {
  const res = await fetch(`${API}/teams`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(data),
  });
  const out = await res.json();
  if (!res.ok) throw new Error(out.error || 'Failed');
  return out;
}

export async function updateTeam(id, data) {
  const res = await fetch(`${API}/teams/${id}`, {
    method: 'PATCH',
    headers: headers(),
    body: JSON.stringify(data),
  });
  const out = await res.json();
  if (!res.ok) throw new Error(out.error || 'Failed');
  return out;
}

export async function deleteTeam(id) {
  const res = await fetch(`${API}/teams/${id}`, { method: 'DELETE', headers: headers() });
  if (!res.ok) throw new Error('Failed');
}

// Users (for assign dropdown)
export async function getUsers() {
  const res = await fetch(`${API}/users`, { headers: headers() });
  if (!res.ok) throw new Error('Failed');
  return res.json();
}

// Notifications
export async function getNotifications() {
  const res = await fetch(`${API}/notifications`, { headers: headers() });
  if (!res.ok) throw new Error('Failed');
  return res.json();
}

export async function markNotificationRead(id) {
  const res = await fetch(`${API}/notifications/${id}/read`, {
    method: 'PATCH',
    headers: headers(),
  });
  if (!res.ok) throw new Error('Failed');
  return res.json();
}

export async function markAllNotificationsRead() {
  const res = await fetch(`${API}/notifications/mark-all-read`, {
    method: 'POST',
    headers: headers(),
  });
  if (!res.ok) throw new Error('Failed');
  return res.json();
}

// Reports (JSON for PDF generation on client)
export async function getProjectReport(id) {
  const res = await fetch(`${API}/reports/project/${id}`, { headers: headers() });
  if (!res.ok) throw new Error('Failed');
  return res.json();
}

export async function getTeamReport(id) {
  const res = await fetch(`${API}/reports/team/${id}`, { headers: headers() });
  if (!res.ok) throw new Error('Failed');
  return res.json();
}

export async function getMyPerformanceReport() {
  const res = await fetch(`${API}/reports/individual/me`, { headers: headers() });
  if (!res.ok) throw new Error('Failed');
  return res.json();
}

export async function getMyPerformance() {
  const res = await fetch(`${API}/users/me/performance`, { headers: headers() });
  if (!res.ok) throw new Error('Failed');
  return res.json();
}

export async function getUserPerformance(userId) {
  const res = await fetch(`${API}/users/${userId}/performance`, { headers: headers() });
  if (!res.ok) throw new Error('Failed');
  return res.json();
}
