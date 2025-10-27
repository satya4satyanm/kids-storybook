import React from 'react';
import AssetLibrary from '../components/workspace/AssetLibrary';
import { useProject } from '../contexts/ProjectContext';
import './AssetsPage.css';

const AssetsPage = () => {
  const { currentProject, projects } = useProject();

  return (
    <div className="assets-page">
      <div className="assets-header">
        <div className="assets-title-section">
          <h1>Asset Library</h1>
          <p className="assets-subtitle">
            Manage all your images, illustrations, and resources
          </p>
        </div>

        {!currentProject && projects.length > 0 && (
          <div className="assets-notice">
            <span className="notice-icon">ℹ️</span>
            <div>
              <strong>No project selected</strong>
              <p>Select a project from workspace to view its assets</p>
            </div>
          </div>
        )}
      </div>

      <div className="assets-container">
        {currentProject ? (
          <AssetLibrary />
        ) : (
          <div className="assets-empty-state">
            <div className="empty-icon">📁</div>
            <h2>No Project Selected</h2>
            <p>
              Create or select a project from the workspace to start managing assets.
            </p>
            <a href="/workspace" className="btn-go-workspace">
              Go to Workspace
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssetsPage;
