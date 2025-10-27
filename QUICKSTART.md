# Quick Start Guide

## 🚀 Getting Started in 5 Minutes

### Step 1: Start the React App

```bash
cd /Users/Umishs4/Downloads/ecl/kids-storybook
npm start
```

The app will open at `http://localhost:3000`

### Step 2: Load Chrome Extension

1. Open Chrome
2. Go to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked"
5. Select the `chrome-extension` folder:
   ```
   /Users/Umishs4/Downloads/ecl/kids-storybook/chrome-extension
   ```

### Step 3: Try the New Workspace

You now have two ways to use the app:

#### Option A: New Workspace View (Recommended)
Visit: `http://localhost:3000/workspace` (or we can set this as default)

This includes:
- Project Dashboard
- Asset Library  
- Chrome Extension Integration

#### Option B: Original Storybook Editor
Visit: `http://localhost:3000` (your existing app)

### Step 4: Create Your First Project

1. Click "New Project" button
2. Enter project details:
   - Title: "My First Storybook"
   - Target Age: 5-8 years
   - Reading Level: Grade 2
3. Click "Create Project"

### Step 5: Generate Your First Image

1. Go to "Assets" tab
2. Click "Generate with AI"
3. Enter a prompt:
   ```
   A friendly purple dragon playing in a magical forest, 
   colorful children's book illustration style
   ```
4. Click "Open Perchance"
5. On Perchance, generate the image
6. Click the floating "Save to Project" button
7. Return to your app - image is now in Asset Library!

## 🎯 What You Can Do Now

### Project Management
- ✅ Create unlimited projects
- ✅ Switch between projects
- ✅ Track project stats
- ✅ Delete projects

### Asset Management
- ✅ Generate images with AI (via Perchance)
- ✅ Save images to projects
- ✅ View asset metadata
- ✅ Search and filter assets
- ✅ Delete unwanted assets
- ✅ Download images

### Chrome Extension
- ✅ Select active project
- ✅ View project stats
- ✅ Quick access to app
- ✅ Auto-save from Perchance

## 📱 Using Both Apps Together

You can integrate the workspace into your existing app:

### Option 1: Add Workspace Tab
Add to your existing navigation:

```javascript
// In your existing App.js
import WorkspaceApp from './WorkspaceApp';

// Add to your tab/view system
<Tab label="Workspace">
  <WorkspaceApp />
</Tab>
```

### Option 2: Separate Routes
Use React Router to have both:

```javascript
import { BrowserRouter, Routes, Route } from 'react-router-dom';

<BrowserRouter>
  <Routes>
    <Route path="/" element={<YourExistingApp />} />
    <Route path="/workspace" element={<WorkspaceApp />} />
  </Routes>
</BrowserRouter>
```

### Option 3: Keep Separate
Run them as two separate views:
- `/` - Your original storybook editor
- `/workspace` - New project management system

## 🔗 Linking Them Together

To integrate asset library with your existing editor:

```javascript
// In your editor component
import { useProject } from './contexts/ProjectContext';

function YourEditor() {
  const { assets } = useProject();
  
  // Now you can use saved images in your editor
  return (
    <div>
      {assets.map(asset => (
        <img key={asset.id} src={asset.url} alt={asset.prompt} />
      ))}
    </div>
  );
}
```

## 🎨 Next Steps

1. **Customize styling** to match your existing app
2. **Add more integration points** between workspace and editor
3. **Test the full workflow** from project → generate → edit → export
4. **Add extension icons** (see chrome-extension/icons/README.md)
5. **Start Phase 2** features (Character Registry, Templates)

## 📚 Documentation

- `idea.md` - Full feature roadmap
- `SETUP.md` - Detailed setup instructions
- `PROGRESS.md` - Implementation status
- `chrome-extension/README.md` - Extension documentation

## ❓ Common Questions

**Q: Can I use my existing projects?**
A: The new workspace uses a different data structure. You can migrate data or keep them separate.

**Q: Do I need the Chrome extension?**
A: Not required, but highly recommended for the Perchance integration.

**Q: Can I customize the UI?**
A: Yes! All CSS files are modular. Edit colors, fonts, layouts as needed.

**Q: Is my data saved?**
A: Currently uses localStorage. Phase 2 will add cloud sync.

**Q: Can I use without Perchance?**
A: Yes! You can manually upload images or use other AI tools.

## 🐛 Need Help?

Check these files:
- Browser console for errors
- Chrome extension console
- Network tab for API issues

Or review:
- `SETUP.md` for troubleshooting
- GitHub issues (if available)

---

**You're all set! Start creating amazing children's books! 🎉**
