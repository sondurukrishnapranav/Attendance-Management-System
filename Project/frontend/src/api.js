// FORCE port 5000 to prevent hitting the frontend dev server by mistake
const API_BASE_URL = 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

// Robust response handler that logs exactly what went wrong
const handleResponse = async (res) => {
  const contentType = res.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || `API Error: ${res.status}`);
    return data;
  } else {
    // If we get text/html instead of JSON, it's a server configuration error (wrong port/path)
    const text = await res.text();
    console.error(`API Error (${res.url}): Expected JSON, got ${contentType}`);
    throw new Error(`Connection Error: Server returned ${contentType} instead of JSON. Ensure Backend is running on port 5000.`);
  }
};

export const api = {
  // --- AUTH ---
  login: async (data) => {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  register: async (data) => {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  getMe: async () => {
    const res = await fetch(`${API_BASE_URL}/auth/me`, { headers: getHeaders() });
    return handleResponse(res);
  },

  // --- EMPLOYEE ---
  checkIn: async () => {
    const res = await fetch(`${API_BASE_URL}/attendance/checkin`, { method: 'POST', headers: getHeaders() });
    return handleResponse(res);
  },
  checkOut: async () => {
    const res = await fetch(`${API_BASE_URL}/attendance/checkout`, { method: 'POST', headers: getHeaders() });
    return handleResponse(res);
  },
  getMyHistory: async () => {
    const res = await fetch(`${API_BASE_URL}/attendance/my-history`, { headers: getHeaders() });
    return handleResponse(res);
  },
  getEmployeeStats: async () => {
    const res = await fetch(`${API_BASE_URL}/attendance/dashboard/employee`, { headers: getHeaders() });
    return handleResponse(res);
  },

  // --- MANAGER ---
  getAllAttendance: async () => {
    const res = await fetch(`${API_BASE_URL}/attendance/all`, { headers: getHeaders() });
    return handleResponse(res);
  },
  getAllUsers: async () => {
    const res = await fetch(`${API_BASE_URL}/manager/users`, { headers: getHeaders() });
    return handleResponse(res);
  },
  deleteUser: async (id) => {
    const res = await fetch(`${API_BASE_URL}/manager/users/${id}`, { method: 'DELETE', headers: getHeaders() });
    return handleResponse(res);
  },
  updateUserRole: async (id, role) => {
    const res = await fetch(`${API_BASE_URL}/manager/users/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ role })
    });
    return handleResponse(res);
  },
  manualAttendance: async (data) => {
    const res = await fetch(`${API_BASE_URL}/manager/attendance`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  }
};