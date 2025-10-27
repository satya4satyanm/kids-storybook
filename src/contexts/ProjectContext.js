// Project Context for managing workspace state
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
// Backend integration layer replacing previous localStorage-only model
import { listProjects, getProject, createProject as createProjectRemote, updateProjectRemote, deleteProjectRemote } from '../services/projects';
import { listStories, createStory as createStoryRemote, updateStoryRemote } from '../services/stories';
import { listAssets as listAssetsRemote, uploadAsset as uploadAssetRemote, deleteAssetRemote } from '../services/assets';
import { generateStoryIdeasBackend, extractConceptsBackend, generateImagesBackend } from '../services/aiBackend';

const ProjectContext = createContext();

export const useProject = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within ProjectProvider');
  }
  return context;
};

export const ProjectProvider = ({ children }) => {
  const [projects, setProjects] = useState([]);            // Array of project summaries
  const [activeProject, setActiveProject] = useState(null); // Full project detail with stories etc
  const [assets, setAssets] = useState([]);                 // Active project asset list
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [syncing, setSyncing] = useState(false);            // For debounced updates

  const cacheKey = 'kids-storybook-cache-projects-v1';
  const activeKey = 'kids-storybook-cache-active-project-v1';

  // Initial load: attempt backend fetch; fall back to cache
  useEffect(() => {
    (async () => {
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          try { setProjects(JSON.parse(cached)); } catch { /* ignore */ }
        }
        const remote = await listProjects();
        setProjects(remote);
        localStorage.setItem(cacheKey, JSON.stringify(remote));
        const storedActive = localStorage.getItem(activeKey);
        if (storedActive) {
          const parsed = JSON.parse(storedActive);
          // Refresh project detail if still exists remotely
          if (remote.find(p => p.id === parsed.id)) {
            try {
              const fresh = await getProject(parsed.id);
              setActiveProject(fresh);
              localStorage.setItem(activeKey, JSON.stringify(fresh));
              await refreshAssets(parsed.id);
            } catch { setActiveProject(parsed); }
          }
        }
      } catch (e) {
        console.warn('Backend unavailable, using cached projects only', e);
        setError('Offline: using local cache');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Persist cache on updates
  useEffect(() => {
    if (!loading) {
      localStorage.setItem(cacheKey, JSON.stringify(projects));
    }
  }, [projects, loading]);

  useEffect(() => {
    if (activeProject) {
      localStorage.setItem(activeKey, JSON.stringify(activeProject));
      refreshAssets(activeProject.id);
    }
  }, [activeProject]);

  const refreshProjectDetail = useCallback(async (id) => {
    try {
      const full = await getProject(id);
      setActiveProject(full);
      localStorage.setItem(activeKey, JSON.stringify(full));
      return full;
    } catch (e) {
      setError(`Failed to load project ${id}`);
      return null;
    }
  }, []);

  const refreshAssets = useCallback(async (projectId) => {
    try {
      const list = await listAssetsRemote(projectId);
      setAssets(list);
    } catch (e) {
      console.warn('Failed to load assets', e);
      setAssets([]);
    }
  }, []);

  // const setupExtensionListeners = () => {
  //   (deprecated) – Chrome extension feature removed
  // };

  const createProject = async (projectData) => {
    try {
      const created = await createProjectRemote({
        title: projectData.title,
        description: projectData.description,
        targetAge: projectData.targetAge,
        readingLevel: projectData.readingLevel,
        status: 'draft'
      });
      // created = {id}
      await refreshProjectList();
      if (created?.id) await refreshProjectDetail(created.id);
      return created;
    } catch (e) {
      // fallback local
      console.warn('Backend create failed – falling back to local cache', e);
      const local = {
        id: generateUUID(),
        title: projectData.title,
        description: projectData.description || '',
        status: 'offline-draft',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        offline: true
      };
      setProjects(p => [...p, local]);
      setActiveProject(local);
      return local;
    }
  };

  const refreshProjectList = useCallback(async () => {
    try {
      const remote = await listProjects();
      setProjects(remote);
      localStorage.setItem(cacheKey, JSON.stringify(remote));
    } catch (e) {
      console.warn('Failed to refresh project list', e);
    }
  }, []);

  const updateProject = async (projectId, updates) => {
    setProjects(prev => prev.map(p => p.id === projectId ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p));
    if (activeProject?.id === projectId) {
      setActiveProject(a => a ? { ...a, ...updates, updatedAt: new Date().toISOString() } : a);
    }
    try {
      await updateProjectRemote(projectId, updates);
    } catch (e) {
      console.warn('Project update failed, will stay pending until back online', e);
    }
  };

  const deleteProject = async (projectId) => {
    setProjects(prev => prev.filter(p => p.id !== projectId));
    if (activeProject?.id === projectId) setActiveProject(null);
    try { await deleteProjectRemote(projectId); } catch (e) { console.warn('Delete failed (offline?)', e); }
  };

  const addAsset = async (file, meta = {}) => {
    if (!activeProject || !file) return;
    try {
      const uploaded = await uploadAssetRemote({ projectId: activeProject.id, file, source: meta.source || 'upload' });
      await refreshAssets(activeProject.id);
      return uploaded;
    } catch (e) {
      console.warn('Asset upload failed', e);
      const offlineAsset = {
        id: generateUUID(),
        filename: file.name,
        mime_type: file.type,
        offline: true,
        created_at: new Date().toISOString()
      };
      setAssets(a => [offlineAsset, ...a]);
      return offlineAsset;
    }
  };

  const updateAsset = (assetId, updates) => {
    setAssets(a => a.map(asset => asset.id === assetId ? { ...asset, ...updates } : asset));
    // Backend has no asset update currently; would implement if added.
  };

  const deleteAsset = async (assetId) => {
    setAssets(a => a.filter(x => x.id !== assetId));
    try { await deleteAssetRemote(assetId); } catch (e) { console.warn('Asset delete failed (offline?)', e); }
  };

  const addChapter = (chapterData) => {
    if (!activeProject) return;

    const newChapter = {
      id: generateUUID(),
      title: chapterData.title || `Chapter ${activeProject.content.chapters.length + 1}`,
      text: chapterData.text || '',
      images: [],
      version: 1,
      createdAt: new Date().toISOString(),
      lastEditedAt: new Date().toISOString(),
      lastEditedBy: 'current-user'
    };

    const updatedProject = {
      ...activeProject,
      content: {
        ...activeProject.content,
        chapters: [...activeProject.content.chapters, newChapter]
      }
    };

    updateProject(activeProject.id, updatedProject);
    return newChapter;
  };

  const updateChapter = (chapterId, updates) => {
    if (!activeProject) return;

    const updatedChapters = activeProject.content.chapters.map(ch =>
      ch.id === chapterId
        ? { 
            ...ch, 
            ...updates, 
            version: ch.version + 1,
            lastEditedAt: new Date().toISOString() 
          }
        : ch
    );

    updateProject(activeProject.id, {
      content: {
        ...activeProject.content,
        chapters: updatedChapters
      }
    });
  };

  // ---- Story Management ----
  const addStory = async (storyData) => {
    if (!activeProject) return null;
    try {
      const created = await createStoryRemote({
        projectId: activeProject.id,
        title: storyData.title,
        theme: storyData.theme,
        ageGroup: storyData.ageGroup,
        content: storyData.content,
        outline: storyData.outline,
        layout: storyData.layout || { type: 'single-page' }
      });
      // Fetch full story detail (backend returns id only). We'll store minimal for now.
      const newStory = {
        id: created?.id || generateUUID(),
        ...storyData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setActiveProject(p => p ? { ...p, stories: [...(p.stories || []), newStory] } : p);
      return newStory;
    } catch (e) {
      console.warn('Story create failed – offline fallback', e);
      const offlineStory = {
        id: generateUUID(),
        ...storyData,
        offline: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setActiveProject(p => p ? { ...p, stories: [...(p.stories || []), offlineStory] } : p);
      return offlineStory;
    }
  };

  const updateStory = async (storyId, updates) => {
    if (!activeProject) return;
    setActiveProject(p => p ? { ...p, stories: (p.stories || []).map(s => s.id === storyId ? { ...s, ...updates, updatedAt: new Date().toISOString() } : s) } : p);
    try {
      await updateStoryRemote(storyId, updates);
    } catch (e) {
      console.warn('Story update failed (offline?)', e);
    }
  };

  const setStoryConcepts = (storyId, concepts) => {
    updateStory(storyId, { concepts });
  };

  const addStoryImages = (storyId, conceptType, conceptId, images) => {
    if (!activeProject) return;
    const story = (activeProject.stories || []).find(s => s.id === storyId);
    if (!story) return;
    const storyImages = { ...story.images };
    if (!storyImages[conceptType]) storyImages[conceptType] = {};
    storyImages[conceptType][conceptId] = images;
    updateStory(storyId, { images: storyImages });
  };

  const selectStoryImage = (storyId, conceptType, conceptId, imageUrl) => {
    if (!activeProject) return;
    const story = (activeProject.stories || []).find(s => s.id === storyId);
    if (!story) return;
    const selectedImages = { ...story.selectedImages };
    if (!selectedImages[conceptType]) selectedImages[conceptType] = {};
    selectedImages[conceptType][conceptId] = imageUrl;
    updateStory(storyId, { selectedImages });
  };

  const value = {
    projects,
    activeProject,
    assets,
    loading,
    error,
    syncing,
    // project ops
    createProject,
    updateProject,
    deleteProject,
    setActiveProject: async (proj) => {
      if (!proj) { setActiveProject(null); return; }
      // If we only have summary, refresh full detail
      if (!proj.stories) await refreshProjectDetail(proj.id);
      else setActiveProject(proj);
    },
    // asset ops
    addAsset,
    updateAsset,
    deleteAsset,
    // chapter ops (remain client-side only for now)
    addChapter,
    updateChapter,
    // story ops
    addStory,
    updateStory,
    setStoryConcepts,
    addStoryImages,
    selectStoryImage,
    // AI proxy helpers (exposed optionally)
    ai: {
      generateStoryIdeas: generateStoryIdeasBackend,
      extractConcepts: extractConceptsBackend,
      generateImages: generateImagesBackend
    }
  };

  return (
    <ProjectContext.Provider value={value}>
      {children}
    </ProjectContext.Provider>
  );
};

// Utility function
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}
