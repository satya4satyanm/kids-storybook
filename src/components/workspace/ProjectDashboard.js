import React, { useState } from 'react';
import { useProject } from '../../contexts/ProjectContext';
import './ProjectDashboard.css';

const ProjectDashboard = () => {
  const { 
    projects, 
    activeProject, 
    setActiveProject, 
    createProject,
    deleteProject 
  } = useProject();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProjectData, setNewProjectData] = useState({
    title: '',
    description: '',
    targetAge: '5-8',
    readingLevel: 'grade-2'
  });

  const handleCreateProject = (e) => {
    e.preventDefault();
    if (!newProjectData.title.trim()) return;

    createProject(newProjectData);
    setNewProjectData({
      title: '',
      description: '',
      targetAge: '5-8',
      readingLevel: 'grade-2'
    });
    setShowCreateModal(false);
  };

  const handleDeleteProject = (projectId) => {
    if (window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      deleteProject(projectId);
    }
  };

  return (
    <div className="project-dashboard">
      <div className="dashboard-header">
        <h1>📚 My Projects</h1>
        <button 
          className="btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          + New Project
        </button>
      </div>

      <div className="projects-grid">
        {projects.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📖</div>
            <h3>No projects yet</h3>
            <p>Create your first children's book project to get started!</p>
            <button 
              className="btn-primary"
              onClick={() => setShowCreateModal(true)}
            >
              Create Your First Project
            </button>
          </div>
        ) : (
          projects.map(project => (
            <div 
              key={project.id}
              className={`project-card ${activeProject?.id === project.id ? 'active' : ''}`}
              onClick={() => setActiveProject(project)}
            >
              <div className="project-card-header">
                <h3>{project.title}</h3>
                <span className={`status-badge status-${project.status}`}>
                  {project.status}
                </span>
              </div>
              
              <p className="project-description">
                {project.description || 'No description'}
              </p>

              <div className="project-stats">
                <div className="stat">
                  <span className="stat-icon">📄</span>
                  <span>{(project.stories?.length) ?? (project.story_count ?? 0)} stories</span>
                </div>
                <div className="stat">
                  <span className="stat-icon">🖼️</span>
                  <span>{project.asset_count ?? 0} assets</span>
                </div>
              </div>

              <div className="project-meta">
                <span>Updated: {new Date(project.updatedAt || project.updated_at || project.created_at || project.createdAt).toLocaleDateString()}</span>
              </div>

              <div className="project-actions">
                <button 
                  className="btn-secondary btn-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveProject(project);
                  }}
                >
                  Open
                </button>
                <button 
                  className="btn-danger btn-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteProject(project.id);
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Project Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Project</h2>
              <button 
                className="modal-close"
                onClick={() => setShowCreateModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="modal-content">
              <div className="form-group">
                <label>Project Title *</label>
                <input
                  type="text"
                  value={newProjectData.title}
                  onChange={(e) => setNewProjectData({
                    ...newProjectData,
                    title: e.target.value
                  })}
                  placeholder="e.g., The Magical Forest Adventure"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={newProjectData.description}
                  onChange={(e) => setNewProjectData({
                    ...newProjectData,
                    description: e.target.value
                  })}
                  placeholder="Brief description of your story..."
                  rows="3"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Target Age</label>
                  <select
                    value={newProjectData.targetAge}
                    onChange={(e) => setNewProjectData({
                      ...newProjectData,
                      targetAge: e.target.value
                    })}
                  >
                    <option value="3-5">3-5 years</option>
                    <option value="5-8">5-8 years</option>
                    <option value="8-12">8-12 years</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Reading Level</label>
                  <select
                    value={newProjectData.readingLevel}
                    onChange={(e) => setNewProjectData({
                      ...newProjectData,
                      readingLevel: e.target.value
                    })}
                  >
                    <option value="pre-k">Pre-K</option>
                    <option value="kindergarten">Kindergarten</option>
                    <option value="grade-1">Grade 1</option>
                    <option value="grade-2">Grade 2</option>
                    <option value="grade-3">Grade 3</option>
                    <option value="grade-4">Grade 4</option>
                  </select>
                </div>
              </div>

              <div className="modal-actions">
                <button 
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDashboard;
