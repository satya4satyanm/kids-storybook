import { apiFetch } from './apiClient';

export async function listProjects() {
  const res = await apiFetch('/projects', { method: 'GET' });
  return res?.data || [];
}

export async function getProject(id) {
  const res = await apiFetch(`/projects/${id}`, { method: 'GET' });
  return res?.data;
}

export async function createProject(data) {
  const res = await apiFetch('/projects', { method: 'POST', body: data });
  return res?.data; // {id}
}

export async function updateProjectRemote(id, updates) {
  await apiFetch(`/projects/${id}`, { method: 'PUT', body: updates });
}

export async function deleteProjectRemote(id) {
  await apiFetch(`/projects/${id}`, { method: 'DELETE' });
}

export default { listProjects, getProject, createProject, updateProjectRemote, deleteProjectRemote };