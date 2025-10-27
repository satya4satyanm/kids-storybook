// Popup script for Storybook AI Extension
console.log('Popup loaded');

let activeProject = null;
let projects = [];

// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
  await loadData();
  setupEventListeners();
  updateUI();
});

// Load data from storage
async function loadData() {
  const result = await chrome.storage.local.get(['activeProject', 'projects']);
  activeProject = result.activeProject || null;
  projects = result.projects || [];
  
  console.log('Loaded data:', { activeProject, projects });
}

// Setup event listeners
function setupEventListeners() {
  // Project selection
  document.getElementById('projectSelect').addEventListener('change', handleProjectChange);
  
  // Refresh projects
  document.getElementById('refreshProjects').addEventListener('click', handleRefresh);
  
  // Create new project
  document.getElementById('createProject').addEventListener('click', handleCreateProject);
  document.getElementById('newProjectName').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      handleCreateProject();
    }
  });
  
  // Save location options
  document.querySelectorAll('input[name="saveLocation"]').forEach(radio => {
    radio.addEventListener('change', handleSaveLocationChange);
  });
  
  // Test URL button
  document.getElementById('testUrl')?.addEventListener('click', testUploadUrl);
  
  // Upload URL input - save on blur
  document.getElementById('uploadUrl')?.addEventListener('blur', saveUploadUrl);
  
  // Quick actions
  document.getElementById('openApp').addEventListener('click', openApp);
  document.getElementById('viewAssets').addEventListener('click', viewAssets);
  
  // Footer links
  document.getElementById('settingsLink').addEventListener('click', (e) => {
    e.preventDefault();
    // TODO: Open settings
    alert('Settings coming soon!');
  });
  
  document.getElementById('helpLink').addEventListener('click', (e) => {
    e.preventDefault();
    chrome.tabs.create({ 
      url: 'https://github.com/yourusername/kids-storybook#chrome-extension' 
    });
  });
  
  // Load saved settings
  loadSaveLocationSettings();
}

// Update UI with current state
async function updateUI() {
  // Update project select
  const select = document.getElementById('projectSelect');
  select.innerHTML = '<option value="">Select a project...</option>';
  
  projects.forEach(project => {
    const option = document.createElement('option');
    option.value = project.id;
    option.textContent = project.title;
    if (activeProject && project.id === activeProject.id) {
      option.selected = true;
    }
    select.appendChild(option);
  });
  
  // Update status
  updateConnectionStatus();
  
  // Update stats
  await updateStats();
}

// Update connection status
async function updateConnectionStatus() {
  const response = await chrome.runtime.sendMessage({ 
    action: 'getConnectionStatus' 
  });
  
  const indicator = document.getElementById('statusIndicator');
  const statusText = document.getElementById('statusText');
  
  if (response.connected && response.project) {
    indicator.classList.add('connected');
    indicator.classList.remove('disconnected');
    statusText.textContent = `Connected to ${response.project.title}`;
  } else if (activeProject) {
    indicator.classList.remove('connected', 'disconnected');
    statusText.textContent = `Project: ${activeProject.title}`;
  } else {
    indicator.classList.add('disconnected');
    indicator.classList.remove('connected');
    statusText.textContent = 'No project selected';
  }
}

// Update stats
async function updateStats() {
  const imageCount = document.getElementById('imageCount');
  const projectCount = document.getElementById('projectCount');
  
  // Count total images across all projects
  let totalImages = 0;
  for (const project of projects) {
    const result = await chrome.storage.local.get([`project_${project.id}_assets`]);
    const assets = result[`project_${project.id}_assets`] || [];
    totalImages += assets.length;
  }
  
  imageCount.textContent = totalImages;
  projectCount.textContent = projects.length;
}

// Handle project change
async function handleProjectChange(e) {
  const projectId = e.target.value;
  
  if (!projectId) {
    activeProject = null;
    await chrome.storage.local.set({ activeProject: null });
    updateUI();
    return;
  }
  
  const project = projects.find(p => p.id === projectId);
  if (project) {
    activeProject = project;
    await chrome.runtime.sendMessage({
      action: 'setActiveProject',
      data: project
    });
    updateUI();
  }
}

// Handle refresh
async function handleRefresh() {
  const button = document.getElementById('refreshProjects');
  button.disabled = true;
  button.innerHTML = '<span>Refreshing...</span>';
  
  // In a real app, this would fetch from the React app
  // For now, just reload from storage
  await loadData();
  updateUI();
  
  setTimeout(() => {
    button.disabled = false;
    button.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
        <path d="M13.5 2.5C12.1 1.1 10.2 0.3 8 0.3C3.6 0.3 0 3.9 0 8.3s3.6 8 8 8c3.7 0 6.8-2.5 7.7-6h-2.1c-0.8 2.3-3 4-5.6 4-3.3 0-6-2.7-6-6s2.7-6 6-6c1.7 0 3.1 0.7 4.2 1.8L9.5 6.8h6v-6l-2 2z"/>
      </svg>
      Refresh
    `;
  }, 500);
}

// Handle create project
async function handleCreateProject() {
  const input = document.getElementById('newProjectName');
  const title = input.value.trim();
  
  if (!title) {
    alert('Please enter a project name');
    return;
  }
  
  // Create new project
  const newProject = {
    id: generateUUID(),
    title,
    createdAt: new Date().toISOString(),
    status: 'draft',
    team: {
      owner: 'current-user',
      authors: [],
      editors: []
    }
  };
  
  projects.push(newProject);
  activeProject = newProject;
  
  // Save to storage
  await chrome.storage.local.set({ 
    projects, 
    activeProject 
  });
  
  // Clear input
  input.value = '';
  
  // Update UI
  updateUI();
  
  // Show success message
  alert(`Project "${title}" created successfully!`);
}

// Open the React app
function openApp() {
  chrome.tabs.create({ url: 'http://localhost:3000' });
}

// View saved assets
async function viewAssets() {
  if (!activeProject) {
    alert('Please select a project first');
    return;
  }
  
  const result = await chrome.storage.local.get([`project_${activeProject.id}_assets`]);
  const assets = result[`project_${activeProject.id}_assets`] || [];
  
  if (assets.length === 0) {
    alert('No assets saved yet for this project');
    return;
  }
  
  // Open React app with project ID
  chrome.tabs.create({ url: `http://localhost:3000/assets?project=${activeProject.id}` });
}

// Handle save location change
async function handleSaveLocationChange(e) {
  const saveLocation = e.target.value;
  
  // Hide all subsections
  document.getElementById('folderSettings').style.display = 'none';
  document.getElementById('urlSettings').style.display = 'none';
  
  // Show relevant subsection
  if (saveLocation === 'download') {
    document.getElementById('folderSettings').style.display = 'block';
  } else if (saveLocation === 'url') {
    document.getElementById('urlSettings').style.display = 'block';
  }
  
  // Save to storage
  await chrome.storage.local.set({ saveLocation });
  
  // Notify background script
  chrome.runtime.sendMessage({ 
    action: 'updateSaveLocation', 
    saveLocation 
  });
}

// Load save location settings
async function loadSaveLocationSettings() {
  const result = await chrome.storage.local.get(['saveLocation', 'uploadUrl']);
  const saveLocation = result.saveLocation || 'app';
  const uploadUrl = result.uploadUrl || '';
  
  // Set radio button
  document.querySelector(`input[name="saveLocation"][value="${saveLocation}"]`).checked = true;
  
  // Show appropriate subsection
  if (saveLocation === 'download') {
    document.getElementById('folderSettings').style.display = 'block';
  } else if (saveLocation === 'url') {
    document.getElementById('urlSettings').style.display = 'block';
    document.getElementById('uploadUrl').value = uploadUrl;
  }
}

// Save upload URL
async function saveUploadUrl() {
  const uploadUrl = document.getElementById('uploadUrl').value.trim();
  await chrome.storage.local.set({ uploadUrl });
  
  // Notify background script
  chrome.runtime.sendMessage({ 
    action: 'updateUploadUrl', 
    uploadUrl 
  });
}

// Test upload URL
async function testUploadUrl() {
  const uploadUrl = document.getElementById('uploadUrl').value.trim();
  
  if (!uploadUrl) {
    alert('Please enter a URL first');
    return;
  }
  
  const button = document.getElementById('testUrl');
  button.textContent = 'Testing...';
  button.disabled = true;
  
  try {
    const response = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        test: true,
  message: 'Connection test from Storybook AI Extension'
      })
    });
    
    if (response.ok) {
      alert('✅ Connection successful!');
    } else {
      alert(`⚠️ Server returned status: ${response.status}`);
    }
  } catch (error) {
    alert(`❌ Connection failed: ${error.message}`);
  } finally {
    button.textContent = 'Test Connection';
    button.disabled = false;
  }
}
  chrome.tabs.create({ 
    url: `http://localhost:3000?project=${activeProject.id}&view=assets` 
  });
}

// Utility: Generate UUID
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}
