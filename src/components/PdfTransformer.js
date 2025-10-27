import React, { useState } from 'react';

const PdfTransformer = () => {
  const [pdfFile, setPdfFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [fileName, setFileName] = useState('');
  const [extractionOptions, setExtractionOptions] = useState({
    extractText: true,
    extractImages: true,
    preserveLayout: false
  });
  const [processedContent, setProcessedContent] = useState(null);
  const [importProgress, setImportProgress] = useState(0);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
      setError('Please select a PDF file.');
      return;
    }
    
    setFileName(file.name);
    setPdfFile(file);
    setError(null);
  };

  const handleOptionChange = (option) => {
    setExtractionOptions(prev => ({
      ...prev,
      [option]: !prev[option]
    }));
  };

  const processFile = () => {
    if (!pdfFile) return;
    
    setIsProcessing(true);
    setImportProgress(0);
    setError(null);
    
    // Simulate processing with progress updates
    const totalSteps = 10;
    let currentStep = 0;
    
    const processInterval = setInterval(() => {
      currentStep++;
      setImportProgress(Math.round((currentStep / totalSteps) * 100));
      
      if (currentStep >= totalSteps) {
        clearInterval(processInterval);
        
        // Simulate extracted content
        setTimeout(() => {
          setProcessedContent({
            title: fileName.replace('.pdf', ''),
            pages: 3,
            text: [
              "Once upon a time, there was a little elephant who loved to play in the forest.",
              "The elephant made many friends including birds, rabbits, and a wise old turtle.",
              "They all had wonderful adventures together, learning about friendship and nature."
            ],
            images: extractionOptions.extractImages ? [
              { width: 200, height: 150, description: "Illustration of a forest scene" },
              { width: 180, height: 150, description: "Illustration of animals playing" }
            ] : []
          });
          
          setIsProcessing(false);
        }, 1500);
      }
    }, 300);
  };

  const importToStory = () => {
    if (!processedContent) return;
    
    alert(`In a real implementation, this would import the processed content into your storybook!\n\nTitle: ${processedContent.title}\nPages: ${processedContent.pages}\nText length: ${processedContent.text.join(' ').length} characters\nImages: ${processedContent.images.length}`);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-bold mb-4">PDF Transformer</h3>
      
      <div className="mb-6">
        <p className="text-gray-600 mb-4">
          Transform PDF storybooks into editable content that you can customize in the editor.
        </p>
        
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center mb-4">
          <input
            id="file-upload"
            name="file-upload"
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            className="sr-only"
          />
          <label
            htmlFor="file-upload"
            className="cursor-pointer flex flex-col items-center justify-center"
          >
            <svg 
              className="mx-auto h-12 w-12 text-gray-400" 
              stroke="currentColor" 
              fill="none" 
              viewBox="0 0 48 48"
            >
              <path 
                d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
              />
            </svg>
            <p className="text-sm text-gray-600">
              <span className="font-medium text-deepseablue">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-gray-500 mt-1">PDF files only</p>
          </label>
          
          {fileName && (
            <div className="mt-3 text-sm">
              Selected: <span className="font-medium">{fileName}</span>
            </div>
          )}
        </div>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        
        <div className="mb-4">
          <h4 className="font-bold mb-2">Extraction Options</h4>
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={extractionOptions.extractText}
                onChange={() => handleOptionChange('extractText')}
                className="mr-2"
              />
              Extract Text Content
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={extractionOptions.extractImages}
                onChange={() => handleOptionChange('extractImages')}
                className="mr-2"
              />
              Extract Images
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={extractionOptions.preserveLayout}
                onChange={() => handleOptionChange('preserveLayout')}
                className="mr-2"
              />
              Preserve PDF Layout (when possible)
            </label>
          </div>
        </div>
        
        <button 
          onClick={processFile}
          disabled={!pdfFile || isProcessing}
          className="w-full py-2 bg-deepseablue text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {isProcessing ? 'Processing PDF...' : 'Process PDF'}
        </button>
      </div>
      
      {isProcessing && (
        <div className="mb-6">
          <h4 className="font-bold mb-2">Processing PDF</h4>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div 
              className="bg-deepseablue h-2.5 rounded-full" 
              style={{ width: `${importProgress}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            {importProgress}% complete
          </p>
        </div>
      )}
      
      {processedContent && !isProcessing && (
        <div className="border-t pt-4">
          <h4 className="font-bold mb-2">Extracted Content</h4>
          
          <div className="bg-gray-50 p-4 rounded mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium">Title:</span>
              <span>{processedContent.title}</span>
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium">Pages:</span>
              <span>{processedContent.pages}</span>
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium">Extracted Text:</span>
              <span>{processedContent.text.length} paragraphs</span>
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium">Extracted Images:</span>
              <span>{processedContent.images.length} images</span>
            </div>
          </div>
          
          <div className="mb-4">
            <h5 className="font-medium mb-2">Preview:</h5>
            <div className="border rounded p-3 max-h-60 overflow-y-auto">
              {processedContent.text.map((paragraph, index) => (
                <p key={index} className="mb-2">{paragraph}</p>
              ))}
              {processedContent.images.length > 0 && (
                <div className="mt-2">
                  <p className="text-sm font-medium mb-1">Images:</p>
                  <div className="flex flex-wrap gap-2">
                    {processedContent.images.map((image, index) => (
                      <div key={index} className="border p-1">
                        <div 
                          className="bg-gray-200 flex items-center justify-center"
                          style={{
                            width: Math.min(image.width, 100),
                            height: Math.min(image.height, 100)
                          }}
                        >
                          <svg 
                            className="text-gray-400" 
                            width="24" 
                            height="24" 
                            viewBox="0 0 24 24" 
                            fill="none" 
                            stroke="currentColor"
                          >
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                            <circle cx="8.5" cy="8.5" r="1.5"></circle>
                            <polyline points="21 15 16 10 5 21"></polyline>
                          </svg>
                        </div>
                        <p className="text-xs mt-1 text-center">{image.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          
          <button 
            onClick={importToStory}
            className="w-full py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Import to Story Editor
          </button>
        </div>
      )}
    </div>
  );
};

export default PdfTransformer;
