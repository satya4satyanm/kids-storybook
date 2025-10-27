import React, { useState } from 'react';
import PdfTransformer from '../components/PdfTransformer';
import ExportOptions from '../components/ExportOptions';
import './ExportPage.css';

const ExportPage = () => {
  const [activeTab, setActiveTab] = useState('pdf');

  return (
    <div className="export-page">
      {/* Header */}
      <div className="export-header">
        <h1>Export Your Story</h1>
        <p className="export-subtitle">
          Transform your storybook into professional print or digital formats
        </p>
      </div>

      {/* Export Options Tabs */}
      <div className="export-tabs">
        <button 
          className={`export-tab ${activeTab === 'pdf' ? 'active' : ''}`}
          onClick={() => setActiveTab('pdf')}
        >
          <span className="tab-icon">📄</span>
          <span>PDF Export</span>
        </button>

        <button 
          className={`export-tab ${activeTab === 'advanced' ? 'active' : ''}`}
          onClick={() => setActiveTab('advanced')}
        >
          <span className="tab-icon">⚙️</span>
          <span>Advanced Options</span>
        </button>

        <button 
          className={`export-tab ${activeTab === 'epub' ? 'active' : ''}`}
          onClick={() => setActiveTab('epub')}
          disabled
        >
          <span className="tab-icon">📱</span>
          <span>EPUB (Coming Soon)</span>
        </button>

        <button 
          className={`export-tab ${activeTab === 'print' ? 'active' : ''}`}
          onClick={() => setActiveTab('print')}
          disabled
        >
          <span className="tab-icon">🖨️</span>
          <span>Print Ready (Coming Soon)</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="export-content">
        {activeTab === 'pdf' && (
          <div className="tab-panel">
            <div className="panel-header">
              <h2>PDF Export</h2>
              <p>Convert your storybook to a high-quality PDF file</p>
            </div>
            <PdfTransformer />
          </div>
        )}

        {activeTab === 'advanced' && (
          <div className="tab-panel">
            <div className="panel-header">
              <h2>Advanced Export Options</h2>
              <p>Customize your export with detailed settings</p>
            </div>
            <ExportOptions />
          </div>
        )}

        {activeTab === 'epub' && (
          <div className="tab-panel">
            <div className="coming-soon-panel">
              <span className="coming-soon-icon">📱</span>
              <h2>EPUB Export</h2>
              <p>
                Export your storybook to EPUB format for e-readers and digital distribution. 
                This feature is coming in Phase 2!
              </p>
              <div className="features-list">
                <h3>Planned Features:</h3>
                <ul>
                  <li>✅ EPUB 3.0 format support</li>
                  <li>✅ Interactive elements</li>
                  <li>✅ Reflowable text layout</li>
                  <li>✅ Embedded fonts</li>
                  <li>✅ Table of contents generation</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'print' && (
          <div className="tab-panel">
            <div className="coming-soon-panel">
              <span className="coming-soon-icon">🖨️</span>
              <h2>Print-Ready Export</h2>
              <p>
                Generate professional print-ready files with proper bleeds, margins, and 
                color profiles for commercial printing. Coming in Phase 3!
              </p>
              <div className="features-list">
                <h3>Planned Features:</h3>
                <ul>
                  <li>✅ CMYK color conversion</li>
                  <li>✅ Bleed and trim marks</li>
                  <li>✅ Multiple page sizes (8.5x11, 8x10, custom)</li>
                  <li>✅ Print-ready PDF/X-1a format</li>
                  <li>✅ Spine width calculator</li>
                  <li>✅ Cover template generator</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Export Tips */}
      <div className="export-tips">
        <h3>💡 Export Tips</h3>
        <div className="tips-grid">
          <div className="tip-card">
            <strong>Image Quality</strong>
            <p>Use high-resolution images (at least 300 DPI) for best print quality</p>
          </div>
          <div className="tip-card">
            <strong>Preview First</strong>
            <p>Always preview your PDF before distributing or printing</p>
          </div>
          <div className="tip-card">
            <strong>Save Settings</strong>
            <p>Export settings are saved per project for consistency</p>
          </div>
          <div className="tip-card">
            <strong>File Size</strong>
            <p>Consider compressing images for digital distribution</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportPage;
