// Content Script for image-generation.perchance.org iframes
console.log('Storybook AI - Iframe Handler Loaded');

let saveButtonAdded = false;

// Initialize iframe handler
function initializeIframeHandler() {
  console.log('Initializing iframe handler for image-generation.perchance.org');
  
  // Wait for the page to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      waitForImage();
    });
  } else {
    waitForImage();
  }
}

// Wait for the result image to appear
function waitForImage() {
  // Look for the image element with id "resultImgEl"
  const checkForImage = setInterval(() => {
    const resultImg = document.getElementById('resultImgEl');
    
    if (resultImg && resultImg.src && resultImg.src !== '' && !saveButtonAdded) {
      console.log('Found result image:', resultImg.src.substring(0, 50) + '...');
      addSaveButton(resultImg);
      clearInterval(checkForImage);
    }
  }, 500); // Check every 500ms

  // Also observe for changes to the image
  observeImageChanges();
}

// Observe for image changes (when new images are generated)
function observeImageChanges() {
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === 'attributes' && mutation.attributeName === 'src') {
        const img = mutation.target;
        if (img.id === 'resultImgEl' && img.src && img.src !== '') {
          console.log('Image changed, updating button...');
          // Reset button if it exists
          const existingButton = document.querySelector('.storybook-iframe-save-btn');
          if (existingButton) {
            existingButton.remove();
            saveButtonAdded = false;
          }
          addSaveButton(img);
        }
      }
    });
  });

  // Observe the entire document for attribute changes
  observer.observe(document.body, {
    attributes: true,
    subtree: true,
    attributeFilter: ['src']
  });
}

// Add save button to the image
function addSaveButton(img) {
  if (saveButtonAdded) return;
  
  console.log('Adding save button to iframe image');
  saveButtonAdded = true;

  // Create a container for the button (positioned relative to parent)
  let container = img.parentElement;
  
  // Ensure parent has relative positioning
  if (window.getComputedStyle(container).position === 'static') {
    container.style.position = 'relative';
  }

  // Create the save button
  const saveBtn = document.createElement('button');
  saveBtn.className = 'storybook-iframe-save-btn';
  saveBtn.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 16 16" fill="none" style="margin-right: 6px;">
      <path d="M8 12L3 7L4.5 5.5L7 8V0H9V8L11.5 5.5L13 7L8 12Z" fill="currentColor"/>
      <path d="M0 14H16V16H0V14Z" fill="currentColor"/>
    </svg>
    <span>Save Image</span>
  `;

  // Style the button
  Object.assign(saveBtn.style, {
    position: 'absolute',
    top: '10px',
    right: '10px',
    zIndex: '10000',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    padding: '10px 16px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
    transition: 'all 0.3s ease',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  });

  // Add hover effect
  saveBtn.onmouseenter = () => {
    saveBtn.style.transform = 'translateY(-2px)';
    saveBtn.style.boxShadow = '0 6px 16px rgba(102, 126, 234, 0.5)';
  };

  saveBtn.onmouseleave = () => {
    saveBtn.style.transform = 'translateY(0)';
    saveBtn.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.4)';
  };

  // Add click handler
  saveBtn.onclick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await handleSave(img, saveBtn);
  };

  // Insert button after the image or as sibling
  if (container === img.parentElement) {
    container.appendChild(saveBtn);
  } else {
    img.parentElement.appendChild(saveBtn);
  }

  console.log('Save button added successfully');
}

// Handle save button click
async function handleSave(img, button) {
  console.log('Save button clicked');
  
  // Update button state
  button.disabled = true;
  button.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style="margin-right: 6px; animation: spin 1s linear infinite;">
      <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" opacity="0.25"/>
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
    </svg>
    <span>Saving...</span>
  `;

  try {
    // Get image URL or data
    const imageUrl = img.src;
    
    // Extract prompt from parent page (if available)
    let prompt = 'Generated from Perchance';
    
    // Try to get prompt from parent window (if accessible)
    try {
      if (window.parent && window.parent !== window) {
        const parentDoc = window.parent.document;
        const promptInput = parentDoc.querySelector('textarea, input[type="text"]');
        if (promptInput && promptInput.value) {
          prompt = promptInput.value;
        }
      }
    } catch (e) {
      console.log('Could not access parent frame:', e.message);
    }

    // Send message to background script
    const response = await chrome.runtime.sendMessage({
      action: 'saveImageFromIframe',
      data: {
        imageUrl,
        prompt,
        timestamp: Date.now(),
        source: 'image-generation.perchance.org'
      }
    });

    if (response && response.success) {
      // Show success
      button.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 16 16" fill="none" style="margin-right: 6px;">
          <path d="M13.5 3.5L6 11L2.5 7.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>Saved!</span>
      `;
      button.style.background = 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)';

      // Reset after 2 seconds
      setTimeout(() => {
        button.disabled = false;
        button.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        button.innerHTML = `
          <svg width="20" height="20" viewBox="0 0 16 16" fill="none" style="margin-right: 6px;">
            <path d="M8 12L3 7L4.5 5.5L7 8V0H9V8L11.5 5.5L13 7L8 12Z" fill="currentColor"/>
            <path d="M0 14H16V16H0V14Z" fill="currentColor"/>
          </svg>
          <span>Save Image</span>
        `;
      }, 2000);
    } else {
      throw new Error(response?.error || 'Failed to save');
    }
  } catch (error) {
    console.error('Error saving image:', error);
    
    // Show error
    button.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 16 16" fill="none" style="margin-right: 6px;">
        <path d="M8 1L1 15H15L8 1Z" stroke="currentColor" stroke-width="1.5"/>
        <text x="8" y="12" text-anchor="middle" fill="currentColor" font-size="8" font-weight="bold">!</text>
      </svg>
      <span>Error</span>
    `;
    button.style.background = 'linear-gradient(135deg, #f56565 0%, #e53e3e 100%)';

    // Reset after 2 seconds
    setTimeout(() => {
      button.disabled = false;
      button.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
      button.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 16 16" fill="none" style="margin-right: 6px;">
          <path d="M8 12L3 7L4.5 5.5L7 8V0H9V8L11.5 5.5L13 7L8 12Z" fill="currentColor"/>
          <path d="M0 14H16V16H0V14Z" fill="currentColor"/>
        </svg>
        <span>Save Image</span>
      `;
    }, 2000);
  }
}

// Add spinning animation for loading state
const style = document.createElement('style');
style.textContent = `
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;
document.head.appendChild(style);

// Start the iframe handler
initializeIframeHandler();
