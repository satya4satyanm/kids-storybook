import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ProjectProvider } from './contexts/ProjectContext';
import Navigation from './components/Navigation';
import Footer from './components/Footer';

// Route Components
import HomePage from './pages/HomePage';
import WorkspacePage from './pages/WorkspacePage';
import EditorPage from './pages/EditorPage';
import AssetsPage from './pages/AssetsPage';
import TemplatesPage from './pages/TemplatesPage';
import ExportPage from './pages/ExportPage';
import StoriesPage from './pages/StoriesPage';
import SettingsPage from './pages/SettingsPage';
import NotFoundPage from './pages/NotFoundPage';

import './styles.css';

function AppWithRoutes() {
  return (
    <BrowserRouter>
      <ProjectProvider>
        <div className="app-wrapper">
          <Navigation />
          
          <main className="main-content">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/workspace" element={<WorkspacePage />} />
              <Route path="/editor" element={<EditorPage />} />
              <Route path="/assets" element={<AssetsPage />} />
              <Route path="/templates" element={<TemplatesPage />} />
              <Route path="/export" element={<ExportPage />} />
              <Route path="/stories" element={<StoriesPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>

          <Footer />
        </div>
      </ProjectProvider>
    </BrowserRouter>
  );
}

export default AppWithRoutes;
