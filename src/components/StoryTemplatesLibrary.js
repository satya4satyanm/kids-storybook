import React, { useState } from 'react';

const StoryTemplatesLibrary = ({ onSelectTemplate }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [templates, setTemplates] = useState([
    {
      id: 'template1',
      title: 'Adventure in the Forest',
      category: 'adventure',
      ageGroup: '6-8',
      thumbnail: '/static/forest.png',
      pages: 4,
      description: 'A template for stories about forest adventures with animals.'
    },
    {
      id: 'template2',
      title: 'Space Exploration',
      category: 'scifi',
      ageGroup: '9-12',
      thumbnail: '/static/elephants.jpeg',
      pages: 6,
      description: 'A template for stories about space travel and alien worlds.'
    },
    {
      id: 'template3',
      title: 'Underwater Friends',
      category: 'animals',
      ageGroup: '3-5',
      thumbnail: '/static/fish.png',
      pages: 3,
      description: 'A template for stories about sea creatures and underwater adventures.'
    },
    {
      id: 'template4',
      title: 'Fairy Tale Kingdom',
      category: 'fantasy',
      ageGroup: '6-8',
      thumbnail: '/static/mammy.png',
      pages: 5,
      description: 'A template for classic fairy tales with princes, princesses, and magical creatures.'
    },
    {
      id: 'template5',
      title: 'My First Counting Book',
      category: 'educational',
      ageGroup: '0-2',
      thumbnail: '/static/ele.svg',
      pages: 10,
      description: 'A template for simple counting books for toddlers and young children.'
    }
  ]);
  
  const categories = [
    { id: 'all', name: 'All Categories' },
    { id: 'adventure', name: 'Adventure' },
    { id: 'animals', name: 'Animals' },
    { id: 'fantasy', name: 'Fantasy' },
    { id: 'educational', name: 'Educational' },
    { id: 'scifi', name: 'Sci-Fi' }
  ];
  
  const ageGroups = [
    { id: 'all', name: 'All Ages' },
    { id: '0-2', name: '0-2 years' },
    { id: '3-5', name: '3-5 years' },
    { id: '6-8', name: '6-8 years' },
    { id: '9-12', name: '9-12 years' }
  ];
  
  const filteredTemplates = templates.filter(template => {
    // Apply category filter
    if (selectedCategory !== 'all' && template.category !== selectedCategory) {
      return false;
    }
    
    // Apply search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        template.title.toLowerCase().includes(query) || 
        template.description.toLowerCase().includes(query) ||
        template.category.toLowerCase().includes(query)
      );
    }
    
    return true;
  });
  
  const handleSelectTemplate = (template) => {
    if (onSelectTemplate) {
      onSelectTemplate(template);
    }
  };
  
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-bold mb-4">Story Templates</h3>
      
      <div className="mb-6">
        <div className="flex items-center mb-4">
          <div className="flex-grow">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates..."
              className="w-full p-2 border rounded"
            />
          </div>
          <div className="ml-4">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="p-2 border rounded"
            >
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        {filteredTemplates.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No templates found matching your criteria.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTemplates.map(template => (
              <div
                key={template.id}
                className="border rounded overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => handleSelectTemplate(template)}
              >
                <div 
                  className="h-32 bg-cover bg-center" 
                  style={{ backgroundImage: `url(${template.thumbnail})` }}
                ></div>
                <div className="p-3">
                  <h4 className="font-bold">{template.title}</h4>
                  <div className="flex items-center text-xs text-gray-500 mb-2">
                    <span className="mr-3">{template.ageGroup} years</span>
                    <span className="mr-3">{template.pages} pages</span>
                    <span className="capitalize">{template.category}</span>
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-2">{template.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className="text-xs text-gray-500">
        Tip: Click on a template to use it as a starting point for your story.
      </div>
    </div>
  );
};

export default StoryTemplatesLibrary;
