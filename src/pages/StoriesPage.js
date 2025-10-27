import React, { useState } from 'react';
import StoryCreator from '../components/StoryCreator';
import StoriesList from '../components/StoriesList';

const StoriesPage = () => {
  const [activeTab, setActiveTab] = useState('generate');

  return (
    <div className="container mx-auto p-4 space-y-6">
      <h1 className="text-3xl font-bold mb-4">Stories</h1>
      
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab('generate')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'generate'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Generate
          </button>
          <button
            onClick={() => setActiveTab('generated')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'generated'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Generated Stories
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'generate' && <StoryCreator />}
      {activeTab === 'generated' && <StoriesList />}
    </div>
  );
};

export default StoriesPage;
