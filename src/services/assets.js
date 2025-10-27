import { apiFetch } from './apiClient';

export async function listAssets(projectId) {
  const res = await apiFetch(`/assets?projectId=${encodeURIComponent(projectId)}`);
  return res?.data || [];
}

export async function getAsset(id) {
  const res = await apiFetch(`/assets/${id}`);
  return res?.data;
}

export async function uploadAsset({ projectId, file, source = 'upload' }) {
  const formData = new FormData();
  formData.append('projectId', projectId);
  formData.append('file', file);
  formData.append('source', source);
  const res = await apiFetch('/assets/upload', { method: 'POST', formData });
  return res?.data;
}

export async function deleteAssetRemote(id) {
  await apiFetch(`/assets/${id}`, { method: 'DELETE' });
}

export default { listAssets, getAsset, uploadAsset, deleteAssetRemote };