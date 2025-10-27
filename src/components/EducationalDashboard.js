import React, { useState } from 'react';
import LearningObjectives from './LearningObjectives';
import QuizGenerator from './QuizGenerator';
import FlashcardsBuilder from './FlashcardsBuilder';
import PuzzleBuilder from './PuzzleBuilder';
import StoryStatistics from './StoryStatistics';
import ReadabilityAnalyzer from './ReadabilityAnalyzer';
import StudentProgressTracker from './StudentProgressTracker';

const EducationalDashboard = ({ storyContent }) => {
  const [activeTab, setActiveTab] = useState('overview');
  
  const extractStoryText = () => {
    if (!storyContent || !storyContent.current) return '';
    return storyContent.current.textContent || '';
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="flex border-b">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-3 font-medium ${
            activeTab === 'overview'
              ? 'border-b-2 border-deepseablue text-deepseablue'
              : 'text-gray-500'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('objectives')}
          className={`px-4 py-3 font-medium ${
            activeTab === 'objectives'
              ? 'border-b-2 border-deepseablue text-deepseablue'
              : 'text-gray-500'
          }`}
        >
          Learning Objectives
        </button>
        <button
          onClick={() => setActiveTab('assessment')}
          className={`px-4 py-3 font-medium ${
            activeTab === 'assessment'
              ? 'border-b-2 border-deepseablue text-deepseablue'
              : 'text-gray-500'
          }`}
        >
          Assessment Tools
        </button>
        <button
          onClick={() => setActiveTab('activities')}
          className={`px-4 py-3 font-medium ${
            activeTab === 'activities'
              ? 'border-b-2 border-deepseablue text-deepseablue'
              : 'text-gray-500'
          }`}
        >
          Learning Activities
        </button>
        <button
          onClick={() => setActiveTab('analysis')}
          className={`px-4 py-3 font-medium ${
            activeTab === 'analysis'
              ? 'border-b-2 border-deepseablue text-deepseablue'
              : 'text-gray-500'
          }`}
        >
          Content Analysis
        </button>
        <button
          onClick={() => setActiveTab('progress')}
          className={`px-4 py-3 font-medium ${
            activeTab === 'progress'
              ? 'border-b-2 border-deepseablue text-deepseablue'
              : 'text-gray-500'
          }`}
        >
          Student Progress
        </button>
      </div>

      <div className="p-6">
        {activeTab === 'overview' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Educational Dashboard</h2>
            <p className="mb-4">
              Welcome to the Educational Dashboard for your storybook. This
              dashboard provides tools to enhance the educational value of your
              story for children.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="border rounded-lg p-5 bg-blue-50">
                <h3 className="text-lg font-bold mb-2">Learning Objectives</h3>
                <p className="text-gray-600 mb-4">
                  Define and track educational goals for your story.
                </p>
                <button
                  onClick={() => setActiveTab('objectives')}
                  className="px-4 py-2 bg-deepseablue text-white rounded"
                >
                  Manage Objectives
                </button>
              </div>
              
              <div className="border rounded-lg p-5 bg-green-50">
                <h3 className="text-lg font-bold mb-2">Assessment Tools</h3>
                <p className="text-gray-600 mb-4">
                  Create quizzes and tests to assess children's understanding.
                </p>
                <button
                  onClick={() => setActiveTab('assessment')}
                  className="px-4 py-2 bg-green-600 text-white rounded"
                >
                  Create Assessments
                </button>
              </div>
              
              <div className="border rounded-lg p-5 bg-purple-50">
                <h3 className="text-lg font-bold mb-2">Learning Activities</h3>
                <p className="text-gray-600 mb-4">
                  Build interactive games and puzzles based on your story.
                </p>
                <button
                  onClick={() => setActiveTab('activities')}
                  className="px-4 py-2 bg-purple-600 text-white rounded"
                >
                  Create Activities
                </button>
              </div>
              
              <div className="border rounded-lg p-5 bg-yellow-50">
                <h3 className="text-lg font-bold mb-2">Content Analysis</h3>
                <p className="text-gray-600 mb-4">
                  Analyze reading level and get suggestions for improvement.
                </p>
                <button
                  onClick={() => setActiveTab('analysis')}
                  className="px-4 py-2 bg-yellow-600 text-white rounded"
                >
                  Analyze Content
                </button>
              </div>
              
              <div className="border rounded-lg p-5 bg-red-50">
                <h3 className="text-lg font-bold mb-2">Student Progress</h3>
                <p className="text-gray-600 mb-4">
                  Track student engagement and learning outcomes.
                </p>
                <button
                  onClick={() => setActiveTab('progress')}
                  className="px-4 py-2 bg-red-600 text-white rounded"
                >
                  Track Progress
                </button>
              </div>
            </div>
            
            <div className="border-t pt-6">
              <h3 className="text-lg font-bold mb-3">Story Statistics</h3>
              <StoryStatistics storyContent={storyContent} />
            </div>
          </div>
        )}

        {activeTab === 'objectives' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Learning Objectives</h2>
            <LearningObjectives storyContent={storyContent} />
          </div>
        )}

        {activeTab === 'assessment' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Assessment Tools</h2>
            <div className="mb-8">
              <h3 className="text-xl font-bold mb-4">Quiz Generator</h3>
              <QuizGenerator storyText={extractStoryText()} />
            </div>
          </div>
        )}

        {activeTab === 'activities' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Learning Activities</h2>
            
            <div className="mb-8">
              <h3 className="text-xl font-bold mb-4">Flashcards</h3>
              <FlashcardsBuilder storyContent={storyContent} />
            </div>
            
            <div className="mt-10">
              <h3 className="text-xl font-bold mb-4">Puzzles</h3>
              <PuzzleBuilder storyContent={storyContent} />
            </div>
          </div>
        )}

        {activeTab === 'analysis' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Content Analysis</h2>
            
            <div className="mb-8">
              <ReadabilityAnalyzer storyText={extractStoryText()} />
            </div>
            
            <div className="mt-10">
              <StoryStatistics storyContent={storyContent} />
            </div>
          </div>
        )}
        
        {activeTab === 'progress' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Student Progress Tracker</h2>
            <StudentProgressTracker />
          </div>
        )}
      </div>
    </div>
  );
};

export default EducationalDashboard;
