import React, { useState, useEffect } from 'react';
import { useProject } from '../contexts/ProjectContext';
import StoryPreview from './StoryPreview';

const StoriesList = () => {
  const { activeProject } = useProject();
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [previewStory, setPreviewStory] = useState(null);
  const [generatingImages, setGeneratingImages] = useState({});

  useEffect(() => {
    if (!activeProject) {
      setStories([]);
      setLoading(false);
      return;
    }

    // Stories should already be in activeProject.stories from context
    // Sort by creation date (newest first) and set
    const sortedStories = [...(activeProject.stories || [])].sort((a, b) => {
      const dateA = new Date(a.created_at || a.createdAt || 0);
      const dateB = new Date(b.created_at || b.createdAt || 0);
      return dateB - dateA; // newest first
    });
    console.log('StoriesList: Active project:', activeProject.title);
    console.log('StoriesList: Sorted stories:', sortedStories);
    setStories(sortedStories);
    setLoading(false);
  }, [activeProject, activeProject?.stories]);

  const handleGenerateImages = async (storyId) => {
    setGeneratingImages(prev => ({ ...prev, [storyId]: true }));
    // TODO: Implement image generation for story concepts
    // This would extract concepts and generate images similar to StoryCreator
    setTimeout(() => {
      setGeneratingImages(prev => ({ ...prev, [storyId]: false }));
      alert('Image generation coming soon!');
    }, 1000);
  };

  const handlePreview = (story) => {
    setPreviewStory(story);
  };

  const closePreview = () => {
    setPreviewStory(null);
  };

  if (!activeProject) {
    return (
      <div style={{
        padding: '2rem',
        textAlign: 'center',
        backgroundColor: '#f9fafb',
        border: '1px solid #e5e7eb',
        borderRadius: '0.5rem'
      }}>
        <p style={{ color: '#6b7280', fontSize: '1rem' }}>Please select or create a project first.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <p style={{ color: '#6b7280', fontSize: '1rem' }}>Loading stories...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        padding: '2rem',
        textAlign: 'center',
        backgroundColor: '#fef2f2',
        border: '1px solid #fecaca',
        borderRadius: '0.5rem'
      }}>
        <p style={{ color: '#dc2626', fontSize: '1rem' }}>{error}</p>
      </div>
    );
  }

  if (stories.length === 0) {
    return (
      <div style={{
        padding: '2rem',
        textAlign: 'center',
        backgroundColor: '#f9fafb',
        border: '1px solid #e5e7eb',
        borderRadius: '0.5rem'
      }}>
        <p style={{ color: '#6b7280', fontSize: '1rem' }}>
          No stories generated yet. Go to the Generate tab to create your first story!
        </p>
      </div>
    );
  }

  return (
    <div style={{ padding: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#111827' }}>
          Stories for "{activeProject.title}"
        </h2>
        <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
          {stories.length} {stories.length === 1 ? 'story' : 'stories'}
        </span>
      </div>

      <div style={{ display: 'grid', gap: '1rem' }}>
        {stories.map((story) => (
          <div
            key={story.id}
            style={{
              padding: '1.5rem',
              border: '1px solid #e5e7eb',
              borderRadius: '0.5rem',
              backgroundColor: '#ffffff',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
              transition: 'box-shadow 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)'}
            onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 1px 3px 0 rgba(0, 0, 0, 0.1)'}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827' }}>{story.title}</h3>
              <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                {new Date(story.created_at || story.createdAt).toLocaleDateString()}
              </span>
            </div>
            
            {story.theme && (
              <div style={{ marginBottom: '0.5rem' }}>
                <span style={{
                  display: 'inline-block',
                  padding: '0.25rem 0.5rem',
                  fontSize: '0.75rem',
                  fontWeight: '500',
                  backgroundColor: '#dbeafe',
                  color: '#1e40af',
                  borderRadius: '0.25rem'
                }}>
                  {story.theme}
                </span>
                {story.age_group && (
                  <span style={{
                    display: 'inline-block',
                    marginLeft: '0.5rem',
                    padding: '0.25rem 0.5rem',
                    fontSize: '0.75rem',
                    fontWeight: '500',
                    backgroundColor: '#d1fae5',
                    color: '#065f46',
                    borderRadius: '0.25rem'
                  }}>
                    Ages {story.age_group || story.ageGroup}
                  </span>
                )}
              </div>
            )}

            {story.content && (
              <p style={{
                fontSize: '0.875rem',
                color: '#4b5563',
                marginTop: '0.5rem',
                overflow: 'hidden',
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical'
              }}>
                {story.content.substring(0, 200)}...
              </p>
            )}

            <div className="mt-3 flex gap-2" style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
              <button 
                onClick={() => handleGenerateImages(story.id)}
                disabled={generatingImages[story.id]}
                style={{
                  padding: '0.5rem 1rem',
                  fontSize: '0.875rem',
                  backgroundColor: generatingImages[story.id] ? '#9ca3af' : '#9333ea',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: generatingImages[story.id] ? 'not-allowed' : 'pointer',
                  fontWeight: '500',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => {
                  if (!generatingImages[story.id]) {
                    e.currentTarget.style.backgroundColor = '#7e22ce';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!generatingImages[story.id]) {
                    e.currentTarget.style.backgroundColor = '#9333ea';
                  }
                }}
              >
                {generatingImages[story.id] ? 'Generating...' : '🖼️ Generate Images'}
              </button>
              <button 
                onClick={() => handlePreview(story)}
                style={{
                  padding: '0.5rem 1rem',
                  fontSize: '0.875rem',
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontWeight: '500',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
              >
                👁️ Preview
              </button>
              <button 
                style={{
                  padding: '0.5rem 1rem',
                  fontSize: '0.875rem',
                  backgroundColor: '#10b981',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontWeight: '500',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#059669'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#10b981'}
              >
                📤 Export
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Story Preview Modal */}
      {previewStory && (
        <StoryPreview 
          story={previewStory} 
          onClose={closePreview}
          projectId={activeProject.id}
        />
      )}
    </div>
  );
};

export default StoriesList;
