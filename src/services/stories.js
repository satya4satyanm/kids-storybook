import { apiFetch } from './apiClient';

export async function listStories(projectId) {
  const res = await apiFetch(`/stories?projectId=${encodeURIComponent(projectId)}`);
  return res?.data || [];
}

export async function getStory(id) {
  const res = await apiFetch(`/stories/${id}`);
  return res?.data;
}

export async function createStory(data) {
  const res = await apiFetch('/stories', { method: 'POST', body: data });
  return res?.data; // {id}
}

export async function updateStoryRemote(id, updates) {
  await apiFetch(`/stories/${id}`, { method: 'PUT', body: updates });
}

export async function deleteStoryRemote(id) {
  await apiFetch(`/stories/${id}`, { method: 'DELETE' });
}

export default { listStories, getStory, createStory, updateStoryRemote, deleteStoryRemote };