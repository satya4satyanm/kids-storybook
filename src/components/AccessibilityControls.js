import React, { useState } from 'react';

const AccessibilityControls = ({ onApplySettings }) => {
  const [settings, setSettings] = useState({
    fontSize: 'medium',
    highContrast: false,
    dyslexicFont: false,
    lineSpacing: 'normal',
    readAloud: false,
    simplifiedLanguage: false,
    altTextLevel: 'basic'
  });

  const handleSettingChange = (setting, value) => {
    const newSettings = {
      ...settings,
      [setting]: value
    };
    
    setSettings(newSettings);
    
    if (onApplySettings) {
      onApplySettings(newSettings);
    }
  };
  
  const fontSizeOptions = [
    { value: 'small', label: 'Small' },
    { value: 'medium', label: 'Medium' },
    { value: 'large', label: 'Large' },
    { value: 'x-large', label: 'Extra Large' }
  ];
  
  const lineSpacingOptions = [
    { value: 'tight', label: 'Tight' },
    { value: 'normal', label: 'Normal' },
    { value: 'relaxed', label: 'Relaxed' },
    { value: 'loose', label: 'Loose' }
  ];
  
  const altTextOptions = [
    { value: 'basic', label: 'Basic Descriptions' },
    { value: 'detailed', label: 'Detailed Descriptions' },
    { value: 'educational', label: 'Educational Context' }
  ];

  return (
    <div className="p-4 border rounded bg-white">
      <h3 className="text-lg font-bold mb-3">Accessibility Options</h3>
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Text Size</label>
        <div className="grid grid-cols-4 gap-1">
          {fontSizeOptions.map(option => (
            <button
              key={option.value}
              onClick={() => handleSettingChange('fontSize', option.value)}
              className={`py-1 px-2 border rounded text-sm ${
                settings.fontSize === option.value 
                  ? 'bg-deepseablue text-white' 
                  : 'bg-white hover:bg-gray-100'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Line Spacing</label>
        <div className="grid grid-cols-4 gap-1">
          {lineSpacingOptions.map(option => (
            <button
              key={option.value}
              onClick={() => handleSettingChange('lineSpacing', option.value)}
              className={`py-1 px-2 border rounded text-sm ${
                settings.lineSpacing === option.value 
                  ? 'bg-deepseablue text-white' 
                  : 'bg-white hover:bg-gray-100'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Toggle Features</label>
        <div className="space-y-2">
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={settings.highContrast}
              onChange={(e) => handleSettingChange('highContrast', e.target.checked)}
              className="mr-2"
            />
            High Contrast Mode
          </label>
          
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={settings.dyslexicFont}
              onChange={(e) => handleSettingChange('dyslexicFont', e.target.checked)}
              className="mr-2"
            />
            Dyslexia-Friendly Font
          </label>
          
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={settings.readAloud}
              onChange={(e) => handleSettingChange('readAloud', e.target.checked)}
              className="mr-2"
            />
            Read Aloud Feature
          </label>
          
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={settings.simplifiedLanguage}
              onChange={(e) => handleSettingChange('simplifiedLanguage', e.target.checked)}
              className="mr-2"
            />
            Simplified Language
          </label>
        </div>
      </div>
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Image Alt Text Detail Level</label>
        <select
          value={settings.altTextLevel}
          onChange={(e) => handleSettingChange('altTextLevel', e.target.value)}
          className="w-full p-2 border rounded"
        >
          {altTextOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      
      <div className="p-4 border rounded bg-gray-50">
        <h4 className="text-sm font-bold mb-1">Preview</h4>
        <div 
          className={`
            p-3 border rounded bg-white 
            ${settings.highContrast ? 'text-white bg-black' : ''}
            ${settings.dyslexicFont ? 'font-dyslexic' : ''}
          `} 
          style={{ 
            fontSize: {
              'small': '0.875rem',
              'medium': '1rem',
              'large': '1.25rem',
              'x-large': '1.5rem'
            }[settings.fontSize],
            lineHeight: {
              'tight': '1.25',
              'normal': '1.5',
              'relaxed': '1.75',
              'loose': '2'
            }[settings.lineSpacing],
            fontFamily: settings.dyslexicFont ? 'Comic Neue, sans-serif' : 'inherit'
          }}
        >
          <p>
            Once upon a time, a little elephant discovered a magical pond in the forest.
            {settings.simplifiedLanguage ? (
              <span> The elephant jumped in the water and had fun.</span>
            ) : (
              <span> The curious elephant enthusiastically plunged into the refreshing water and frolicked joyfully.</span>
            )}
          </p>
          
          <div className="flex items-center mt-2">
            <img src="/static/ele.svg" alt={
              settings.altTextLevel === 'basic' ? "An elephant" :
              settings.altTextLevel === 'detailed' ? "A cartoon baby elephant with big ears and a happy expression" :
              "A baby elephant (scientific name: Elephas maximus), which is the largest land mammal with distinctive trunk and ears"
            } className="h-10 mr-2" />
            <span>This is a baby elephant.</span>
          </div>
        </div>
      </div>
      
      <div className="mt-4 text-xs text-gray-500">
        <p>These settings help make your storybook more accessible to readers with different needs.</p>
        <p>The W3C Web Content Accessibility Guidelines (WCAG) recommend providing options for text size, contrast, and alternative content formats.</p>
      </div>
    </div>
  );
};

export default AccessibilityControls;
