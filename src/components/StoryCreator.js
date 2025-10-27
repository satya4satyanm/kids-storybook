import React, { useState, useMemo } from 'react';
import { useProject } from '../contexts/ProjectContext';
import LayoutSelector from './LayoutSelector';

// StoryCreator: end-to-end flow for AI draft -> edit -> concept extraction -> image suggestions -> layout
const StoryCreator = () => {
  const { activeProject, addStory, updateStory, setStoryConcepts, addStoryImages, selectStoryImage } = useProject();
  const [draftStoryId, setDraftStoryId] = useState(null);
  const [theme, setTheme] = useState('adventure');
  const [ageGroup, setAgeGroup] = useState('6-8');
  const [customPrompt, setCustomPrompt] = useState('');
  const [model, setModel] = useState('openai/gpt-4o-mini');
  const [outline, setOutline] = useState([]);
  const [content, setContent] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const [concepts, setConcepts] = useState(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);
  const [imageGenStatus, setImageGenStatus] = useState({});
  const [updateToast, setUpdateToast] = useState(null);

  const disabled = !activeProject;

  // Use backend /stories API for story generation
  const { createStory } = require('../services/stories');
  const createDraft = async () => {
    setStatus('generating');
    setError(null);
    try {
      const storyRes = await createStory({
        projectId: activeProject.id,
        title: customPrompt ? customPrompt.slice(0, 40) : 'Untitled Story',
        theme,
        ageGroup,
        prompt: customPrompt || `Write a children's story about ${theme} for ages ${ageGroup}.`,
        outline: [],
        layout: { type: 'single-page' }
      });
      setDraftStoryId(storyRes.id);
      setContent(storyRes.content);
      setOriginalContent(storyRes.content);
      setOutline([]);
      setStatus('draft');
    } catch (e) {
      setError(e.message);
      setStatus('error');
    }
  };

  const saveEdits = () => {
    if (!draftStoryId) return;
    updateStory(draftStoryId, { content, outline });
  };

  const handleUpdateStory = async () => {
    if (!draftStoryId) return;
    try {
      await updateStory(draftStoryId, { content });
      setOriginalContent(content);
      setUpdateToast('Story updated successfully!');
      setTimeout(() => setUpdateToast(null), 3000);
    } catch (e) {
      setUpdateToast('Update failed: ' + e.message);
      setTimeout(() => setUpdateToast(null), 3000);
    }
  };

  const isContentChanged = content !== originalContent;

  const runConceptExtraction = async () => {
    if (!draftStoryId) return;
    setStatus('extracting');
    setError(null);
    try {
      let result = { characters: [], scenes: [], objects: [] };
      try {
        if (projectContext?.ai?.extractConcepts) {
          result = await projectContext.ai.extractConcepts({ storyText: content, model });
        }
      } catch (e) {
        throw e;
      }
      setConcepts(result);
      setStoryConcepts(draftStoryId, result);
      setStatus('concepts');
    } catch (e) {
      setError('Concept extraction failed: ' + e.message);
      setStatus('error');
    }
  };

  const genImagesForConcept = async (type, concept) => {
    if (!draftStoryId) return;
    const key = `${type}:${concept.id || concept.name}`;
    setImageGenStatus(s => ({ ...s, [key]: 'generating' }));
    try {
      const prompt = buildImagePrompt(type, concept, theme, ageGroup);
      let images = [];
      try {
        if (projectContext?.ai?.generateImages) {
          images = await projectContext.ai.generateImages({ prompt, n: 2, size: '512x512' });
        }
      } catch (e) { console.warn('Image generation failed', e); }
      addStoryImages(draftStoryId, type + 's', concept.id || concept.name, images);
      setImageGenStatus(s => ({ ...s, [key]: 'done' }));
    } catch (e) {
      setImageGenStatus(s => ({ ...s, [key]: 'error' }));
    }
  };

  const selectImage = (type, concept, url) => {
    if (!draftStoryId) return;
    selectStoryImage(draftStoryId, type + 's', concept.id || concept.name, url);
  };

  const currentStory = useMemo(() => {
    if (!activeProject || !draftStoryId) return null;
    return (activeProject.stories || []).find(s => s.id === draftStoryId) || null;
  }, [activeProject, draftStoryId]);

  const buildImagePrompt = (type, concept, storyTheme, ages) => {
    if (type === 'character') {
      return `Children's book character illustration of ${concept.name || 'a character'}: ${concept.description || concept.role || ''}. Friendly style, vibrant colors, theme ${storyTheme}, ages ${ages}.`;
    }
    if (type === 'scene') {
      return `Children's book scene: ${concept.setting || concept.title} - ${concept.momentDescription || ''}. Warm, whimsical style, theme ${storyTheme}, ages ${ages}.`;
    }
    return `Children's book object: ${concept.name} (${concept.significance || 'important to story'}). Simple, appealing vector style.`;
  };

  return (
    <div className="story-creator space-y-6">
      <div className="p-4 border rounded bg-white">
        <h2 className="text-2xl font-bold mb-2">AI Story Creator</h2>
        {disabled && <p className="text-sm text-red-500">Select or create a project first.</p>}
        <div className="grid md:grid-cols-4 gap-4 mt-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Theme</label>
            <select value={theme} onChange={e => setTheme(e.target.value)} className="w-full p-2 border rounded">
              <option value="adventure">Adventure</option>
              <option value="fantasy">Fantasy</option>
              <option value="friendship">Friendship</option>
              <option value="educational">Educational</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Age Group</label>
            <select value={ageGroup} onChange={e => setAgeGroup(e.target.value)} className="w-full p-2 border rounded">
              <option value="3-5">3-5</option>
              <option value="6-8">6-8</option>
              <option value="9-12">9-12</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Model</label>
            <select value={model} onChange={e => setModel(e.target.value)} className="w-full p-2 border rounded">
              <option value="deepseek/deepseek-chat-v3.1:free">deepseek/deepseek-chat-v3.1:free</option>
            </select>
          </div>
          <div className="flex items-end">
            <button disabled={status==='generating' || disabled} onClick={createDraft} className="w-full bg-deepseablue text-white py-2 rounded disabled:bg-gray-400">
              {status==='generating' ? 'Generating...' : draftStoryId ? 'Regenerate Draft' : 'Generate Draft'}
            </button>
          </div>
        </div>
        <textarea placeholder="Optional extra instructions (style, lesson, etc.)" value={customPrompt} onChange={e=>setCustomPrompt(e.target.value)} className="w-full mt-3 p-2 border rounded h-20" />
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      </div>

      {draftStoryId && (
        <div className="p-4 border rounded bg-white space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Story Draft</h3>
            <div className="space-x-2">
              <button onClick={runConceptExtraction} disabled={status==='extracting'} className="px-3 py-1 bg-purple-600 text-white rounded text-sm disabled:bg-gray-400">
                {status==='extracting' ? 'Extracting...' : concepts ? 'Re-extract Concepts' : 'Extract Concepts'}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Story Content</label>
            <textarea value={content} onChange={e=>setContent(e.target.value)} className="w-full p-2 border rounded h-56" />
            <div className="mt-3 flex justify-end items-center gap-3">
              {updateToast && <span className={`text-sm ${updateToast.includes('failed') ? 'text-red-600' : 'text-green-600'}`}>{updateToast}</span>}
              <button onClick={handleUpdateStory} disabled={!isContentChanged} className="px-4 py-2 bg-green-600 text-white rounded text-sm disabled:bg-gray-400 disabled:cursor-not-allowed">Update Story</button>
            </div>
            </div>
          </div>
      )}

      {concepts && (
        <div className="p-4 border rounded bg-white space-y-6">
          <h3 className="text-xl font-semibold">Concepts & Image Suggestions</h3>
          {['characters','scenes','objects'].map(group => (
            <div key={group}>
              <h4 className="font-bold capitalize mb-2">{group}</h4>
              <div className="space-y-3">
                {(concepts[group] || []).map(c => {
                  const key = `${group.slice(0,-1)}:${c.id || c.name}`;
                  const statusKey = imageGenStatus[key];
                  const conceptTypePlural = group; // characters|scenes|objects
                  const conceptId = c.id || c.name;
                  const imageEntries = currentStory?.images?.[conceptTypePlural]?.[conceptId] || [];
                  const selectedUrl = currentStory?.selectedImages?.[conceptTypePlural]?.[conceptId];
                  return (
                    <div key={key} className="border rounded p-3">
                      <div className="flex justify-between items-center">
                        <div className="text-sm font-semibold">{c.name || c.title}</div>
                        <button onClick={()=>genImagesForConcept(group.slice(0,-1), c)} disabled={statusKey==='generating'} className="text-xs px-2 py-1 bg-blue-600 text-white rounded">
                          {statusKey==='generating' ? 'Generating...' : 'Generate Images'}
                        </button>
                      </div>
                      <p className="text-xs text-gray-600 mt-1 line-clamp-3">{c.description || c.momentDescription || c.setting || c.role || c.significance}</p>
                      {imageEntries.length > 0 && (
                        <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2">
                          {imageEntries.map((img, idx) => {
                            const isSelected = selectedUrl === img.url;
                            return (
                              <div key={idx} className={`relative group border rounded overflow-hidden cursor-pointer ${isSelected ? 'ring-2 ring-purple-600' : 'hover:ring-2 hover:ring-blue-400'}`} onClick={() => selectImage(group.slice(0,-1), c, img.url)}>
                                <img src={img.url} alt={c.name || c.title} className="w-full h-24 object-cover" />
                                {isSelected && (
                                  <div className="absolute inset-0 bg-purple-600/50 flex items-center justify-center text-white text-xs font-bold">Selected</div>
                                )}
                                <div className="absolute top-1 right-1 text-[10px] bg-black/60 text-white px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition">{idx+1}</div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                      {statusKey==='done' && imageEntries.length === 0 && (
                        <p className="text-xs text-amber-600 mt-2">Images generated but not loaded yet. Try re-opening the story.</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="pt-4 border-t">
            <LayoutSelector storyId={draftStoryId} />
          </div>
        </div>
      )}
    </div>
  );
};

export default StoryCreator;
