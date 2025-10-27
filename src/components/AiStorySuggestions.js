import React, { useState } from 'react';
import { useProject } from '../contexts/ProjectContext';

const AiStorySuggestions = ({ onSelectSuggestion }) => {
  const [prompt, setPrompt] = useState('');
  const projectContext = useProject();
  const [ageGroup, setAgeGroup] = useState('3-5');
  const [theme, setTheme] = useState('adventure');
  const [isGenerating, setIsGenerating] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [model, setModel] = useState('openai/gpt-4o-mini');
  const [error, setError] = useState(null);

  // These would be actual AI-generated suggestions in a real implementation
  const demoSuggestions = {
    adventure: {
      '3-5': [
        {
          title: "Lily's Forest Adventure",
          summary: "Lily the squirrel goes on an adventure in the forest and makes new friends.",
          outline: [
            "Lily wakes up early and decides to explore",
            "She meets a friendly owl who gives her advice",
            "Lily helps a lost rabbit find its way home",
            "They all share berries and become friends"
          ]
        },
        {
          title: "The Brave Little Boat",
          summary: "A small wooden boat dreams of sailing across the big lake.",
          outline: [
            "The boat watches bigger boats sail every day",
            "A kind child helps the boat reach the water",
            "The boat faces small waves and overcomes fear",
            "The boat successfully crosses the lake and feels proud"
          ]
        }
      ],
      '6-8': [
        {
          title: "The Secret Cave",
          summary: "Two friends discover a mysterious cave that leads to an underground world.",
          outline: [
            "Maya and Leo find a hidden entrance behind waterfall",
            "They discover glowing crystals and ancient drawings",
            "They meet friendly creatures who need help",
            "The friends solve a puzzle and help save the underground city"
          ]
        }
      ]
    },
    fantasy: {
      '3-5': [
        {
          title: "The Dragon's New Friend",
          summary: "A lonely dragon learns that being different can be special.",
          outline: [
            "Pink dragon doesn't breathe fire like others",
            "Other dragons don't want to play with him",
            "He discovers he can create beautiful rainbows",
            "Others appreciate his unique gift and they become friends"
          ]
        }
      ]
    },
    educational: {
      '3-5': [
        {
          title: "Counting with Caterpillars",
          summary: "A colorful story that teaches numbers from 1 to 10.",
          outline: [
            "One caterpillar finds two leaves",
            "They meet three butterflies and four bees",
            "The group finds five flowers and six seeds",
            "Counting continues with different objects to ten"
          ]
        }
      ],
      '6-8': [
        {
          title: "Journey Through the Solar System",
          summary: "Join Astro the alien as he visits each planet in our solar system.",
          outline: [
            "Astro starts from the Sun and visits Mercury, the hottest planet",
            "Venus has thick clouds and Mars has red soil",
            "Jupiter is massive and Saturn has beautiful rings",
            "Uranus, Neptune and the dwarf planet Pluto complete the journey"
          ]
        }
      ]
    }
  };

  const generateSuggestions = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      let ideas = [];
      if (projectContext?.ai?.generateStoryIdeas) {
        try {
          ideas = await projectContext.ai.generateStoryIdeas({ theme, ageGroup, customPrompt: prompt, model });
        } catch (e) {
          console.warn('Backend AI suggestions failed', e);
        }
      }
      if (ideas.length === 0) {
        // Fallback to local demo if parsing failed
        if (demoSuggestions[theme] && demoSuggestions[theme][ageGroup]) {
          setSuggestions(demoSuggestions[theme][ageGroup]);
        } else {
          setSuggestions(demoSuggestions.adventure['3-5']);
        }
      } else {
        // Normalize outline field names
        const normalized = ideas.map(idea => ({
          title: idea.title || 'Untitled Idea',
            summary: idea.summary || idea.description || '',
            outline: idea.outline || idea.steps || []
        }));
        setSuggestions(normalized);
      }
    } catch (err) {
      console.error(err);
      setError(err.message.includes('Missing OpenRouter')
        ? 'OpenRouter API key missing. Create .env with REACT_APP_OPENROUTER_API_KEY=your_key and restart dev server.'
        : 'Failed to generate suggestions from OpenRouter. Using demo ideas.'
      );
      // Provide demo fallback
      if (demoSuggestions[theme] && demoSuggestions[theme][ageGroup]) {
        setSuggestions(demoSuggestions[theme][ageGroup]);
      } else {
        setSuggestions(demoSuggestions.adventure['3-5']);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectSuggestion = (suggestion) => {
    if (onSelectSuggestion) {
      onSelectSuggestion(suggestion);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-bold mb-4">AI Story Suggestions</h3>
      
      <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block text-sm font-medium mb-1">Story Theme</label>
        <select 
          value={theme} 
          onChange={(e) => setTheme(e.target.value)}
          className="w-full p-2 border rounded"
        >
          <option value="adventure">Adventure</option>
          <option value="fantasy">Fantasy</option>
          <option value="educational">Educational</option>
          <option value="friendship">Friendship</option>
          <option value="animals">Animals</option>
        </select>
        <div>
        <label className="block text-sm font-medium mb-1">Age Group</label>
        <select 
          value={ageGroup} 
          onChange={(e) => setAgeGroup(e.target.value)}
          className="w-full p-2 border rounded"
        >
          <option value="3-5">3-5 years</option>
          <option value="6-8">6-8 years</option>
          <option value="9-12">9-12 years</option>
        </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Model</label>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full p-2 border rounded"
          >
            <option value="deepseek/deepseek-chat-v3.1:free">deepseek/deepseek-chat-v3.1:free</option>
          </select>
        </div>
      </div>

      <div className="mb-2 text-xs text-gray-500">
        Uses OpenRouter API. Your key is never stored—only used client-side in dev (add a proxy for production).
      </div>
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Custom Prompt (Optional)</label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="E.g., A story about friendship between a cat and a dog"
          className="w-full p-2 border rounded h-24"
        />
      </div>
      
      <button 
        onClick={generateSuggestions}
        disabled={isGenerating}
        className="w-full py-2 bg-deepseablue text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
      >
        {isGenerating ? 'Generating...' : 'Generate Story Ideas'}
      </button>
      
      {error && (
        <div className="text-red-500 mt-2">{error}</div>
      )}
      
      {suggestions.length > 0 && (
        <div className="mt-6">
          <h4 className="font-bold mb-2">Suggested Stories:</h4>
          <div className="space-y-4">
            {suggestions.map((suggestion, index) => (
              <div 
                key={index} 
                className="p-4 border rounded hover:bg-blue-50 cursor-pointer"
                onClick={() => handleSelectSuggestion(suggestion)}
              >
                <h5 className="font-bold">{suggestion.title}</h5>
                <p className="text-sm mb-2">{suggestion.summary}</p>
                <div className="text-xs text-gray-600">
                  <strong>Outline:</strong>
                  <ul className="list-disc pl-5">
                    {suggestion.outline.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
                <button 
                  className="mt-2 text-sm px-3 py-1 bg-deepseablue text-white rounded"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectSuggestion(suggestion);
                  }}
                >
                  Use This Story
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AiStorySuggestions;
