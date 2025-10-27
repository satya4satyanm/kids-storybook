import React, { useRef } from 'react';
import { toPng, toJpeg } from 'html-to-image';
import { saveAs } from 'file-saver';
import html2pdf from 'html2pdf.js';

const ImageConverter = ({children}) => {
  // Export editable/selectable text PDF
  const handleExportEditablePDF = () => {
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: [580, 820] });
    // Try to extract plain text from the container
    const node = elementRef.current;
    let textContent = '';
    if (node) {
      textContent = node.innerText || node.textContent || '';
    }
    // Add text to PDF (simple layout)
    pdf.setFontSize(18);
    pdf.text(textContent, 40, 60, { maxWidth: 500 });
    pdf.save('editable-storybook.pdf');
  };
  const elementRef = useRef();

  const handleDownloadImage = async (format = 'png') => {
    const node = elementRef.current;
    try {
      let dataUrl;
      if (format === 'png') {
        dataUrl = await toPng(node, { quality: 5 });
      } else if (format === 'jpeg') {
        dataUrl = await toJpeg(node, { quality: 5 });
      }
      if (dataUrl) {
        saveAs(dataUrl, `download.${format}`);
      }
    } catch (error) {
      console.error('Error generating image:', error);
    }
  };

  const handleDownloadPDF = () => {
    const storyNode = document.getElementById('storybook-content');
    if (!storyNode) return;
    html2pdf()
      .from(storyNode)
      .set({
        margin: 10,
        filename: 'download.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      })
      .save();
  };

  return (
    <div>
      <style>{`
        .storybook-icon {
          vertical-align: middle;
          display: inline-block;
          line-height: 1;
          margin-bottom: 0px;
        }
        img.inline-img {
          display: inline-block;
          vertical-align: middle;
          margin: 0;
          padding: 0;
        }
      `}</style>
      <div
        ref={elementRef}
        style={{ margin: '0 auto', position: 'relative' }}
      >
        <div id="storybook-content">
          {children}
        </div>
      </div>
      <div className="mt-4 flex gap-2 justify-center">
        <button className='border px-2 py-1 mr-2' onClick={() => handleDownloadImage('png')}>Download as PNG</button>
        <button className='border px-2 py-1 mr-2' onClick={() => handleDownloadImage('jpeg')}>Download as JPEG</button>
        <button className='border px-2 py-1' onClick={handleDownloadPDF}>Download as PDF</button>
      </div>
    </div>
  );
};

export default ImageConverter;
