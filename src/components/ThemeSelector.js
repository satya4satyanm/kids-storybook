import React, { useState } from 'react';

const ThemeSelector = ({ onThemeChange }) => {
  const [activeTheme, setActiveTheme] = useState('standard');

  const themes = [
    { 
      id: 'standard', 
      name: 'Standard', 
      description: 'Classic storybook style',
      colors: {
        background: '#ffffff',
        text: '#333333',
        accent: '#3498db'
      },
      fontFamily: '"Patrick Hand", cursive'
    },
    { 
      id: 'retro', 
      name: 'Retro', 
      description: 'Vintage storybook feel',
      colors: {
        background: '#f9f2e7',
        text: '#5d4037',
        accent: '#d32f2f'
      },
      fontFamily: '"Amatic SC", cursive'
    },
    { 
      id: 'fantasy', 
      name: 'Fantasy', 
      description: 'Magical and enchanting',
      colors: {
        background: '#e8f5e9',
        text: '#1b5e20',
        accent: '#9c27b0'
      },
      fontFamily: '"Chewy", cursive'
    },
    { 
      id: 'space', 
      name: 'Space', 
      description: 'Cosmic adventure theme',
      colors: {
        background: '#263238',
        text: '#eceff1',
        accent: '#4fc3f7'
      },
      fontFamily: '"Exo 2", sans-serif'
    },
    { 
      id: 'underwater', 
      name: 'Underwater', 
      description: 'Ocean depths theme',
      colors: {
        background: '#e3f2fd',
        text: '#01579b',
        accent: '#00bcd4'
      },
      fontFamily: '"Quicksand", sans-serif'
    }
  ];

  const handleThemeClick = (themeId) => {
    setActiveTheme(themeId);
    const selectedTheme = themes.find(theme => theme.id === themeId);
    onThemeChange(selectedTheme);
  };

  return (
    <div className="p-4 border rounded bg-white">
      <h3 className="text-lg font-bold mb-3">Story Themes</h3>
      <div className="grid gap-2">
        {themes.map(theme => (
          <div 
            key={theme.id}
            className={`border rounded p-3 cursor-pointer transition-all ${activeTheme === theme.id ? 'border-2 border-deepseablue' : 'hover:bg-gray-50'}`}
            onClick={() => handleThemeClick(theme.id)}
            style={{
              backgroundColor: theme.colors.background,
              color: theme.colors.text
            }}
          >
            <h4 className="font-bold" style={{ fontFamily: theme.fontFamily }}>{theme.name}</h4>
            <p className="text-xs" style={{ color: theme.colors.text }}>{theme.description}</p>
            <div className="mt-1 flex items-center gap-1">
              <span className="block w-4 h-4 rounded-full" style={{ backgroundColor: theme.colors.accent }}></span>
              <span className="text-xs">Accent Color</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ThemeSelector;
