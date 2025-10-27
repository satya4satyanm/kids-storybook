import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useProject } from '../contexts/ProjectContext';
import './Navigation.css';

const Navigation = () => {
  const location = useLocation();
  const { activeProject, projects, setActiveProject } = useProject();
  const [showProjectDropdown, setShowProjectDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProjectDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleProjectSelect = (project) => {
    setActiveProject(project);
    setShowProjectDropdown(false);
  };

  return (
    <nav className="main-navigation">
      <div className="nav-container">
        {/* Logo/Brand */}
        <Link to="/" className="nav-brand">
          <span className="brand-icon">📚</span>
          <div className="brand-text">
            <span className="brand-name">Storybook AI</span>
            <span className="brand-tagline">AI-Powered Creation</span>
          </div>
        </Link>

        {/* Active Project Selector */}
        <div className="project-selector-container" ref={dropdownRef} style={{
          marginLeft: '1rem',
          position: 'relative'
        }}>
          <button 
            className="project-selector-button"
            onClick={() => setShowProjectDropdown(!showProjectDropdown)}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: activeProject ? '#3b82f6' : '#f3f4f6',
              color: activeProject ? '#ffffff' : '#6b7280',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.875rem',
              fontWeight: '600',
              transition: 'all 0.2s'
            }}
          >
            <span>📁</span>
            <span>{activeProject ? activeProject.title : 'Select Project'}</span>
            <span style={{ fontSize: '0.75rem' }}>{showProjectDropdown ? '▲' : '▼'}</span>
          </button>

          {showProjectDropdown && (
            <div className="project-dropdown" style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              marginTop: '0.5rem',
              backgroundColor: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: '0.5rem',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
              minWidth: '250px',
              maxHeight: '300px',
              overflowY: 'auto',
              zIndex: 1000
            }}>
              {projects.length === 0 ? (
                <div style={{
                  padding: '1rem',
                  textAlign: 'center',
                  color: '#6b7280',
                  fontSize: '0.875rem'
                }}>
                  <p>No projects yet</p>
                  <Link 
                    to="/workspace"
                    onClick={() => setShowProjectDropdown(false)}
                    style={{
                      color: '#3b82f6',
                      textDecoration: 'underline',
                      fontSize: '0.875rem'
                    }}
                  >
                    Create a project
                  </Link>
                </div>
              ) : (
                <div>
                  <div style={{
                    padding: '0.5rem 1rem',
                    borderBottom: '1px solid #e5e7eb',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    color: '#6b7280',
                    textTransform: 'uppercase'
                  }}>
                    Select a Project
                  </div>
                  {projects.map(project => (
                    <button
                      key={project.id}
                      onClick={() => handleProjectSelect(project)}
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        border: 'none',
                        backgroundColor: activeProject?.id === project.id ? '#eff6ff' : 'transparent',
                        textAlign: 'left',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        transition: 'background-color 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        if (activeProject?.id !== project.id) {
                          e.currentTarget.style.backgroundColor = '#f9fafb';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (activeProject?.id !== project.id) {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }
                      }}
                    >
                      <span style={{ fontSize: '1rem' }}>
                        {activeProject?.id === project.id ? '✓' : '📁'}
                      </span>
                      <div style={{ flex: 1 }}>
                        <div style={{ 
                          fontSize: '0.875rem', 
                          fontWeight: '600',
                          color: '#111827'
                        }}>
                          {project.title}
                        </div>
                        <div style={{ 
                          fontSize: '0.75rem', 
                          color: '#6b7280',
                          marginTop: '0.125rem'
                        }}>
                          {project.stories?.length || 0} stories
                        </div>
                      </div>
                    </button>
                  ))}
                  <div style={{
                    padding: '0.5rem',
                    borderTop: '1px solid #e5e7eb'
                  }}>
                    <Link
                      to="/workspace"
                      onClick={() => setShowProjectDropdown(false)}
                      style={{
                        display: 'block',
                        padding: '0.5rem 0.5rem',
                        color: '#3b82f6',
                        fontSize: '0.875rem',
                        fontWeight: '600',
                        textDecoration: 'none',
                        textAlign: 'center',
                        borderRadius: '0.25rem'
                      }}
                    >
                      + Create New Project
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Main Navigation Links */}
        <div className="nav-links">
          <Link 
            to="/" 
            className={`nav-link ${isActive('/') && location.pathname === '/' ? 'active' : ''}`}
          >
            <span className="nav-icon">🏠</span>
            <span>Home</span>
          </Link>

          <Link 
            to="/workspace" 
            className={`nav-link ${isActive('/workspace') ? 'active' : ''}`}
          >
            <span className="nav-icon">💼</span>
            <span>Workspace</span>
          </Link>

          <Link 
            to="/editor" 
            className={`nav-link ${isActive('/editor') ? 'active' : ''}`}
          >
            <span className="nav-icon">✏️</span>
            <span>Editor</span>
          </Link>

          <Link 
            to="/assets" 
            className={`nav-link ${isActive('/assets') ? 'active' : ''}`}
          >
            <span className="nav-icon">🖼️</span>
            <span>Assets</span>
          </Link>

          <Link 
            to="/stories" 
            className={`nav-link ${isActive('/stories') ? 'active' : ''}`}
          >
            <span className="nav-icon">📖</span>
            <span>Stories</span>
          </Link>

          <Link 
            to="/templates" 
            className={`nav-link ${isActive('/templates') ? 'active' : ''}`}
          >
            <span className="nav-icon">📋</span>
            <span>Templates</span>
          </Link>

          <Link 
            to="/export" 
            className={`nav-link ${isActive('/export') ? 'active' : ''}`}
          >
            <span className="nav-icon">📤</span>
            <span>Export</span>
          </Link>
        </div>

        {/* Right Side Actions */}
        <div className="nav-actions">
          {/* Chrome Extension status button removed */}

          <button className="nav-action-btn" title="Help & Documentation">
            <span>❓</span>
          </button>

          <Link to="/settings" className="nav-action-btn" title="Settings">
            <span>⚙️</span>
          </Link>

        </div>

        {/* Mobile Menu Toggle */}
        <button className="mobile-menu-toggle">
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </nav>
  );
};

export default Navigation;
