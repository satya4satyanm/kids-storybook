// Background Service Worker for Chrome Extension
console.log('Storybook AI Extension - Background Service Worker Started');

// Storage for active project and connection state
let activeProject = null;
let appConnected = false;

// Listen for messages from content scripts and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Background received message:', request.action);

  switch (request.action) {
    case 'saveImage':
    case 'saveImageFromIframe':
      handleSaveImage(request.data, sender, sendResponse);
      return true; // Keep message channel open for async response

    case 'fillPerchanceForm':
      handleFillForm(request.data, sender, sendResponse);
      return true;

    case 'setActiveProject':
      activeProject = request.data;
      chrome.storage.local.set({ activeProject }, () => {
        sendResponse({ success: true, project: activeProject });
      });
      return true;

    case 'getActiveProject':
      chrome.storage.local.get(['activeProject'], (result) => {
        sendResponse({ success: true, project: result.activeProject || null });
      });
      return true;

    case 'connectToApp':
      handleAppConnection(request.data, sendResponse);
      return true;

    case 'getConnectionStatus':
      sendResponse({ connected: appConnected, project: activeProject });
      return true;

    case 'updateSaveLocation':
      chrome.storage.local.set({ saveLocation: request.saveLocation });
      sendResponse({ success: true });
      return true;

    case 'updateUploadUrl':
      chrome.storage.local.set({ uploadUrl: request.uploadUrl });
      sendResponse({ success: true });
      return true;

    default:
      sendResponse({ success: false, error: 'Unknown action' });
  }
});

// Handle saving image to project
async function handleSaveImage(data, sender, sendResponse) {
  try {
    console.log('Saving image:', data);

    // Get save location preference
    const settings = await chrome.storage.local.get(['saveLocation', 'uploadUrl', 'activeProject']);
    const saveLocation = settings.saveLocation || 'app';
    const uploadUrl = settings.uploadUrl;
    const project = settings.activeProject;

    // Prepare asset data
    const asset = {
      id: generateUUID(),
      projectId: project?.id,
      type: 'image',
      source: data.source || 'perchance',
      url: data.imageUrl,
      prompt: data.prompt,
      generationParams: data.params || {},
      tags: data.tags || [],
      uploadedAt: new Date().toISOString(),
      metadata: {
        pageUrl: sender.tab?.url,
        capturedFrom: 'chrome-extension'
      }
    };

    // Handle different save locations
    if (saveLocation === 'download') {
      // Download to folder
      await downloadImage(data.imageUrl, asset);
      sendResponse({ success: true, message: 'Image downloaded' });
      return;
    } else if (saveLocation === 'url' && uploadUrl) {
      // Upload to custom URL
      await uploadToUrl(uploadUrl, asset, data.imageUrl);
      sendResponse({ success: true, message: 'Image uploaded' });
      return;
    }

    // Default: Save to app (localStorage)
    if (!project) {
      sendResponse({ 
        success: false, 
        error: 'No active project selected. Please select a project in the extension popup.' 
      });
      return;
    }

    // Save to extension storage
    const storageKey = `project_${project.id}_assets`;
    const assetsResult = await chrome.storage.local.get([storageKey]);
    const assets = assetsResult[storageKey] || [];
    assets.push(asset);
    
    await chrome.storage.local.set({ [storageKey]: assets });

    // Try to send to React app if connected
    try {
      await sendToReactApp({
        action: 'newAsset',
        asset,
        projectId: project.id
      });
    } catch (err) {
      console.warn('Could not send to React app:', err);
    }

    // Show success notification
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: 'Image Saved!',
      message: `Saved to project: ${project.title}`
    });

    sendResponse({ success: true, asset });
  } catch (error) {
    console.error('Error saving image:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Handle filling Perchance form
async function handleFillForm(data, sender, sendResponse) {
  try {
    // Find the active tab with Perchance
    const tabs = await chrome.tabs.query({ 
      url: 'https://perchance.org/*' 
    });

    if (tabs.length === 0) {
      // Open new Perchance tab
      const newTab = await chrome.tabs.create({ 
        url: 'https://perchance.org/ai-text-to-image-generator' 
      });
      
      // Wait for page to load, then send the prompt
      chrome.tabs.onUpdated.addListener(function listener(tabId, info) {
        if (tabId === newTab.id && info.status === 'complete') {
          chrome.tabs.sendMessage(tabId, {
            action: 'fillForm',
            prompt: data.prompt,
            params: data.params
          });
          chrome.tabs.onUpdated.removeListener(listener);
        }
      });
    } else {
      // Send to existing tab
      await chrome.tabs.sendMessage(tabs[0].id, {
        action: 'fillForm',
        prompt: data.prompt,
        params: data.params
      });
      chrome.tabs.update(tabs[0].id, { active: true });
    }

    sendResponse({ success: true });
  } catch (error) {
    console.error('Error filling form:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Handle connection to React app
function handleAppConnection(data, sendResponse) {
  appConnected = true;
  console.log('Connected to React app:', data);
  sendResponse({ success: true, connected: true });
}

// Send message to React app (via window postMessage)
async function sendToReactApp(message) {
  const tabs = await chrome.tabs.query({ 
    url: 'http://localhost:3000/*' 
  });

  if (tabs.length > 0) {
    await chrome.tabs.sendMessage(tabs[0].id, {
      action: 'forwardToApp',
      data: message
    });
  }
}

// Download image to folder
async function downloadImage(imageUrl, asset) {
  try {
    // Generate filename
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const filename = `perchance-${timestamp}.png`;
    
    // Download the image
    await chrome.downloads.download({
      url: imageUrl,
      filename: `kids-storybook/${filename}`,
      saveAs: false // Auto-download without prompt
    });
    
    console.log('Image downloaded:', filename);
  } catch (error) {
    console.error('Download failed:', error);
    throw error;
  }
}

// Upload image to custom URL
async function uploadToUrl(uploadUrl, asset, imageUrl) {
  try {
    // Fetch the image as blob
    let imageBlob;
    
    if (imageUrl.startsWith('data:')) {
      // Convert data URL to blob
      const response = await fetch(imageUrl);
      imageBlob = await response.blob();
    } else {
      // Fetch from URL
      const response = await fetch(imageUrl);
      imageBlob = await response.blob();
    }
    
    // Create FormData
    const formData = new FormData();
    formData.append('image', imageBlob, `image-${asset.id}.png`);
    formData.append('metadata', JSON.stringify({
      prompt: asset.prompt,
      timestamp: asset.uploadedAt,
      source: asset.source,
      projectId: asset.projectId
    }));
    
    // Upload to URL
    const response = await fetch(uploadUrl, {
      method: 'POST',
      body: formData
    });
    
    if (!response.ok) {
      throw new Error(`Upload failed with status: ${response.status}`);
    }
    
    const result = await response.json();
    console.log('Image uploaded:', result);
    
    return result;
  } catch (error) {
    console.error('Upload failed:', error);
    throw error;
  }
}

// Utility function to generate UUID
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Initialize extension
chrome.runtime.onInstalled.addListener(() => {
  console.log('Storybook AI Extension installed');
  
  // Set default storage
  chrome.storage.local.set({
    activeProject: null,
    projects: []
  });
});
