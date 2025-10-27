import React from 'react';
import { Link } from 'react-router-dom';
import './NotFoundPage.css';

const NotFoundPage = () => {
  return (
    <div className="not-found-page">
      <div className="not-found-content">
        <div className="error-code">404</div>
        
        <div className="error-illustration">
          <span className="illustration-emoji">📚</span>
          <span className="illustration-emoji">❓</span>
          <span className="illustration-emoji">📖</span>
        </div>

        <h1>Page Not Found</h1>
        
        <p className="error-message">
          Oops! It looks like this page has wandered off into a different story. 
          Let's get you back to creating amazing children's books!
        </p>

        <div className="not-found-actions">
          <Link to="/" className="btn-home">
            🏠 Go Home
          </Link>
          <Link to="/workspace" className="btn-workspace">
            💼 View Workspace
          </Link>
        </div>

        <div className="quick-links">
          <h3>Or try these popular pages:</h3>
          <div className="links-grid">
            <Link to="/editor" className="quick-link">
              <span className="link-icon">✏️</span>
              <span>Story Editor</span>
            </Link>
            <Link to="/assets" className="quick-link">
              <span className="link-icon">🖼️</span>
              <span>Asset Library</span>
            </Link>
            <Link to="/templates" className="quick-link">
              <span className="link-icon">📋</span>
              <span>Templates</span>
            </Link>
            <Link to="/export" className="quick-link">
              <span className="link-icon">📤</span>
              <span>Export</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
