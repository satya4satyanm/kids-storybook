import React, { useState } from 'react';

const InteractiveElementsBuilder = ({ onAddElement }) => {
  const [selectedType, setSelectedType] = useState('clickable');
  const [showOptions, setShowOptions] = useState(false);
  const [elementOptions, setElementOptions] = useState({
    displayText: 'Click me!',
    actionType: 'reveal',
    revealContent: 'Hidden content revealed!',
    animationType: 'bounce',
    soundEffect: 'pop',
  });
  
  const elementTypes = [
    { id: 'clickable', name: 'Clickable Element' },
    { id: 'draggable', name: 'Draggable Element' },
    { id: 'revealable', name: 'Hidden Content' },
    { id: 'animation', name: 'Animated Element' },
    { id: 'sound', name: 'Sound Effect' },
  ];
  
  const animationTypes = [
    { id: 'bounce', name: 'Bounce' },
    { id: 'spin', name: 'Spin' },
    { id: 'shake', name: 'Shake' },
    { id: 'fade', name: 'Fade In/Out' },
    { id: 'grow', name: 'Grow/Shrink' },
  ];
  
  const actionTypes = [
    { id: 'reveal', name: 'Reveal Hidden Content' },
    { id: 'animate', name: 'Play Animation' },
    { id: 'sound', name: 'Play Sound' },
    { id: 'navigate', name: 'Go to Page' },
    { id: 'url', name: 'Open External Link' },
  ];
  
  const soundEffects = [
    { id: 'pop', name: 'Pop Sound' },
    { id: 'sparkle', name: 'Sparkle' },
    { id: 'animal', name: 'Animal Sound' },
    { id: 'cheer', name: 'Cheer' },
    { id: 'whoosh', name: 'Whoosh' },
  ];
  
  const handleOptionChange = (optionName, value) => {
    setElementOptions(prev => ({
      ...prev,
      [optionName]: value
    }));
  };
  
  const handleAddElement = () => {
    if (onAddElement) {
      // Combine the selectedType with options
      const element = {
        type: selectedType,
        ...elementOptions
      };
      
      onAddElement(element);
    }
    
    // Close options panel
    setShowOptions(false);
  };
  
  // Preview the interactive element
  const renderElementPreview = () => {
    const animationClass = elementOptions.animationType || 'bounce';
    
    switch (selectedType) {
      case 'clickable':
        return (
          <div 
            className={`p-4 bg-blue-100 rounded cursor-pointer text-center hover:bg-blue-200`}
            onClick={() => alert('Element clicked! This would trigger the selected action.')}
          >
            {elementOptions.displayText || 'Click me!'}
          </div>
        );
        
      case 'draggable':
        return (
          <div className="p-4 bg-green-100 rounded cursor-move text-center border-2 border-dashed border-green-400">
            {elementOptions.displayText || 'Drag me!'}
            <div className="text-xs text-gray-500">(Draggable in the actual storybook)</div>
          </div>
        );
        
      case 'revealable':
        return (
          <div className="relative">
            <div className="p-4 bg-purple-100 rounded cursor-pointer text-center">
              {elementOptions.displayText || 'Click to reveal!'}
            </div>
            <div className="p-2 text-xs text-gray-500 mt-2">
              Clicking would reveal: "{elementOptions.revealContent || 'Hidden content'}"
            </div>
          </div>
        );
        
      case 'animation':
        return (
          <div className={`p-4 bg-orange-100 rounded text-center animate-${animationClass}`}>
            {elementOptions.displayText || 'Animated element'}
          </div>
        );
        
      case 'sound':
        return (
          <div 
            className="p-4 bg-red-100 rounded cursor-pointer text-center"
            onClick={() => alert(`Sound effect would play: ${elementOptions.soundEffect || 'pop'}`)}
          >
            {elementOptions.displayText || 'Play sound!'}
            <div className="text-xs text-gray-500">(Click to preview)</div>
          </div>
        );
        
      default:
        return (
          <div className="p-4 bg-gray-100 rounded text-center">
            Element preview
          </div>
        );
    }
  };
  
  return (
    <div className="p-4 border rounded bg-white">
      <h3 className="text-lg font-bold mb-3">Interactive Elements</h3>
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Element Type</label>
        <select
          value={selectedType}
          onChange={(e) => {
            setSelectedType(e.target.value);
            setShowOptions(true);
          }}
          className="w-full p-2 border rounded"
        >
          {elementTypes.map(type => (
            <option key={type.id} value={type.id}>
              {type.name}
            </option>
          ))}
        </select>
      </div>
      
      {showOptions && (
        <div className="mb-4 space-y-3 p-3 bg-gray-50 rounded">
          <h4 className="font-medium">Configure Element</h4>
          
          <div>
            <label className="block text-sm font-medium mb-1">Display Text</label>
            <input
              type="text"
              value={elementOptions.displayText}
              onChange={(e) => handleOptionChange('displayText', e.target.value)}
              className="w-full p-2 border rounded"
              placeholder="Text to display"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Action Type</label>
            <select
              value={elementOptions.actionType}
              onChange={(e) => handleOptionChange('actionType', e.target.value)}
              className="w-full p-2 border rounded"
            >
              {actionTypes.map(type => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>
          
          {elementOptions.actionType === 'reveal' && (
            <div>
              <label className="block text-sm font-medium mb-1">Content to Reveal</label>
              <textarea
                value={elementOptions.revealContent}
                onChange={(e) => handleOptionChange('revealContent', e.target.value)}
                className="w-full p-2 border rounded"
                rows="2"
                placeholder="Hidden content to reveal"
              />
            </div>
          )}
          
          {(elementOptions.actionType === 'animate' || selectedType === 'animation') && (
            <div>
              <label className="block text-sm font-medium mb-1">Animation Type</label>
              <select
                value={elementOptions.animationType}
                onChange={(e) => handleOptionChange('animationType', e.target.value)}
                className="w-full p-2 border rounded"
              >
                {animationTypes.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          
          {(elementOptions.actionType === 'sound' || selectedType === 'sound') && (
            <div>
              <label className="block text-sm font-medium mb-1">Sound Effect</label>
              <select
                value={elementOptions.soundEffect}
                onChange={(e) => handleOptionChange('soundEffect', e.target.value)}
                className="w-full p-2 border rounded"
              >
                {soundEffects.map(sound => (
                  <option key={sound.id} value={sound.id}>
                    {sound.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}
      
      <div className="mb-4">
        <h4 className="font-medium mb-2">Preview</h4>
        {renderElementPreview()}
      </div>
      
      <div className="flex justify-end space-x-2">
        <button
          onClick={() => setShowOptions(!showOptions)}
          className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
        >
          {showOptions ? 'Hide Options' : 'Show Options'}
        </button>
        
        <button
          onClick={handleAddElement}
          className="px-4 py-2 bg-deepseablue text-white rounded hover:bg-blue-700"
        >
          Add to Story
        </button>
      </div>
      
      <div className="mt-4 border-t pt-4">
        <h4 className="font-medium mb-2">Added Elements</h4>
        <div className="text-sm text-gray-500">
          Elements you add will appear in your storybook and can be positioned by dragging them.
        </div>
        
        <div className="p-3 bg-gray-50 rounded mt-2 text-center text-sm">
          Click "Add to Story" to include interactive elements in your storybook.
        </div>
      </div>
    </div>
  );
};

export default InteractiveElementsBuilder;
