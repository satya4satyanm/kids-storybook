import React, { useState } from 'react';
import { useProject } from '../contexts/ProjectContext';

const StoryPreview = ({ story, onClose, projectId }) => {
  const { updateStory, addChapter } = useProject();
  const [selectedLayout, setSelectedLayout] = useState(story.layout_type || 'single-page');
  const [insertingToProject, setInsertingToProject] = useState(false);
  const [message, setMessage] = useState(null);

  console.log('StoryPreview - Full story object:', story);
  console.log('StoryPreview - story.content:', story.content);
  console.log('StoryPreview - story keys:', Object.keys(story));

  const layouts = [
    { id: 'single-page', name: 'Single Page', description: 'All content on one page' },
    { id: 'multi-page', name: 'Multi Page', description: 'Content split across pages' },
    { id: 'book', name: 'Book Layout', description: 'Traditional book format' },
    { id: 'comic', name: 'Comic Style', description: 'Panel-based layout' },
  ];

  const handleApplyLayout = async () => {
    try {
      await updateStory(story.id, { 
        layout: { type: selectedLayout },
        layout_type: selectedLayout 
      });
      setMessage({ type: 'success', text: 'Layout applied successfully!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (e) {
      setMessage({ type: 'error', text: 'Failed to apply layout' });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleInsertToProject = async () => {
    setInsertingToProject(true);
    try {
      // Add story content as a new chapter to the project
      await addChapter({
        title: story.title,
        text: story.content,
        images: [] // TODO: Add story images if available
      });
      setMessage({ type: 'success', text: 'Story inserted to project successfully!' });
      setTimeout(() => {
        setMessage(null);
        onClose();
      }, 2000);
    } catch (e) {
      setMessage({ type: 'error', text: 'Failed to insert story to project' });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setInsertingToProject(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '1rem'
    }}>
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '0.5rem',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
        maxWidth: '56rem',
        width: '100%',
        maxHeight: '90vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Header */}
        <div style={{
          padding: '1.5rem',
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', marginBottom: '0.5rem' }}>
              {story.title}
            </h2>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {story.theme && (
                <span style={{
                  padding: '0.25rem 0.5rem',
                  fontSize: '0.75rem',
                  backgroundColor: '#dbeafe',
                  color: '#1e40af',
                  borderRadius: '0.25rem'
                }}>
                  {story.theme}
                </span>
              )}
              {story.age_group && (
                <span style={{
                  padding: '0.25rem 0.5rem',
                  fontSize: '0.75rem',
                  backgroundColor: '#d1fae5',
                  color: '#065f46',
                  borderRadius: '0.25rem'
                }}>
                  Ages {story.age_group || story.ageGroup}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              color: '#9ca3af',
              fontSize: '2rem',
              lineHeight: 1,
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              padding: '0.5rem'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#4b5563'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#9ca3af'}
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '1.5rem'
        }}>
          {/* Story Content */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.75rem', color: '#111827' }}>
              Story Content
            </h3>
            <div style={{
              backgroundColor: '#f9fafb',
              padding: '1rem',
              borderRadius: '0.375rem',
              border: '1px solid #e5e7eb'
            }}>
              <p style={{
                whiteSpace: 'pre-wrap',
                fontSize: '0.875rem',
                lineHeight: '1.625',
                color: '#374151'
              }}>
                {story.content || 'No content available'}
              </p>
            </div>
          </div>

          {/* Images Section */}
          {story.images && Object.keys(story.images).length > 0 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.75rem', color: '#111827' }}>
                Story Images
              </h3>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                gap: '1rem'
              }}>
                {Object.entries(story.images).map(([key, images]) => (
                  <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <p style={{
                      fontSize: '0.75rem',
                      fontWeight: '500',
                      color: '#6b7280',
                      textTransform: 'capitalize'
                    }}>
                      {key.split('.')[0]}
                    </p>
                    {images.map((img, idx) => (
                      <img
                        key={idx}
                        src={img.url || img}
                        alt={`${key}-${idx}`}
                        style={{
                          width: '100%',
                          height: '128px',
                          objectFit: 'cover',
                          borderRadius: '0.375rem',
                          border: '1px solid #e5e7eb'
                        }}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Layout Selector */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.75rem', color: '#111827' }}>
              Select Layout
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '0.75rem'
            }}>
              {layouts.map((layout) => (
                <div
                  key={layout.id}
                  onClick={() => setSelectedLayout(layout.id)}
                  style={{
                    padding: '1rem',
                    border: selectedLayout === layout.id ? '2px solid #3b82f6' : '2px solid #e5e7eb',
                    backgroundColor: selectedLayout === layout.id ? '#eff6ff' : '#ffffff',
                    borderRadius: '0.5rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    if (selectedLayout !== layout.id) {
                      e.currentTarget.style.borderColor = '#d1d5db';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedLayout !== layout.id) {
                      e.currentTarget.style.borderColor = '#e5e7eb';
                    }
                  }}
                >
                  <div style={{ fontWeight: '600', fontSize: '0.875rem', marginBottom: '0.25rem', color: '#111827' }}>
                    {layout.name}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                    {layout.description}
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={handleApplyLayout}
              style={{
                marginTop: '0.75rem',
                padding: '0.5rem 1rem',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                border: 'none',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                cursor: 'pointer',
                fontWeight: '500'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
            >
              Apply Layout
            </button>
          </div>

          {/* Message Display */}
          {message && (
            <div style={{
              padding: '0.75rem',
              borderRadius: '0.375rem',
              marginBottom: '1rem',
              fontSize: '0.875rem',
              backgroundColor: message.type === 'success' ? '#f0fdf4' : '#fef2f2',
              color: message.type === 'success' ? '#166534' : '#991b1b',
              border: message.type === 'success' ? '1px solid #bbf7d0' : '1px solid #fecaca'
            }}>
              {message.text}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div style={{
          padding: '1.5rem',
          borderTop: '1px solid #e5e7eb',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <button
            onClick={onClose}
            style={{
              padding: '0.5rem 1rem',
              color: '#374151',
              backgroundColor: '#f3f4f6',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              fontWeight: '500'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e5e7eb'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
          >
            Close
          </button>
          <button
            onClick={handleInsertToProject}
            disabled={insertingToProject}
            style={{
              padding: '0.5rem 1.5rem',
              backgroundColor: insertingToProject ? '#9ca3af' : '#10b981',
              color: '#ffffff',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: insertingToProject ? 'not-allowed' : 'pointer',
              fontWeight: '500'
            }}
            onMouseEnter={(e) => {
              if (!insertingToProject) {
                e.currentTarget.style.backgroundColor = '#059669';
              }
            }}
            onMouseLeave={(e) => {
              if (!insertingToProject) {
                e.currentTarget.style.backgroundColor = '#10b981';
              }
            }}
          >
            {insertingToProject ? 'Inserting...' : 'Insert to Project'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StoryPreview;
