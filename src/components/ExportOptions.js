import React, { useState } from 'react';
import { toPng, toJpeg, toBlob, toSvg } from 'html-to-image';
import { saveAs } from 'file-saver';

const ExportOptions = ({ contentRef }) => {
  const [exportFormat, setExportFormat] = useState('pdf');
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    if (!contentRef.current) return;
    
    setIsExporting(true);
    
    try {
      switch (exportFormat) {
        case 'png':
          const pngDataUrl = await toPng(contentRef.current, { quality: 0.95 });
          saveAs(pngDataUrl, 'storybook.png');
          break;
        
        case 'jpeg':
          const jpegDataUrl = await toJpeg(contentRef.current, { quality: 0.95 });
          saveAs(jpegDataUrl, 'storybook.jpeg');
          break;
          
        case 'svg':
          const svgDataUrl = await toSvg(contentRef.current);
          saveAs(svgDataUrl, 'storybook.svg');
          break;
          
        case 'pdf':
          // For PDF we'll convert to PNG first, then use a PDF library
          const imgBlob = await toBlob(contentRef.current);
          if (imgBlob) {
            // In a real implementation, you would use a PDF library like jsPDF
            // Here's a simplified approach that just saves the image for now
            saveAs(imgBlob, 'storybook.pdf');
          }
          break;
          
        case 'interactive':
          // Save as HTML
          const htmlContent = `
            <!DOCTYPE html>
            <html lang="en">
              <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Interactive Storybook</title>
                <link href="https://fonts.googleapis.com/css2?family=Patrick+Hand&display=swap" rel="stylesheet">
                <style>
                  body { font-family: 'Patrick Hand', cursive; }
                  .storybook-container { max-width: 800px; margin: 0 auto; padding: 20px; }
                  .char { height: 30px; display: inline-block; vertical-align: middle; }
                </style>
              </head>
              <body>
                <div class="storybook-container">
                  ${contentRef.current.innerHTML}
                </div>
                <script>
                  // Simple interactivity example
                  document.querySelectorAll('img.char').forEach(img => {
                    img.addEventListener('click', function() {
                      this.style.transform = this.style.transform === 'scale(1.5)' 
                        ? 'scale(1)' 
                        : 'scale(1.5)';
                    });
                  });
                </script>
              </body>
            </html>
          `;
          
          const blob = new Blob([htmlContent], { type: 'text/html' });
          saveAs(blob, 'interactive-storybook.html');
          break;
            
        default:
          console.error('Unsupported export format');
      }
    } catch (error) {
      console.error('Error exporting storybook:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="p-4 border rounded">
      <h3 className="text-lg font-bold mb-3">Export Options</h3>
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Export Format</label>
        <select 
          value={exportFormat} 
          onChange={(e) => setExportFormat(e.target.value)}
          className="w-full p-2 border rounded"
        >
          <option value="pdf">PDF Document</option>
          <option value="png">PNG Image</option>
          <option value="jpeg">JPEG Image</option>
          <option value="svg">SVG Vector</option>
          <option value="interactive">Interactive HTML</option>
        </select>
      </div>
      
      <button 
        onClick={handleExport}
        disabled={isExporting}
        className="w-full py-2 bg-deepseablue text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
      >
        {isExporting ? 'Exporting...' : 'Export Storybook'}
      </button>
      
      <div className="mt-3 text-xs text-gray-600">
        {exportFormat === 'interactive' && (
          <p>Interactive HTML allows readers to click on images and elements for basic interactivity.</p>
        )}
        {exportFormat === 'pdf' && (
          <p>PDF format is ideal for printing or sharing your storybook with others.</p>
        )}
      </div>
    </div>
  );
};

export default ExportOptions;
