# Quick Reference: Extension Updates

## ✅ What Changed

### 1. **Iframe Support**
- Works with https://perchance.org/furry-ai and similar iframe-based generators
- Detects images with id="resultImgEl" inside image-generation.perchance.org iframes
- Save button appears automatically on each iframe

### 2. **Three Save Options**
Choose in extension popup:
- **App**: Save to React app localStorage (default)
- **Folder**: Download to Downloads/kids-storybook/
- **URL**: Upload to your custom server endpoint

## 🚀 Quick Start

### Install/Update:
```bash
1. Open chrome://extensions/
2. Click reload (🔄) on "Perchance ImageGen"
3. Done!
```

### Test Iframe Feature:
```bash
1. Go to https://perchance.org/furry-ai
2. Generate an image
3. Look for "Save Image" button on iframe
4. Click to save
```

### Configure Save Location:
```bash
1. Click extension icon
2. Under "Save Location"
3. Select: App / Folder / URL
4. (If URL: enter endpoint and test)
```

## 📁 Files Changed

**New**: content-scripts/iframe-handler.js
**Updated**: manifest.json, popup/*, background.js

## 🔑 Key Features

### Iframe Handler
- Auto-detects `#resultImgEl`
- Observes image changes
- Positioned absolute button
- Hover effects

### Save Locations
- **App**: Requires project selection
- **Folder**: Auto-downloads as PNG
- **URL**: POST multipart/form-data

### URL Upload Format
```javascript
POST /your-endpoint
Content-Type: multipart/form-data

{
  image: Blob,
  metadata: {
    prompt: string,
    timestamp: string,
    source: string,
    projectId: string
  }
}
```

## 🧪 Test Checklist

- [ ] Iframe button appears on perchance.org/furry-ai
- [ ] Button updates when new image generated
- [ ] Download to folder works
- [ ] URL upload works (if configured)
- [ ] Save to app works (with project selected)
- [ ] Settings persist across sessions

## 🐛 Common Issues

**Button not showing?**
→ Refresh page, check id="resultImgEl" exists

**Download not working?**
→ Check downloads permission in chrome://extensions

**Upload failing?**
→ Test connection first, check CORS headers

**App save not working?**
→ Select project first, verify app is running

## 📊 Version Info

- **Version**: 1.1.0 (was 1.0.0)
- **New permissions**: downloads
- **New host**: image-generation.perchance.org
- **New files**: 1
- **Updated files**: 5

---

**Ready!** Reload extension and test on perchance.org/furry-ai 🎉
