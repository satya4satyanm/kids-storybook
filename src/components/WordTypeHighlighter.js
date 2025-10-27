import React, { useState, useEffect } from 'react';
import nlp from 'compromise';

const WordTypeHighlighter = ({ text, onHighlightedTextChange }) => {
  const [highlightedText, setHighlightedText] = useState(text);
  const [activeTypes, setActiveTypes] = useState({
    nouns: false,
    verbs: false,
    adjectives: false,
    adverbs: false,
    prepositions: false
  });

  const wordTypeStyles = {
    nouns: { backgroundColor: '#FFEB3B', color: '#000' },
    verbs: { backgroundColor: '#A5D6A7', color: '#000' },
    adjectives: { backgroundColor: '#90CAF9', color: '#000' },
    adverbs: { backgroundColor: '#CE93D8', color: '#000' },
    prepositions: { backgroundColor: '#FFCCBC', color: '#000' }
  };

  const wordTypeLabels = {
    nouns: 'Nouns',
    verbs: 'Verbs',
    adjectives: 'Adjectives',
    adverbs: 'Adverbs',
    prepositions: 'Prepositions'
  };

  useEffect(() => {
    highlightWordTypes();
  }, [activeTypes, text]);

  const highlightWordTypes = () => {
    // Start with the original text
    let processedText = text;
    
    // If no types are active, return the original text
    if (!Object.values(activeTypes).some(Boolean)) {
      setHighlightedText(processedText);
      if (onHighlightedTextChange) onHighlightedTextChange(processedText);
      return;
    }

    try {
      const doc = nlp(processedText);
      
      // Process each word type that's active
      Object.entries(activeTypes).forEach(([type, isActive]) => {
        if (!isActive) return;
        
        let matches;
        switch (type) {
          case 'nouns':
            matches = doc.match('#Noun');
            break;
          case 'verbs':
            matches = doc.match('#Verb');
            break;
          case 'adjectives':
            matches = doc.match('#Adjective');
            break;
          case 'adverbs':
            matches = doc.match('#Adverb');
            break;
          case 'prepositions':
            matches = doc.match('#Preposition');
            break;
          default:
            matches = null;
        }
        
        if (matches) {
          // Get all terms that match this type
          const terms = matches.out('array');
          
          // Replace each term with a highlighted version
          terms.forEach(term => {
            const cleanTerm = term.trim(); // Remove any whitespace
            if (cleanTerm.length === 0) return;
            
            // Create a simple regex that respects word boundaries
            const regex = new RegExp(`\\b${cleanTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g');
            
            // Replace with highlighted version
            processedText = processedText.replace(
              regex, 
              `<span style="background-color: ${wordTypeStyles[type].backgroundColor}; color: ${wordTypeStyles[type].color};" data-word-type="${type}">${cleanTerm}</span>`
            );
          });
        }
      });
      
      // Update the highlighted text
      setHighlightedText(processedText);
      if (onHighlightedTextChange) onHighlightedTextChange(processedText);
    } catch (error) {
      console.error('Error highlighting word types:', error);
    }
  };

  const toggleWordType = (type) => {
    setActiveTypes(prev => ({
      ...prev,
      [type]: !prev[type]
    }));
  };

  return (
    <div className="p-4">
      <h3 className="text-lg font-bold mb-2">Word Type Highlighting</h3>
      
      <div className="flex flex-wrap gap-2 mb-4">
        {Object.entries(activeTypes).map(([type, isActive]) => (
          <button
            key={type}
            className={`px-3 py-1 text-sm rounded transition-colors ${
              isActive 
                ? 'text-black' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
            style={isActive ? wordTypeStyles[type] : {}}
            onClick={() => toggleWordType(type)}
          >
            {wordTypeLabels[type]}
          </button>
        ))}
      </div>
      
      <div className="mt-4">
        <label className="block text-sm font-medium mb-1">Preview:</label>
        <div 
          className="p-3 border rounded bg-white min-h-[80px]" 
          dangerouslySetInnerHTML={{ __html: highlightedText }}
        ></div>
      </div>
      
      <div className="mt-2 text-xs text-gray-500">
        <p>Click the buttons above to highlight different types of words in your story.</p>
      </div>
    </div>
  );
};

export default WordTypeHighlighter;
