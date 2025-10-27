import React, { useState, useRef } from 'react';

const VideoGenerator = ({ storyContent }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [videoUrl, setVideoUrl] = useState(null);
  const [settings, setSettings] = useState({
    duration: 30,
    includeVoiceover: true,
    includeMusic: true,
    style: 'cartoon'
  });
  
  const videoRef = useRef(null);
  
  const handleSettingChange = (setting, value) => {
    setSettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };
  
  const generateVideo = () => {
    // In a real implementation, this would connect to a backend service
    // that would generate the actual video. For now, we'll simulate the process.
    setIsGenerating(true);
    setProgress(0);
    
    // Mock video generation with progress updates
    const interval = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev + 10;
        if (newProgress >= 100) {
          clearInterval(interval);
          setIsGenerating(false);
          
          // In a real implementation, this would be a URL returned from your backend
          setVideoUrl('/static/sample-video.mp4');
          
          return 100;
        }
        return newProgress;
      });
    }, 500);
  };
  
  const styleOptions = [
    { id: 'cartoon', name: 'Cartoon Style' },
    { id: 'realistic', name: 'Realistic' },
    { id: 'watercolor', name: 'Watercolor' },
    { id: 'pixar', name: 'Pixar-like 3D' },
    { id: 'retro', name: 'Retro Animation' }
  ];
  
  return (
    <div className="p-4 border rounded bg-white">
      <h3 className="text-xl font-bold mb-3">Story Video Generator</h3>
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Video Duration (seconds)</label>
        <input
          type="range"
          min="10"
          max="120"
          value={settings.duration}
          onChange={(e) => handleSettingChange('duration', parseInt(e.target.value, 10))}
          className="w-full"
        />
        <div className="text-sm text-gray-600 text-right">{settings.duration} seconds</div>
      </div>
      
      <div className="mb-4">
        <label className="flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={settings.includeVoiceover}
            onChange={(e) => handleSettingChange('includeVoiceover', e.target.checked)}
            className="mr-2"
          />
          Include Voiceover Narration
        </label>
      </div>
      
      <div className="mb-4">
        <label className="flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={settings.includeMusic}
            onChange={(e) => handleSettingChange('includeMusic', e.target.checked)}
            className="mr-2"
          />
          Include Background Music
        </label>
      </div>
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Animation Style</label>
        <select
          value={settings.style}
          onChange={(e) => handleSettingChange('style', e.target.value)}
          className="w-full p-2 border rounded"
        >
          {styleOptions.map(option => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      </div>
      
      {!isGenerating && !videoUrl ? (
        <button
          onClick={generateVideo}
          className="w-full py-2 bg-deepseablue text-white rounded hover:bg-blue-700"
        >
          Generate Video
        </button>
      ) : isGenerating ? (
        <div>
          <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2">
            <div 
              className="bg-deepseablue h-2.5 rounded-full" 
              style={{width: `${progress}%`}}
            ></div>
          </div>
          <p className="text-sm text-center">Generating video... {progress}%</p>
        </div>
      ) : null}
      
      {videoUrl && (
        <div className="mt-4">
          <h4 className="font-bold mb-2">Your Generated Video</h4>
          <div className="relative pt-[56.25%]">
            <video
              ref={videoRef}
              className="absolute top-0 left-0 w-full h-full rounded"
              controls
            >
              <source src={videoUrl} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
          <div className="mt-2 text-center">
            <a
              href={videoUrl}
              download="storybook-video.mp4"
              className="text-deepseablue hover:underline"
            >
              Download Video
            </a>
          </div>
        </div>
      )}
      
      <div className="mt-4 text-xs text-gray-500">
        <p>Note: This feature would typically connect to a backend service that generates videos from your story images and text.</p>
      </div>
    </div>
  );
};

export default VideoGenerator;
