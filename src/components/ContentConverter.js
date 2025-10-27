import React, { useState } from 'react';

const ContentConverter = () => {
  const [sourceType, setSourceType] = useState('text');
  const [targetType, setTargetType] = useState('image');
  const [content, setContent] = useState('');
  const [convertedContent, setConvertedContent] = useState(null);
  const [isConverting, setIsConverting] = useState(false);

  const contentTypes = [
    { id: 'text', name: 'Text' },
    { id: 'image', name: 'Image' },
    { id: 'audio', name: 'Audio' },
    { id: 'video', name: 'Video' },
    { id: 'interactive', name: 'Interactive App' }
  ];

  // Filter out the source type from target options
  const targetOptions = contentTypes.filter(type => type.id !== sourceType);

  const handleConvert = () => {
    setIsConverting(true);
    
    // Simulate conversion process
    setTimeout(() => {
      setIsConverting(false);
      
      // In a real implementation, this would call an API to convert the content
      // For now, we'll show a mock result
      if (sourceType === 'text' && targetType === 'image') {
        setConvertedContent({
          type: 'image',
          url: '/static/elephants.jpeg',
          alt: 'Generated from text'
        });
      } else if (sourceType === 'text' && targetType === 'audio') {
        setConvertedContent({
          type: 'audio',
          url: '#',
          description: 'Generated audio narration'
        });
      } else if (sourceType === 'text' && targetType === 'video') {
        setConvertedContent({
          type: 'video',
          url: '#',
          description: 'Generated story video'
        });
      } else {
        setConvertedContent({
          type: 'generic',
          description: `Converted from ${sourceType} to ${targetType}`
        });
      }
    }, 2000);
  };

  const renderContentInput = () => {
    switch (sourceType) {
      case 'text':
        return (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-32 p-2 border rounded"
            placeholder="Enter text to convert..."
          />
        );
      case 'image':
        return (
          <div className="p-4 border rounded bg-gray-50 text-center">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setContent(e.target.files[0])}
              className="mb-2"
            />
            <p className="text-sm text-gray-500">Upload an image to convert</p>
          </div>
        );
      case 'audio':
        return (
          <div className="p-4 border rounded bg-gray-50 text-center">
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => setContent(e.target.files[0])}
              className="mb-2"
            />
            <p className="text-sm text-gray-500">Upload an audio file to convert</p>
          </div>
        );
      case 'video':
        return (
          <div className="p-4 border rounded bg-gray-50 text-center">
            <input
              type="file"
              accept="video/*"
              onChange={(e) => setContent(e.target.files[0])}
              className="mb-2"
            />
            <p className="text-sm text-gray-500">Upload a video file to convert</p>
          </div>
        );
      default:
        return (
          <div className="p-4 border rounded bg-gray-50 text-center">
            <p>Unsupported content type</p>
          </div>
        );
    }
  };

  const renderConvertedContent = () => {
    if (!convertedContent) return null;

    switch (convertedContent.type) {
      case 'image':
        return (
          <div className="text-center">
            <img 
              src={convertedContent.url} 
              alt={convertedContent.alt}
              className="max-w-full h-auto mx-auto"
            />
            <p className="mt-2 text-sm">{convertedContent.alt}</p>
          </div>
        );
      case 'audio':
        return (
          <div className="text-center">
            <audio controls className="w-full">
              <source src={convertedContent.url} type="audio/mpeg" />
              Your browser does not support the audio element.
            </audio>
            <p className="mt-2 text-sm">{convertedContent.description}</p>
          </div>
        );
      case 'video':
        return (
          <div className="text-center">
            <div className="relative pt-[56.25%]">
              <div className="absolute top-0 left-0 w-full h-full bg-gray-200 flex items-center justify-center">
                <p>Video Preview (Mock)</p>
              </div>
            </div>
            <p className="mt-2 text-sm">{convertedContent.description}</p>
          </div>
        );
      default:
        return (
          <div className="p-4 border rounded bg-gray-50 text-center">
            <p>{convertedContent.description}</p>
          </div>
        );
    }
  };

  return (
    <div className="p-4 border rounded bg-white">
      <h3 className="text-xl font-bold mb-3">Content Converter</h3>

      <div className="grid grid-cols-12 gap-4 mb-4">
        <div className="col-span-5">
          <label className="block text-sm font-medium mb-1">From</label>
          <select
            value={sourceType}
            onChange={(e) => {
              setSourceType(e.target.value);
              setContent('');
              setConvertedContent(null);
            }}
            className="w-full p-2 border rounded"
          >
            {contentTypes.map(type => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </div>
        
        <div className="col-span-2 flex items-center justify-center">
          <div className="text-2xl">→</div>
        </div>
        
        <div className="col-span-5">
          <label className="block text-sm font-medium mb-1">To</label>
          <select
            value={targetType}
            onChange={(e) => {
              setTargetType(e.target.value);
              setConvertedContent(null);
            }}
            className="w-full p-2 border rounded"
          >
            {targetOptions.map(type => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Input Content</label>
        {renderContentInput()}
      </div>

      <button
        onClick={handleConvert}
        disabled={!content || isConverting}
        className="w-full py-2 bg-deepseablue text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
      >
        {isConverting ? 'Converting...' : 'Convert Content'}
      </button>

      {convertedContent && (
        <div className="mt-4">
          <h4 className="font-bold mb-2">Converted Content</h4>
          {renderConvertedContent()}
        </div>
      )}
      
      <div className="mt-4 text-xs text-gray-500">
        <p>Note: This feature would typically connect to a backend service or AI model that performs the actual content conversion.</p>
      </div>
    </div>
  );
};

export default ContentConverter;
