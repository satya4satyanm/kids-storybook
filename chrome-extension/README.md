# Storybook AI - Chrome Extension

> Seamlessly integrate Perchance AI image generation with your Storybook AI workspace

## 🚀 Features

- **Auto-fill Perchance Forms** - Send prompts from your React app directly to Perchance
- **Floating Save Button** - Easily save generated images to your project workspace
- **Project Management** - Create and switch between multiple book projects
- **Asset Tracking** - Automatically capture metadata (prompts, parameters, timestamps)
- **Seamless Integration** - Real-time communication between extension and React app

## 📦 Installation

### For Development

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `chrome-extension` folder from this project

### For Production

1. Download the extension from Chrome Web Store (coming soon)
2. Click "Add to Chrome"

## 🎯 How to Use

### 1. Set Up Your Project

1. Click the extension icon in your Chrome toolbar
2. Create a new project or select an existing one
3. The extension will sync with your React app

### 2. Generate Images

**From React App:**
```javascript
import extensionBridge from './services/extensionBridge';

// Send prompt to Perchance
extensionBridge.generateImage(
  "A friendly dragon in a magical forest, children's book style",
  { style: 'cartoon', quality: 'high' }
);
```

**From Extension Popup:**
- Click "Generate with AI"
- Enter your prompt
- Extension opens Perchance with your prompt pre-filled

### 3. Save Images

1. Navigate to Perchance.org
2. Generate your images
3. Click the **"Save to Project"** floating button on any image
4. Images are automatically saved to your active project

### 4. View Assets

- Click "View Saved Assets" in the extension popup
- Or open your React app to see all saved images in the Asset Library

## 🏗️ Architecture

```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│   React App     │◄───────►│ Chrome Extension │◄───────►│  Perchance.org  │
│  (localhost)    │  Events │  (Background)    │  Inject │   (Content)     │
└─────────────────┘         └──────────────────┘         └─────────────────┘
        │                            │
        │                            │
        ▼                            ▼
┌─────────────────┐         ┌──────────────────┐
│  LocalStorage   │         │ Chrome Storage   │
│  (Projects)     │         │  (Assets)        │
└─────────────────┘         └──────────────────┘
```

### Communication Flow

1. **React App → Extension:**
   - User clicks "Generate Image" in React app
   - `extensionBridge.generateImage()` posts message to window
   - Extension content script receives and forwards to background
   - Background opens/focuses Perchance tab and fills form

2. **Perchance → Extension → React App:**
   - User generates image on Perchance
   - Extension injects floating "Save" button
   - Click saves image to Chrome Storage
   - Message sent to React app (if open)
   - React app updates Asset Library

## 🔧 API Reference

### Extension Bridge (React App)

```javascript
// Import
import extensionBridge from './services/extensionBridge';

// Generate image
await extensionBridge.generateImage(prompt, params);

// Set active project
await extensionBridge.setActiveProject(project);

// Listen for new assets
extensionBridge.on('newAsset', (asset) => {
  console.log('New asset saved:', asset);
});

// Check if extension is installed
const isInstalled = await extensionBridge.checkExtension();
```

### Chrome Extension Messages

```javascript
// Send to background script
chrome.runtime.sendMessage({
  action: 'saveImage',
  data: {
    imageUrl: 'https://...',
    prompt: 'A friendly dragon...',
    params: { style: 'cartoon' }
  }
});

// Fill Perchance form
chrome.runtime.sendMessage({
  action: 'fillPerchanceForm',
  data: {
    prompt: 'A magical forest...',
    params: { style: 'watercolor' }
  }
});
```

## 📁 File Structure

```
chrome-extension/
├── manifest.json              # Extension configuration
├── background.js              # Service worker (message handling)
├── content-scripts/
│   ├── perchance-injector.js # Content script for Perchance
│   └── styles.css            # Injected styles
├── popup/
│   ├── popup.html            # Extension popup UI
│   ├── popup.js              # Popup logic
│   └── popup.css             # Popup styles
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## 🎨 Customization

### Change Button Styles

Edit `content-scripts/styles.css`:

```css
.storybook-save-btn {
  background: linear-gradient(135deg, #your-color 0%, #your-color-2 100%);
  /* ... */
}
```

### Add Custom Parameters

Modify `content-scripts/perchance-injector.js`:

```javascript
function extractGenerationParams() {
  const params = {};
  // Add your custom parameter extraction
  params.customParam = document.querySelector('#custom-field')?.value;
  return params;
}
```

## 🐛 Troubleshooting

### Extension Not Loading
- Ensure "Developer mode" is enabled
- Check for errors in `chrome://extensions/`
- Reload the extension

### Images Not Saving
- Verify you have an active project selected
- Check Chrome Storage: DevTools → Application → Storage
- Ensure Perchance page has fully loaded

### React App Not Connected
- Verify React app is running on `http://localhost:3000`
- Check browser console for errors
- Update `host_permissions` in manifest.json if using different port

## 🔒 Permissions

The extension requires:

- `storage` - Save projects and assets locally
- `activeTab` - Inject save buttons on Perchance
- `https://perchance.org/*` - Access Perchance pages
- `http://localhost:3000/*` - Communicate with React app (dev only)

## 🚧 Development

### Build for Production

```bash
# Remove localhost permission from manifest.json
# Update to production URL
"host_permissions": [
  "https://perchance.org/*",
  "https://your-production-domain.com/*"
]

# Create ZIP file
zip -r kids-storybook-extension.zip chrome-extension/ -x "*.DS_Store"
```

### Testing

1. Load extension in Chrome
2. Start React app: `npm start`
3. Navigate to Perchance.org
4. Test save functionality

## 📝 License

MIT License - See LICENSE file for details

## 🤝 Contributing

Contributions welcome! Please read CONTRIBUTING.md for guidelines.

## 📞 Support

- GitHub Issues: [Report a bug](https://github.com/yourusername/kids-storybook/issues)
- Documentation: [Full docs](https://github.com/yourusername/kids-storybook#readme)

---

**Made with ❤️ for children's book authors and illustrators**
