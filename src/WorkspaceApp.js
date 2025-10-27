import React, { useState } from 'react';
import { ProjectProvider } from './contexts/ProjectContext';
import ProjectDashboard from './components/workspace/ProjectDashboard';
import AssetLibrary from './components/workspace/AssetLibrary';
import './WorkspaceApp.css';

/**
 * WorkspaceApp - New integrated workspace with project management
 * This component wraps the new Phase 1 features
 */
const WorkspaceApp = () => {
  const [activeView, setActiveView] = useState('dashboard');

  return (
    <ProjectProvider>
      <div className="workspace-app">

        {/* Main Content Area */}
        <main className="workspace-content">
          {activeView === 'dashboard' && <ProjectDashboard />}
          {activeView === 'assets' && <AssetLibrary />}
          {activeView === 'editor' && (
            <div className="coming-soon">
              <div className="coming-soon-icon">✏️</div>
              <h2>Story Editor</h2>
              <p>Coming in Phase 2!</p>
              <small>This will include the full story editing interface</small>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="workspace-footer">
          <div className="footer-content">
            <span>Storybook AI v1.0.0 - Phase 1</span>
            <span className="divider">•</span>
            <a href="https://github.com/yourusername/kids-storybook" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <span className="divider">•</span>
            <a href="#" onClick={(e) => { e.preventDefault(); alert('Documentation coming soon!'); }}>
              Docs
            </a>
            {/* Extension status indicator removed */}
          </div>
        </footer>
      </div>
    </ProjectProvider>
  );
};

export default WorkspaceApp;
