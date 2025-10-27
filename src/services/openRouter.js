/**
 * OpenRouter API Client
 * Provides helper functions for text and image generation via OpenRouter.
 *
 * SECURITY NOTE:
 *  - Calling OpenRouter directly from the browser will expose your API key to users.
 *  - For production, proxy these requests through a lightweight backend and keep the key server-side.
 *  - This client reads the key from REACT_APP_OPENROUTER_API_KEY for development convenience only.
 */

const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';

function getApiKey(explicitKey) {
  const key = explicitKey || process.env.REACT_APP_OPENROUTER_API_KEY;
  if (!key) {
    throw new Error('Missing OpenRouter API key. Set REACT_APP_OPENROUTER_API_KEY in .env or pass explicitly.');
  }
  return key;
}

/**
 * Generate structured story ideas (title, summary, outline) from a theme & age group.
 * Uses chat completion style models.
 * @param {Object} params
 * @param {string} params.theme
 * @param {string} params.ageGroup
 * @param {string} [params.customPrompt]
 * @param {string} [params.model] - OpenRouter model (e.g. 'deepseek/deepseek-chat-v3.1:free')
 * @param {string} [params.apiKey]
 */
export async function generateStoryIdeas({ theme, ageGroup, customPrompt, model = 'deepseek/deepseek-chat-v3.1:free', apiKey }) {
  const key = getApiKey(apiKey);
  const system = 'You are an assistant that generates concise, age-appropriate children\'s story concepts. Provide JSON only.';
  const user = `Generate 3 story ideas for theme "${theme}" for ages ${ageGroup}. ${customPrompt ? 'Incorporate: ' + customPrompt : ''} Return JSON array with objects {title, summary, outline: [..4 steps..]}. Keep ideas uplifting and educational.`;

  const res = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${key}`,
      'HTTP-Referer': window.location.origin,
      'X-Title': 'Storybook AI'
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user }
      ],
      temperature: 0.8,
      response_format: { type: 'json_object' }
    })
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenRouter error ${res.status}: ${text}`);
  }
  const data = await res.json();
  let content = data?.choices?.[0]?.message?.content || '';
  try {
    const jsonStart = content.indexOf('{');
    if (jsonStart > 0) content = content.slice(jsonStart);
    const parsed = JSON.parse(content);
    if (Array.isArray(parsed)) return parsed;
    if (Array.isArray(parsed.ideas)) return parsed.ideas;
    const firstArray = Object.values(parsed).find(v => Array.isArray(v));
    return firstArray || [];
  } catch (e) {
    console.warn('Failed to parse story ideas JSON', e, content);
    return [];
  }
}

/**
 * Generate image(s) based on a prompt.
 * @param {Object} params
 * @param {string} params.prompt
 * @param {string} [params.size]
 * @param {number} [params.n]
 * @param {string} [params.model]
 * @param {string} [params.apiKey]
 */
export async function generateImages({ prompt, size = '512x512', n = 1, model = 'openai/gpt-image-1', apiKey }) {
  const key = getApiKey(apiKey);
  const res = await fetch(`${OPENROUTER_BASE_URL}/images`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${key}`,
      'HTTP-Referer': window.location.origin,
      'X-Title': 'Storybook AI'
    },
    body: JSON.stringify({
      model,
      prompt,
      size,
      n
    })
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenRouter image error ${res.status}: ${text}`);
  }
  const data = await res.json();
  const items = (data?.data || []).map(item => {
    if (item.url) return { url: item.url };
    if (item.b64_json) return { url: `data:image/png;base64,${item.b64_json}` };
    return item;
  });
  return items;
}

export async function streamChat({ messages, model = 'openai/gpt-4o-mini', apiKey, onToken }) {
  const key = getApiKey(apiKey);
  const res = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${key}`,
      'HTTP-Referer': window.location.origin,
      'X-Title': 'Storybook AI'
    },
    body: JSON.stringify({ model, messages, stream: true })
  });
  if (!res.ok || !res.body) throw new Error('Streaming request failed');
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let done = false;
  while (!done) {
    const { value, done: d } = await reader.read();
    done = d;
    if (value) {
      const chunk = decoder.decode(value);
      chunk.split('\n').forEach(line => {
        if (!line.startsWith('data:')) return;
        const payload = line.replace('data:','').trim();
        if (payload === '[DONE]') return;
        try {
          const json = JSON.parse(payload);
          const token = json?.choices?.[0]?.delta?.content;
          if (token && onToken) onToken(token);
        } catch (e) { /* ignore */ }
      });
    }
  }
}

/**
 * Extract key story concepts (characters, scenes, objects) from story text.
 * @param {string} storyText
 * @param {object} opts
 * @param {string} [opts.model]
 */
export async function extractStoryConcepts(storyText, { model = 'openai/gpt-4o-mini', apiKey } = {}) {
  const key = getApiKey(apiKey);
  const system = 'You extract structured concepts from children\'s stories. Return compact JSON ONLY.';
  const user = `Analyze the following story and extract:
  - characters (id, name, role, description, traits[])
  - scenes (id, title, setting, momentDescription)
  - objects (id, name, significance)
Return JSON: {characters:[], scenes:[], objects:[]}.
Story:\n${storyText.substring(0, 8000)}`; // limit size

  const res = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${key}`,
      'HTTP-Referer': window.location.origin,
      'X-Title': 'Storybook AI'
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user }
      ],
      temperature: 0.2,
      response_format: { type: 'json_object' }
    })
  });
  if (!res.ok) throw new Error('Concept extraction failed');
  const data = await res.json();
  let content = data?.choices?.[0]?.message?.content || '{}';
  try {
    const parsed = JSON.parse(content);
    return {
      characters: Array.isArray(parsed.characters) ? parsed.characters : [],
      scenes: Array.isArray(parsed.scenes) ? parsed.scenes : [],
      objects: Array.isArray(parsed.objects) ? parsed.objects : []
    };
  } catch (e) {
    console.warn('Failed to parse concepts JSON', content);
    return { characters: [], scenes: [], objects: [] };
  }
}

export default {
  generateStoryIdeas,
  generateImages,
  streamChat,
  extractStoryConcepts
};
