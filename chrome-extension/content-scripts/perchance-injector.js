// Content Script for Perchance.org pages
console.log('Storybook AI Extension - Content Script Loaded on Perchance');

let observerActive = false;

// Initialize the extension features
function initialize() {
  console.log('Initializing Perchance integration...');
  
  // Wait for page to be fully loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startObserving);
  } else {
    startObserving();
  }
}

// Start observing for image results
function startObserving() {
  if (observerActive) return;
  observerActive = true;

  console.log('Starting to observe for images...');

  // Create observer to watch for new images
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === 1) { // Element node
          // Check if node is an image or contains images
          if (node.tagName === 'IMG') {
            processImage(node);
          } else if (node.querySelectorAll) {
            const images = node.querySelectorAll('img');
            images.forEach(processImage);
          }
        }
      });
    });
  });

  // Start observing the document body for changes
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Process existing images
  const existingImages = document.querySelectorAll('img');
  existingImages.forEach(processImage);
}

// Process individual image - add save button
function processImage(img) {
  // Skip if already processed
  if (img.dataset.storybookProcessed) return;
  
  // Skip tiny images (thumbnails, icons)
  if (img.width < 100 || img.height < 100) return;
  
  // Skip if not a generated image (basic heuristic)
  const src = img.src || '';
  if (!src.includes('perchance') && !src.startsWith('data:image')) return;

  img.dataset.storybookProcessed = 'true';
  
  console.log('Processing image:', src.substring(0, 50) + '...');

  // Create wrapper if needed
  let wrapper = img.parentElement;
  if (!wrapper.classList.contains('storybook-image-wrapper')) {
    wrapper = document.createElement('div');
    wrapper.className = 'storybook-image-wrapper';
    wrapper.style.position = 'relative';
    wrapper.style.display = 'inline-block';
    
    img.parentNode.insertBefore(wrapper, img);
    wrapper.appendChild(img);
  }

  // Create floating save button
  const saveBtn = createSaveButton(img);
  wrapper.appendChild(saveBtn);
}

// Create the floating save button
function createSaveButton(img) {
  const button = document.createElement('button');
  button.className = 'storybook-save-btn';
  button.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M8 12L3 7L4.5 5.5L7 8V0H9V8L11.5 5.5L13 7L8 12Z" fill="currentColor"/>
      <path d="M0 14H16V16H0V14Z" fill="currentColor"/>
    </svg>
    <span>Save to Project</span>
  `;

  button.onclick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    handleSaveClick(img, button);
  };

  return button;
}

// Handle save button click
async function handleSaveClick(img, button) {
  // Change button state
  button.disabled = true;
  button.innerHTML = '<span>Saving...</span>';

  try {
    // Extract prompt from page (Perchance-specific)
    const prompt = extractPromptFromPage();
    const params = extractGenerationParams();

    // Get image URL
    let imageUrl = img.src;
    
    // If it's a data URL, we might want to convert it
    if (imageUrl.startsWith('data:')) {
      // For now, keep data URL - could upload to server later
      imageUrl = imageUrl;
    }

    // Send to background script
    const response = await chrome.runtime.sendMessage({
      action: 'saveImage',
      data: {
        imageUrl,
        prompt,
        params,
        tags: [],
        timestamp: Date.now()
      }
    });

    if (response.success) {
      // Show success state
      button.innerHTML = '<span>✓ Saved!</span>';
      button.classList.add('success');
      
      setTimeout(() => {
        button.disabled = false;
        button.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 12L3 7L4.5 5.5L7 8V0H9V8L11.5 5.5L13 7L8 12Z" fill="currentColor"/>
            <path d="M0 14H16V16H0V14Z" fill="currentColor"/>
          </svg>
          <span>Save to Project</span>
        `;
        button.classList.remove('success');
      }, 2000);
    } else {
      throw new Error(response.error || 'Failed to save');
    }
  } catch (error) {
    console.error('Error saving image:', error);
    button.innerHTML = '<span>⚠ Error</span>';
    button.classList.add('error');
    
    setTimeout(() => {
      button.disabled = false;
      button.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M8 12L3 7L4.5 5.5L7 8V0H9V8L11.5 5.5L13 7L8 12Z" fill="currentColor"/>
          <path d="M0 14H16V16H0V14Z" fill="currentColor"/>
        </svg>
        <span>Save to Project</span>
      `;
      button.classList.remove('error');
    }, 2000);
  }
}

// Extract prompt from Perchance page
function extractPromptFromPage() {
  // Try to find textarea or input with prompt
  const promptInput = document.querySelector('textarea[placeholder*="prompt" i], textarea[placeholder*="describe" i], input[type="text"][placeholder*="prompt" i]');
  
  if (promptInput) {
    return promptInput.value;
  }

  // Fallback: look for any visible text that might be the prompt
  const possiblePrompts = document.querySelectorAll('p, div, span');
  for (const element of possiblePrompts) {
    const text = element.textContent.trim();
    if (text.length > 20 && text.length < 500 && !text.includes('\n\n')) {
      return text;
    }
  }

  return 'No prompt found';
}

// Extract generation parameters
function extractGenerationParams() {
  const params = {};
  
  // Try to find style selector
  const styleSelect = document.querySelector('select[name*="style" i]');
  if (styleSelect) {
    params.style = styleSelect.value;
  }

  // Try to find other common parameters
  const inputs = document.querySelectorAll('input, select');
  inputs.forEach(input => {
    const name = input.name || input.id || '';
    if (name && input.value && !name.includes('prompt')) {
      params[name] = input.value;
    }
  });

  return params;
}

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'fillForm') {
    fillPerchanceForm(request.prompt, request.params);
    sendResponse({ success: true });
  }
  return true;
});

// Fill the Perchance form with provided data
function fillPerchanceForm(prompt, params) {
  console.log('Filling form with prompt:', prompt);

  // Find and fill prompt textarea
  const promptInput = document.querySelector('textarea[placeholder*="prompt" i], textarea[placeholder*="describe" i]');
  if (promptInput) {
    promptInput.value = prompt;
    promptInput.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // Fill other parameters if provided
  if (params) {
    Object.keys(params).forEach(key => {
      const input = document.querySelector(`[name="${key}"], #${key}`);
      if (input) {
        input.value = params[key];
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  }

  // Try to find and highlight the generate button
  const generateBtn = document.querySelector('button[type="submit"], button:contains("Generate"), button:contains("Create")');
  if (generateBtn) {
    generateBtn.style.animation = 'pulse 1s ease-in-out 3';
    setTimeout(() => {
      generateBtn.style.animation = '';
    }, 3000);
  }
}

// Start the extension
initialize();
