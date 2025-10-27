# Placeholder Icons

For the Chrome extension to work properly, you need to add icon files.

## Quick Setup

### Option 1: Use Emoji/Text Icons (Temporary)
Create simple colored squares as placeholders until you have proper icons.

### Option 2: Use Free Icon Resources
Download icons from:
- [Flaticon](https://www.flaticon.com/) (free with attribution)
- [Icons8](https://icons8.com/) (free tier available)
- [Font Awesome](https://fontawesome.com/) (free icons)

### Required Icon Files

Place these files in the `chrome-extension/icons/` directory:

```
icons/
├── icon16.png   (16x16 pixels)
├── icon48.png   (48x48 pixels)
└── icon128.png  (128x128 pixels)
```

### Icon Design Suggestions

**Theme:** Children's book / Storybook
**Colors:** Purple gradient (#667eea to #764ba2)
**Elements:** Book, pen, or sparkles

**Simple Design Ideas:**
1. Open book with a sparkle
2. Storybook with a quill pen
3. Book with stars around it
4. Stylized "S" for Storybook

## Temporary Solution

Until you create icons, you can use online tools to generate them:

1. **Favicon Generator:** https://favicon.io/
   - Use text: "📚" or "KB" (Kids Book)
   - Select purple colors
   - Download and rename files

2. **Canva:** https://www.canva.com/
   - Create 128x128 design
   - Resize for other dimensions
   - Export as PNG

## Installation

After creating icons:

```bash
# Place them in the icons folder
cp your-icon-16.png chrome-extension/icons/icon16.png
cp your-icon-48.png chrome-extension/icons/icon48.png
cp your-icon-128.png chrome-extension/icons/icon128.png

# Reload the extension in Chrome
# chrome://extensions/ → Click reload button
```

## Note

The extension will still work without icons, but Chrome will show:
- A generic puzzle piece icon
- "Missing icon" warnings in the console

These warnings don't affect functionality but should be fixed before production release.
