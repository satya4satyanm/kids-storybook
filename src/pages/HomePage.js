import React from 'react';
import { Link } from 'react-router-dom';
import { useProject } from '../contexts/ProjectContext';
import './HomePage.css';

const HomePage = () => {
  const { projects } = useProject();

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Create Magical Children's Books
            <span className="gradient-text"> with AI</span>
          </h1>
          <p className="hero-subtitle">
            Your complete platform for writing, illustrating, and publishing
            amazing children's stories powered by AI technology.
          </p>
          <div className="hero-actions">
            <Link to="/workspace" className="btn-hero-primary">
              🚀 Start Creating
            </Link>
            <Link to="/templates" className="btn-hero-secondary">
              📋 Browse Templates
            </Link>
          </div>

          {/* Stats */}
          <div className="hero-stats">
            <div className="stat-item">
              <span className="stat-number">{projects.length}</span>
              <span className="stat-label">Your Projects</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">∞</span>
              <span className="stat-label">Possibilities</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">AI</span>
              <span className="stat-label">Powered</span>
            </div>
          </div>
        </div>

        <div className="hero-illustration">
          <div className="floating-card card-1">📚</div>
          <div className="floating-card card-2">✏️</div>
          <div className="floating-card card-3">🎨</div>
          <div className="floating-card card-4">🖼️</div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <h2 className="section-title">Everything You Need to Create</h2>
        
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">💼</div>
            <h3>Project Workspace</h3>
            <p>Organize multiple books with chapters, characters, and assets all in one place.</p>
            <Link to="/workspace" className="feature-link">
              Explore Workspace →
            </Link>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🎨</div>
            <h3>AI Image Generation</h3>
            <p>Create stunning illustrations with Perchance AI. Save directly to your projects.</p>
            <Link to="/assets" className="feature-link">
              Generate Images →
            </Link>
          </div>

          <div className="feature-card">
            <div className="feature-icon">✏️</div>
            <h3>Rich Text Editor</h3>
            <p>Write and format your stories with a powerful, intuitive editing experience.</p>
            <Link to="/editor" className="feature-link">
              Start Writing →
            </Link>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📋</div>
            <h3>Story Templates</h3>
            <p>Jumpstart your creativity with pre-made templates for different story types.</p>
            <Link to="/templates" className="feature-link">
              Browse Templates →
            </Link>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🖼️</div>
            <h3>Asset Library</h3>
            <p>Manage all your images, documents, and references in one organized library.</p>
            <Link to="/assets" className="feature-link">
              View Library →
            </Link>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📤</div>
            <h3>Export & Publish</h3>
            <p>Export to PDF, EPUB, or print-ready formats. Ready to publish or print.</p>
            <Link to="/export" className="feature-link">
              Export Options →
            </Link>
          </div>
        </div>
      </section>

      {/* Chrome Extension Section Removed (feature deprecated) */}

      {/* Quick Start Section */}
      <section className="quickstart-section">
        <h2 className="section-title">Get Started in 3 Steps</h2>
        
        <div className="steps-container">
          <div className="step-card">
            <div className="step-number">1</div>
            <h3>Create a Project</h3>
            <p>Start by creating your first book project with title, target age, and reading level.</p>
          </div>

          <div className="step-arrow">→</div>

          <div className="step-card">
            <div className="step-number">2</div>
            <h3>Generate Content</h3>
            <p>Write your story and generate beautiful AI illustrations using our integrated tools.</p>
          </div>

          <div className="step-arrow">→</div>

          <div className="step-card">
            <div className="step-number">3</div>
            <h3>Export & Share</h3>
            <p>Export your finished book to PDF or EPUB and share it with the world!</p>
          </div>
        </div>

        <div className="quickstart-action">
          <Link to="/workspace" className="btn-quickstart">
            Create Your First Project
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
