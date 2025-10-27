import React, { useState } from 'react';
import './SettingsPage.css';

const SettingsPage = () => {
  const [settings, setSettings] = useState({
    // Editor Settings
    autoSave: true,
    autoSaveInterval: 5,
    spellCheck: true,
    wordCount: true,
    
    // Export Settings
    defaultPageSize: 'letter',
    imageQuality: 'high',
    pdfCompression: true,
    
  // Extension settings removed (deprecated)
    
    // Appearance
    theme: 'light',
    fontSize: 'medium',
    
    // Privacy
    analytics: false,
    crashReports: true
  });

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
    // In a real app, save to localStorage or backend
  };

  return (
    <div className="settings-page">
      {/* Header */}
      <div className="settings-header">
        <h1>Settings</h1>
        <p className="settings-subtitle">
          Customize your Storybook AI experience
        </p>
      </div>

      <div className="settings-container">
        {/* Editor Settings */}
        <section className="settings-section">
          <div className="section-header">
            <span className="section-icon">✏️</span>
            <div>
              <h2>Editor Settings</h2>
              <p>Configure your writing and editing preferences</p>
            </div>
          </div>

          <div className="settings-group">
            <div className="setting-item">
              <div className="setting-info">
                <label>Auto-save</label>
                <span className="setting-description">
                  Automatically save your work while editing
                </span>
              </div>
              <label className="toggle-switch">
                <input 
                  type="checkbox" 
                  checked={settings.autoSave}
                  onChange={(e) => handleSettingChange('autoSave', e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>

            {settings.autoSave && (
              <div className="setting-item nested">
                <div className="setting-info">
                  <label>Auto-save interval</label>
                  <span className="setting-description">
                    Save every {settings.autoSaveInterval} minutes
                  </span>
                </div>
                <select 
                  value={settings.autoSaveInterval}
                  onChange={(e) => handleSettingChange('autoSaveInterval', parseInt(e.target.value))}
                  className="setting-select"
                >
                  <option value={1}>1 minute</option>
                  <option value={5}>5 minutes</option>
                  <option value={10}>10 minutes</option>
                  <option value={15}>15 minutes</option>
                </select>
              </div>
            )}

            <div className="setting-item">
              <div className="setting-info">
                <label>Spell check</label>
                <span className="setting-description">
                  Check spelling as you type
                </span>
              </div>
              <label className="toggle-switch">
                <input 
                  type="checkbox" 
                  checked={settings.spellCheck}
                  onChange={(e) => handleSettingChange('spellCheck', e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <label>Show word count</label>
                <span className="setting-description">
                  Display word count in the editor
                </span>
              </div>
              <label className="toggle-switch">
                <input 
                  type="checkbox" 
                  checked={settings.wordCount}
                  onChange={(e) => handleSettingChange('wordCount', e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
        </section>

        {/* Export Settings */}
        <section className="settings-section">
          <div className="section-header">
            <span className="section-icon">📤</span>
            <div>
              <h2>Export Settings</h2>
              <p>Default settings for exporting your books</p>
            </div>
          </div>

          <div className="settings-group">
            <div className="setting-item">
              <div className="setting-info">
                <label>Default page size</label>
                <span className="setting-description">
                  Standard page size for PDF exports
                </span>
              </div>
              <select 
                value={settings.defaultPageSize}
                onChange={(e) => handleSettingChange('defaultPageSize', e.target.value)}
                className="setting-select"
              >
                <option value="letter">Letter (8.5" × 11")</option>
                <option value="a4">A4</option>
                <option value="8x10">8" × 10"</option>
                <option value="6x9">6" × 9"</option>
              </select>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <label>Image quality</label>
                <span className="setting-description">
                  Quality of exported images
                </span>
              </div>
              <select 
                value={settings.imageQuality}
                onChange={(e) => handleSettingChange('imageQuality', e.target.value)}
                className="setting-select"
              >
                <option value="low">Low (smaller file)</option>
                <option value="medium">Medium</option>
                <option value="high">High (best quality)</option>
              </select>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <label>PDF compression</label>
                <span className="setting-description">
                  Reduce file size of exported PDFs
                </span>
              </div>
              <label className="toggle-switch">
                <input 
                  type="checkbox" 
                  checked={settings.pdfCompression}
                  onChange={(e) => handleSettingChange('pdfCompression', e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
        </section>

        {/* Extension Settings Removed */}

        {/* Appearance */}
        <section className="settings-section">
          <div className="section-header">
            <span className="section-icon">🎨</span>
            <div>
              <h2>Appearance</h2>
              <p>Customize the look and feel</p>
            </div>
          </div>

          <div className="settings-group">
            <div className="setting-item">
              <div className="setting-info">
                <label>Theme</label>
                <span className="setting-description">
                  Choose your preferred color scheme
                </span>
              </div>
              <select 
                value={settings.theme}
                onChange={(e) => handleSettingChange('theme', e.target.value)}
                className="setting-select"
              >
                <option value="light">Light</option>
                <option value="dark">Dark (Coming Soon)</option>
                <option value="auto">Auto (Coming Soon)</option>
              </select>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <label>Font size</label>
                <span className="setting-description">
                  Adjust text size in the editor
                </span>
              </div>
              <select 
                value={settings.fontSize}
                onChange={(e) => handleSettingChange('fontSize', e.target.value)}
                className="setting-select"
              >
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </div>
          </div>
        </section>

        {/* Privacy */}
        <section className="settings-section">
          <div className="section-header">
            <span className="section-icon">🔒</span>
            <div>
              <h2>Privacy & Data</h2>
              <p>Control your data and privacy preferences</p>
            </div>
          </div>

          <div className="settings-group">
            <div className="setting-item">
              <div className="setting-info">
                <label>Usage analytics</label>
                <span className="setting-description">
                  Help improve the app by sharing anonymous usage data
                </span>
              </div>
              <label className="toggle-switch">
                <input 
                  type="checkbox" 
                  checked={settings.analytics}
                  onChange={(e) => handleSettingChange('analytics', e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <label>Crash reports</label>
                <span className="setting-description">
                  Send crash reports to help fix bugs
                </span>
              </div>
              <label className="toggle-switch">
                <input 
                  type="checkbox" 
                  checked={settings.crashReports}
                  onChange={(e) => handleSettingChange('crashReports', e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <label>Clear local data</label>
                <span className="setting-description">
                  Remove all projects and settings from this device
                </span>
              </div>
              <button className="btn-danger">Clear All Data</button>
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="settings-actions">
          <button className="btn-secondary">Reset to Defaults</button>
          <button className="btn-primary">Save Changes</button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
