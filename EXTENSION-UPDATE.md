# Chrome Extension Update - Iframe Support & Save Options

## 🎉 What's New

### 1. **Iframe Support for image-generation.perchance.org**
The extension now works with Perchance's iframe-based image generators like https://perchance.org/furry-ai

**Features:**
- Detects images inside iframes with id="resultImgEl"
- Adds save button directly on each iframe
- Automatically updates button when new images are generated
- Full support for all Perchance generators using the iframe structure

### 2. **Multiple Save Location Options**
Users can now choose where to save images:

#### Option A: **Save to App** (Default)
- Saves to localStorage for React app integration
- Requires active project selection
- Images appear in Assets page automatically

#### Option B: **Download to Folder**
- Downloads images directly to `Downloads/kids-storybook/` folder
- No project selection needed
- Files named: `perchance-YYYY-MM-DD-HH-MM-SS.png`

#### Option C: **Upload to Custom URL**
- Upload images to your own server/API
- Configurable endpoint in popup settings
- Includes metadata (prompt, timestamp, source)
- Test connection before using

---

## 📦 Updated Files

### New Files:
1. **content-scripts/iframe-handler.js** (248 lines)
   - Handles iframe detection and button injection
   - Watches for image element with id="resultImgEl"
   - Observes image changes for regeneration
   - Communicates with background script

### Modified Files:
1. **manifest.json**
   - Added `downloads` permission
   - Added `image-generation.perchance.org` to host_permissions
   - Added content script for iframe domain
   - Set `all_frames: true` for both content scripts

2. **popup/popup.html**
   - Added save location radio options
   - Added folder settings subsection
   - Added URL upload settings with test button

3. **popup/popup.css**
   - Added styles for radio options
   - Added subsection styles
   - Added hint text styles

4. **popup/popup.js**
   - Added save location change handlers
   - Added URL test function
   - Added settings persistence

5. **background.js**
   - Added `saveImageFromIframe` action handler
   - Added `downloadImage()` function
   - Added `uploadToUrl()` function
   - Enhanced `handleSaveImage()` to support multiple save locations

---

## 🎯 How It Works

### Iframe Detection Flow:
```
1. User visits https://perchance.org/furry-ai
2. Page loads with multiple iframes from image-generation.perchance.org
3. Extension content script (iframe-handler.js) loads in each iframe
4. Script waits for image element with id="resultImgEl"
5. When image detected, adds "Save Image" button
6. User generates new image → button updates automatically
7. User clicks save → sends to background script
8. Background script processes based on save location setting
```

### Save Location Flow:
```
┌─────────────────────────────────────┐
│ User clicks "Save Image" button     │
└──────────────┬──────────────────────┘
               │
               v
┌─────────────────────────────────────┐
│ Check save location preference       │
└──────────────┬──────────────────────┘
               │
    ┌──────────┴──────────┬────────────────────┐
    │                     │                     │
    v                     v                     v
┌───────────┐      ┌──────────────┐     ┌─────────────┐
│ Download  │      │  Upload to   │     │  Save to    │
│ to Folder │      │  Custom URL  │     │  React App  │
└───────────┘      └──────────────┘     └─────────────┘
```

---

## 🔧 Configuration

### Setting Save Location:
1. Click extension icon in Chrome toolbar
2. Under "Save Location" section
3. Select one of:
   - 📱 Save to App (localhost)
   - 💾 Download to Folder
   - 🌐 Upload to URL

### For URL Upload:
1. Select "Upload to URL" option
2. Enter your endpoint: `https://your-server.com/upload`
3. Click "Test Connection" to verify
4. Images will POST with FormData:
   ```javascript
   {
     image: Blob,
     metadata: {
       prompt: string,
       timestamp: string,
       source: string,
       projectId: string (if set)
     }
   }
   ```

### Expected Server Response:
```json
{
  "success": true,
  "url": "https://your-server.com/images/abc123.png",
  "id": "abc123"
}
```

---

## 🧪 Testing the Updates

### Test 1: Iframe Button Injection
1. Go to https://perchance.org/furry-ai
2. Wait for page to load
3. Verify "Save Image" button appears on generated images
4. Generate new image
5. Verify button updates/stays visible

### Test 2: Download to Folder
1. Open extension popup
2. Select "💾 Download to Folder"
3. Go to Perchance generator
4. Generate and save image
5. Check `Downloads/kids-storybook/` folder
6. Verify file exists with correct naming

### Test 3: Upload to URL
1. Set up a test server endpoint
2. Open extension popup
3. Select "🌐 Upload to URL"
4. Enter your URL
5. Click "Test Connection" → should show success
6. Save image from Perchance
7. Verify image received on server

### Test 4: Save to App (Default)
1. Start React app: `npm start`
2. Create/select project in Workspace
3. Open extension popup
4. Select "📱 Save to App"
5. Choose active project
6. Save image from Perchance
7. Go to Assets page → verify image appears

---

## 📝 Permissions Added

```json
{
  "permissions": [
    "downloads"  // NEW: Required for downloading images
  ],
  "host_permissions": [
    "https://image-generation.perchance.org/*"  // NEW: iframe domain
  ]
}
```

---

## 🐛 Troubleshooting

### Button Not Appearing on Iframe?
- Check console for errors (F12)
- Verify you're on a page with image-generation.perchance.org iframes
- Reload the page after installing/updating extension
- Look for element with id="resultImgEl"

### Download Not Working?
- Check Chrome permissions: chrome://extensions/ → Details → Permissions
- Verify "downloads" permission is granted
- Check Chrome's download settings (not blocking)

### Upload Failing?
- Test URL with "Test Connection" button first
- Verify CORS headers on your server
- Check server accepts POST with FormData
- Review browser console for error details

### Image Not Appearing in App?
- Verify React app is running on localhost:3000
- Check that project is selected in extension popup
- Look at localStorage in browser DevTools
- Key format: `project_<id>_assets`

---

## 🚀 Installation/Update

If extension is already installed:
1. Go to chrome://extensions/
2. Find "Perchance ImageGen"
3. Click reload icon (🔄)
4. Test new features

If installing fresh:
1. Go to chrome://extensions/
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select: `/Users/Umishs4/Downloads/ecl/kids-storybook/chrome-extension`

---

## 📊 File Statistics

**Total Files**: 14 (+1 new)
**Total Lines**: ~1,500 (+250 new)
**New Features**: 3 major
**Updated Components**: 5

---

## 🎯 Next Steps

After testing:
1. ✅ Verify iframe detection works on all Perchance generators
2. ✅ Test all three save location modes
3. ✅ Ensure React app integration still works
4. 📝 Update user documentation
5. 🎨 Consider adding batch download option (Phase 2)
6. 🔐 Add authentication for URL uploads (Phase 2)

---

**Status**: ✅ READY FOR TESTING
**Version**: 1.1.0 (updated from 1.0.0)
**Date**: October 16, 2025
