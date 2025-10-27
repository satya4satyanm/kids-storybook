import React from 'react';
import './TemplatesPage.css';

const TemplatesPage = () => {
  const templateCategories = [
    {
      id: 'adventure',
      name: 'Adventure Stories',
      icon: '🗺️',
      description: 'Exciting journeys and quests',
      templates: [
        { name: 'Treasure Hunt', ageRange: '5-8', pages: 16 },
        { name: 'Magic Kingdom Quest', ageRange: '6-10', pages: 24 },
        { name: 'Space Explorer', ageRange: '7-11', pages: 20 }
      ]
    },
    {
      id: 'educational',
      name: 'Educational',
      icon: '📚',
      description: 'Learning through stories',
      templates: [
        { name: 'Numbers & Counting', ageRange: '3-5', pages: 12 },
        { name: 'ABC Animals', ageRange: '3-6', pages: 28 },
        { name: 'Science Facts', ageRange: '7-10', pages: 20 }
      ]
    },
    {
      id: 'fantasy',
      name: 'Fantasy & Magic',
      icon: '✨',
      description: 'Magical worlds and creatures',
      templates: [
        { name: 'Fairy Garden', ageRange: '4-7', pages: 16 },
        { name: 'Dragon Friends', ageRange: '5-9', pages: 24 },
        { name: 'Wizard School', ageRange: '8-12', pages: 32 }
      ]
    },
    {
      id: 'animals',
      name: 'Animal Tales',
      icon: '🦁',
      description: 'Stories about lovable animals',
      templates: [
        { name: 'Farm Friends', ageRange: '3-6', pages: 12 },
        { name: 'Jungle Adventure', ageRange: '5-8', pages: 20 },
        { name: 'Ocean Exploration', ageRange: '6-10', pages: 24 }
      ]
    }
  ];

  return (
    <div className="templates-page">
      {/* Header */}
      <div className="templates-header">
        <div className="header-content">
          <h1>Story Templates</h1>
          <p className="templates-subtitle">
            Jumpstart your creativity with professionally designed templates
          </p>
        </div>

        <div className="header-badge">
          <span className="badge-label">Coming in Phase 2</span>
        </div>
      </div>

      {/* Preview Notice */}
      <div className="preview-notice">
        <span className="notice-icon">🚧</span>
        <div className="notice-content">
          <h3>Feature Under Development</h3>
          <p>
            The Story Templates feature is currently being developed and will be available in Phase 2. 
            Below is a preview of what's coming!
          </p>
        </div>
      </div>

      {/* Search & Filters (Preview) */}
      <div className="templates-controls">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input 
            type="text" 
            placeholder="Search templates..." 
            disabled 
          />
        </div>

        <div className="filter-buttons">
          <button className="filter-btn" disabled>All Ages</button>
          <button className="filter-btn" disabled>Short (8-16 pages)</button>
          <button className="filter-btn" disabled>Medium (16-24 pages)</button>
          <button className="filter-btn" disabled>Long (24+ pages)</button>
        </div>
      </div>

      {/* Template Categories */}
      <div className="templates-grid">
        {templateCategories.map((category) => (
          <div key={category.id} className="category-section">
            <div className="category-header">
              <span className="category-icon">{category.icon}</span>
              <div>
                <h2>{category.name}</h2>
                <p>{category.description}</p>
              </div>
            </div>

            <div className="templates-list">
              {category.templates.map((template, idx) => (
                <div key={idx} className="template-card disabled">
                  <div className="template-preview">
                    <span className="preview-icon">{category.icon}</span>
                  </div>
                  
                  <div className="template-info">
                    <h3>{template.name}</h3>
                    <div className="template-meta">
                      <span className="meta-item">
                        👶 Ages {template.ageRange}
                      </span>
                      <span className="meta-item">
                        📄 {template.pages} pages
                      </span>
                    </div>
                  </div>

                  <button className="btn-use-template" disabled>
                    Coming Soon
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Phase 2 Features Preview */}
      <div className="phase2-preview">
        <h2>Phase 2 Features</h2>
        <div className="features-preview-grid">
          <div className="feature-preview-card">
            <span className="feature-icon">📝</span>
            <h3>Custom Templates</h3>
            <p>Create and save your own story templates</p>
          </div>

          <div className="feature-preview-card">
            <span className="feature-icon">🎨</span>
            <h3>Character Presets</h3>
            <p>Pre-designed characters for quick starts</p>
          </div>

          <div className="feature-preview-card">
            <span className="feature-icon">🗂️</span>
            <h3>Template Library</h3>
            <p>Share and browse community templates</p>
          </div>

          <div className="feature-preview-card">
            <span className="feature-icon">⚡</span>
            <h3>Quick Start</h3>
            <p>One-click project creation from templates</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplatesPage;
