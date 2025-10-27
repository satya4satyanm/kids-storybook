# 🚀 Chrome Extension Installation Guide

## ✅ Extension is Ready!

Your **Perchance ImageGen** Chrome extension is fully configured and ready to install.

---

## 📦 Installation Steps

### 1. Open Chrome Extensions Page
- Open Google Chrome
- Navigate to: `chrome://extensions/`
- Or click: Menu (⋮) → Extensions → Manage Extensions

### 2. Enable Developer Mode
- Look for the **"Developer mode"** toggle in the top-right corner
- Turn it **ON** (it will turn blue)

### 3. Load the Extension
- Click the **"Load unpacked"** button (appears after enabling Developer mode)
- Navigate to your project folder
- Select the `chrome-extension` folder:
  ```
  /Users/Umishs4/Downloads/ecl/kids-storybook/chrome-extension
  ```
- Click **"Select"**

### 4. Verify Installation
You should see the extension card with:
- ✅ Name: **Perchance ImageGen**
- ✅ Version: 1.0.0
- ✅ Icon: Purple gradient "P" logo
- ✅ Status: Enabled (toggle on)

---

## 🎯 How to Use

### Step 1: Start Your React App
```bash
cd /Users/Umishs4/Downloads/ecl/kids-storybook
npm start
```

### Step 2: Create/Select a Project
1. Go to `http://localhost:3000`
2. Navigate to **Workspace**
3. Create a new project or select an existing one

### Step 3: Generate Images on Perchance
1. Open a new tab and go to any Perchance image generator:
   - https://perchance.org/ai-text-to-image-generator
   - https://perchance.org/ai-photo-generator
   - Or any other Perchance generator

2. **Auto-fill Feature**: 
   - Click the extension icon in Chrome toolbar
   - Select your project from the popup
   - Enter image description
   - Click "Send to Perchance" → form auto-fills!

3. **Save Generated Images**:
   - Generate your image on Perchance
   - Look for the **"💾 Save to Project"** floating button
   - Click it to save directly to your Storybook AI project

### Step 4: View Saved Images

1. Go back to your Storybook AI app
2. Navigate to **Assets** page
3. Your saved images appear automatically!


---

## 🔧 Extension Features

### ✨ What It Does

- 🔄 **Bidirectional Communication**: React app ↔ Chrome extension
- 📝 **Auto-fill Forms**: Send prompts from app to Perchance
- 💾 **One-Click Save**: Floating button on generated images
- 📁 **Project Organization**: Images saved to active project
- 🎨 **Metadata Capture**: Stores prompts and generation details
- 🔍 **Smart Detection**: Auto-detects Perchance image generators

### 🛠️ Extension Components

- **Background Worker**: Manages communication and storage
- **Content Script**: Injects UI on Perchance pages
- **Popup Interface**: Project selector and quick actions

---

## 🐛 Troubleshooting

### Extension Not Loading?

- Verify folder path is correct
- Check that all files exist (manifest.json, background.js, etc.)
- Look for errors on chrome://extensions/ page

### Can't See Save Button on Perchance?

- Refresh the Perchance page after installing extension
- Check that you're on a Perchance image generator page
- Verify extension is enabled in chrome://extensions/

### Communication Not Working?

- Ensure React app is running on `http://localhost:3000`
- Check browser console for errors (F12)
- Verify extension has proper permissions

### Need to Update Extension?

- Make changes to extension files
- Go to chrome://extensions/
- Click **reload** icon (🔄) on the extension card

---

## 🎨 Customizing Icons (Optional)

The extension currently uses placeholder SVG icons. To add custom icons:

1. Create PNG files (16x16, 48x48, 128x128 pixels)
2. Place them in `chrome-extension/icons/`
3. Update `manifest.json` to use `.png` instead of `.svg`
4. Reload extension in Chrome

**Icon Resources:**
- [Flaticon](https://www.flaticon.com/)
- [Icons8](https://icons8.com/)
- [Favicon.io](https://favicon.io/) - Generate from text/emoji

---

## 📚 Testing Workflow

### End-to-End Test

1. ✅ Start React app (`npm start`)
2. ✅ Create a project in Workspace
3. ✅ Open extension popup, verify project appears
4. ✅ Enter description, click "Send to Perchance"
5. ✅ Perchance opens with form filled
6. ✅ Generate image
7. ✅ Click "Save to Project" button
8. ✅ Check Assets page - image should appear
9. ✅ Verify metadata is saved

---

## 🎉 Success Indicators

You'll know everything is working when:
- ✅ Extension icon visible in Chrome toolbar
- ✅ Popup opens with project list
- ✅ Floating save button appears on Perchance
- ✅ Images save to correct project
- ✅ Assets library shows saved images

---

## 📝 Next Steps

Once installed and tested:
1. **Phase 1 Complete**: Chrome extension + React workspace ✅
2. **Test All Features**: Extension communication, image saving
3. **Move to Phase 2**: Character registry, templates, version control
4. **Optional**: Replace placeholder icons with custom designs

---

## 🆘 Need Help?

Check the documentation:
- `chrome-extension/README.md` - Extension documentation
- `QUICKSTART.md` - Quick start guide
- `SETUP.md` - Detailed setup instructions
- `PROGRESS.md` - Development progress tracker

---

**Ready to install?** Follow the steps above and start creating amazing children's books! 📚✨
