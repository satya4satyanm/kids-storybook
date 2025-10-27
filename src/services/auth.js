import { apiFetch, setAuthToken, clearSession } from './apiClient';

export async function register({ username, email, password }) {
  return apiFetch('/auth/register', { method: 'POST', body: { username, email, password } });
}

export async function login({ username, password }) {
  const data = await apiFetch('/auth/login', { method: 'POST', body: { username, password } });
  if (data?.data?.token) {
    setAuthToken(data.data.token);
    localStorage.setItem('currentUser', JSON.stringify(data.data.user));
  }
  return data?.data;
}

export async function verify() {
  try {
    const data = await apiFetch('/auth/verify', { method: 'POST' });
    if (data?.data?.user) {
      localStorage.setItem('currentUser', JSON.stringify(data.data.user));
      return data.data.user;
    }
    return null;
  } catch (e) {
    return null;
  }
}

export async function logout() {
  try { await apiFetch('/auth/logout', { method: 'POST' }); } catch (_) { /* ignore */ }
  clearSession();
}

export function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem('currentUser')); } catch { return null; }
}

export default { register, login, logout, verify, getCurrentUser };