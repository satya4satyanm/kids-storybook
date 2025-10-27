import React, { useState, useEffect } from 'react';
import nlp from 'compromise';

const StoryStatistics = ({ storyContent }) => {
  const [stats, setStats] = useState({
    wordCount: 0,
    sentenceCount: 0,
    avgWordsPerSentence: 0,
    readingLevel: 'Unknown',
    characterCount: 0,
    readingTime: 0,
    mostCommonWords: [],
    uniqueWords: 0,
    vocabulary: {
      easy: 0,
      medium: 0,
      hard: 0
    }
  });
  
  const [showDetails, setShowDetails] = useState(false);
  
  useEffect(() => {
    if (!storyContent || !storyContent.current) return;
    
    const textContent = storyContent.current.textContent || '';
    analyzeText(textContent);
  }, [storyContent]);
  
  const analyzeText = (text) => {
    if (!text || text.trim() === '') return;
    
    const doc = nlp(text);
    const words = text.trim().split(/\s+/);
    const sentences = doc.sentences().out('array');
    const wordCount = words.length;
    const sentenceCount = sentences.length;
    const avgWordsPerSentence = sentenceCount > 0 ? (wordCount / sentenceCount).toFixed(1) : 0;
    const characterCount = text.replace(/\s+/g, '').length;
    
    // Estimate reading time (average reading speed is ~200 words per minute for children)
    const readingTime = Math.ceil(wordCount / 200);
    
    // Count word frequency
    const wordFreq = {};
    words.forEach(word => {
      const cleanWord = word.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (cleanWord.length > 2) { // Ignore very short words
        wordFreq[cleanWord] = (wordFreq[cleanWord] || 0) + 1;
      }
    });
    
    // Get most common words
    const mostCommonWords = Object.entries(wordFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([word, count]) => ({ word, count }));
    
    // Count unique words
    const uniqueWords = Object.keys(wordFreq).length;
    
    // Estimate reading level
    let readingLevel = 'Early Reader (5-6 years)';
    if (avgWordsPerSentence > 8) {
      readingLevel = 'Intermediate Reader (7-8 years)';
    }
    if (avgWordsPerSentence > 12) {
      readingLevel = 'Advanced Reader (9-10 years)';
    }
    if (avgWordsPerSentence > 15) {
      readingLevel = 'Proficient Reader (11-12 years)';
    }
    
    // Simple vocabulary analysis (in a real app, would use a dictionary with age-appropriate word lists)
    const easyWords = words.filter(word => word.length <= 4).length;
    const hardWords = words.filter(word => word.length >= 8).length;
    const mediumWords = wordCount - easyWords - hardWords;
    
    setStats({
      wordCount,
      sentenceCount,
      avgWordsPerSentence,
      readingLevel,
      characterCount,
      readingTime,
      mostCommonWords,
      uniqueWords,
      vocabulary: {
        easy: Math.round((easyWords / wordCount) * 100),
        medium: Math.round((mediumWords / wordCount) * 100),
        hard: Math.round((hardWords / wordCount) * 100)
      }
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-5">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold">Story Statistics</h3>
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-sm text-blue-600 hover:underline"
        >
          {showDetails ? 'Hide Details' : 'Show Details'}
        </button>
      </div>
      
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-blue-50 p-3 rounded">
          <div className="text-sm text-gray-600">Word Count</div>
          <div className="text-2xl font-bold">{stats.wordCount}</div>
        </div>
        
        <div className="bg-green-50 p-3 rounded">
          <div className="text-sm text-gray-600">Reading Time</div>
          <div className="text-2xl font-bold">{stats.readingTime} min</div>
        </div>
        
        <div className="bg-purple-50 p-3 rounded">
          <div className="text-sm text-gray-600">Reading Level</div>
          <div className="text-lg font-bold">{stats.readingLevel}</div>
        </div>
        
        <div className="bg-yellow-50 p-3 rounded">
          <div className="text-sm text-gray-600">Sentences</div>
          <div className="text-2xl font-bold">{stats.sentenceCount}</div>
        </div>
      </div>
      
      {showDetails && (
        <div className="mt-6">
          <h4 className="font-medium mb-2">Detailed Analysis</h4>
          
          <div className="space-y-4">
            <div>
              <h5 className="text-sm font-medium text-gray-600">Vocabulary Distribution</h5>
              <div className="flex h-4 mt-2 overflow-hidden rounded">
                <div 
                  className="bg-green-500" 
                  style={{ width: `${stats.vocabulary.easy}%` }}
                  title={`Easy words: ${stats.vocabulary.easy}%`}
                ></div>
                <div 
                  className="bg-yellow-500" 
                  style={{ width: `${stats.vocabulary.medium}%` }}
                  title={`Medium words: ${stats.vocabulary.medium}%`}
                ></div>
                <div 
                  className="bg-red-500" 
                  style={{ width: `${stats.vocabulary.hard}%` }}
                  title={`Hard words: ${stats.vocabulary.hard}%`}
                ></div>
              </div>
              <div className="flex justify-between mt-1 text-xs text-gray-500">
                <span>Easy: {stats.vocabulary.easy}%</span>
                <span>Medium: {stats.vocabulary.medium}%</span>
                <span>Hard: {stats.vocabulary.hard}%</span>
              </div>
            </div>
            
            <div>
              <h5 className="text-sm font-medium text-gray-600">Most Common Words</h5>
              <div className="flex flex-wrap gap-2 mt-2">
                {stats.mostCommonWords.map((item, index) => (
                  <div key={index} className="px-2 py-1 text-sm bg-gray-100 rounded">
                    {item.word} <span className="text-xs text-gray-500">({item.count})</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Avg. words per sentence:</span>
                <span className="ml-2 font-medium">{stats.avgWordsPerSentence}</span>
              </div>
              
              <div>
                <span className="text-gray-600">Unique words:</span>
                <span className="ml-2 font-medium">{stats.uniqueWords}</span>
              </div>
              
              <div>
                <span className="text-gray-600">Character count:</span>
                <span className="ml-2 font-medium">{stats.characterCount}</span>
              </div>
              
              <div>
                <span className="text-gray-600">Unique words ratio:</span>
                <span className="ml-2 font-medium">
                  {stats.wordCount ? Math.round((stats.uniqueWords / stats.wordCount) * 100) : 0}%
                </span>
              </div>
            </div>
          </div>
          
          <div className="mt-4 pt-4 border-t">
            <h5 className="text-sm font-medium text-gray-600">Recommendations</h5>
            <ul className="list-disc pl-5 mt-2 text-sm text-gray-600">
              {stats.avgWordsPerSentence > 15 && (
                <li>Consider shortening some sentences for younger readers.</li>
              )}
              {stats.vocabulary.hard > 20 && (
                <li>The story uses many complex words. Consider simplifying vocabulary for the target age group.</li>
              )}
              {stats.wordCount < 50 && (
                <li>This story is quite short. Consider adding more content.</li>
              )}
              {stats.wordCount > 500 && (
                <li>This is a longer story. Consider breaking it into chapters.</li>
              )}
              {/* Default recommendations if none of the above apply */}
              {stats.avgWordsPerSentence <= 15 && stats.vocabulary.hard <= 20 && stats.wordCount >= 50 && stats.wordCount <= 500 && (
                <li>Your story length and complexity seem appropriate for the target age group.</li>
              )}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoryStatistics;
