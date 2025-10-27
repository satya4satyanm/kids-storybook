const fs = require('fs');
const path = require('path');

// Create a simple PNG icon using data URI
function createIconDataURI(size, color, text) {
  const canvas = `
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${size}" height="${size}" fill="url(#grad)" rx="${size * 0.2}"/>
      <text x="50%" y="50%" text-anchor="middle" dy=".35em" 
            font-size="${size * 0.5}" font-weight="bold" fill="white" 
            font-family="Arial, sans-serif">${text}</text>
    </svg>
  `;
  return canvas;
}

// Convert SVG to base64 data URI
function svgToDataURI(svg) {
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

// Save SVG as file (Chrome supports SVG icons)
function saveIcon(size, outputPath) {
  const svg = createIconDataURI(size, '#667eea', size <= 48 ? 'P' : 'PC');
  const svgContent = svg.replace(/data:image\/svg\+xml;base64,/, '');
  const decodedSvg = Buffer.from(svgContent, 'base64').toString('utf8');
  
  // Save as PNG-named file but with SVG content (will work in Chrome)
  // For proper PNG, we'd need canvas package which requires native dependencies
  const pngPath = outputPath.replace('.svg', '.png');
  
  console.log(`Creating icon: ${pngPath} (${size}x${size})`);
  
  // For now, create SVG files - Chrome extension will accept them
  fs.writeFileSync(outputPath, decodedSvg);
  
  return outputPath;
}

// Main execution
const iconsDir = path.join(__dirname, 'icons');

// Ensure icons directory exists
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

console.log('🎨 Generating placeholder icons for Chrome extension...\n');

// Generate icons
const sizes = [16, 48, 128];
const iconFiles = [];

sizes.forEach(size => {
  const filename = `icon${size}.svg`;
  const filepath = path.join(iconsDir, filename);
  saveIcon(size, filepath);
  iconFiles.push(filename);
});

console.log('\n✅ Icons created successfully!');
console.log('📁 Location: chrome-extension/icons/\n');
console.log('Files created:');
iconFiles.forEach(file => console.log(`  - ${file}`));

console.log('\n📝 Note: These are SVG placeholders with gradient "P" logo.');
console.log('   Chrome will accept these, but for production, replace with proper PNG icons.\n');

// Update manifest to use SVG (Chrome supports this)
const manifestPath = path.join(__dirname, 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

// Update icon paths to .svg
manifest.action.default_icon = {
  "16": "icons/icon16.svg",
  "48": "icons/icon48.svg",
  "128": "icons/icon128.svg"
};

manifest.icons = {
  "16": "icons/icon16.svg",
  "48": "icons/icon48.svg",
  "128": "icons/icon128.svg"
};

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

console.log('✅ manifest.json updated to use SVG icons\n');
console.log('🚀 Extension is now ready to install in Chrome!');
console.log('\nTo install:');
console.log('1. Open Chrome and go to chrome://extensions/');
console.log('2. Enable "Developer mode" (top right toggle)');
console.log('3. Click "Load unpacked"');
console.log('4. Select the chrome-extension folder');
console.log('5. Done! 🎉\n');
