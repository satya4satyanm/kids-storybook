// Backend AI proxy helpers (prefer these over direct OpenRouter usage in production)
import { apiFetch } from './apiClient';

export async function generateStoryIdeasBackend({ theme, ageGroup, customPrompt, model }) {
  const res = await apiFetch('/ai/generate-story', { method: 'POST', body: { theme, ageGroup, customPrompt, model } });
  return res?.data || [];
}

export async function extractConceptsBackend({ storyText, model }) {
  const res = await apiFetch('/ai/extract-concepts', { method: 'POST', body: { storyText, model } });
  return res?.data || { characters: [], scenes: [], objects: [] };
}

export async function generateImagesBackend({ prompt, size, n, model }) {
  const res = await apiFetch('/ai/generate-images', { method: 'POST', body: { prompt, size, n, model } });
  return res?.data || [];
}

export default { generateStoryIdeasBackend, extractConceptsBackend, generateImagesBackend };