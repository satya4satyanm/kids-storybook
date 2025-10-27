// Generic API client wrapper
// Handles base URL, auth token injection, JSON parsing, and error normalization

const API_BASE = process.env.REACT_APP_API_BASE;

function getAuthToken() {
  return localStorage.getItem('authToken');
}

export async function apiFetch(path, { method = 'GET', headers = {}, body, raw, formData } = {}) {
  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
  const token = getAuthToken();
  const finalHeaders = { ...headers };

  if (!formData && !(body instanceof FormData)) {
    finalHeaders['Content-Type'] = finalHeaders['Content-Type'] || 'application/json';
  }
  if (token) {
    finalHeaders['Authorization'] = `Bearer ${token}`;
  }

  const options = { method, headers: finalHeaders };
  if (formData) {
    options.body = formData; // browser sets multipart boundary
  } else if (body !== undefined) {
    options.body = body instanceof FormData ? body : JSON.stringify(body);
  }

  const res = await fetch(url, options);
  if (raw) return res;

  let data = null;
  const text = await res.text();
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }

  if (!res.ok) {
    const message = data?.message || data?.error || `Request failed (${res.status})`;
    const error = new Error(message);
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
}

export function setAuthToken(token) {
  if (token) localStorage.setItem('authToken', token); else localStorage.removeItem('authToken');
}

export function clearSession() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('currentUser');
}

export default { apiFetch, setAuthToken, clearSession };