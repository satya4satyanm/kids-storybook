import React, { useState, useEffect } from 'react';
import nlp from 'compromise';

const ReadabilityAnalyzer = ({ storyText, targetAgeGroup }) => {
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedAgeGroup, setSelectedAgeGroup] = useState(targetAgeGroup || '6-8');
  
  const ageGroups = [
    { id: '3-5', name: 'Early Readers (3-5 years)' },
    { id: '6-8', name: 'Developing Readers (6-8 years)' },
    { id: '9-12', name: 'Proficient Readers (9-12 years)' }
  ];
  
  // Simplified readability metrics for different age groups
  const readabilityMetrics = {
    '3-5': {
      maxSentenceLength: 8,
      maxWordLength: 5,
      maxSyllablesPerWord: 2,
      preferredVocabulary: ['simple', 'concrete', 'familiar'],
      recommendedTopics: ['daily life', 'animals', 'family', 'nature'],
      avoidTopics: ['abstract concepts', 'complex relationships', 'social issues']
    },
    '6-8': {
      maxSentenceLength: 12,
      maxWordLength: 7,
      maxSyllablesPerWord: 3,
      preferredVocabulary: ['everyday', 'some abstract', 'expanding'],
      recommendedTopics: ['adventures', 'school', 'friendship', 'simple mysteries'],
      avoidTopics: ['complex social issues', 'sophisticated themes']
    },
    '9-12': {
      maxSentenceLength: 20,
      maxWordLength: 9,
      maxSyllablesPerWord: 4,
      preferredVocabulary: ['diverse', 'descriptive', 'specific'],
      recommendedTopics: ['mysteries', 'science fiction', 'social relationships', 'world cultures'],
      avoidTopics: []
    }
  };
  
  const handleAnalyze = () => {
    if (!storyText || storyText.trim() === '') {
      return;
    }
    
    setIsAnalyzing(true);
    
    // In a real implementation, this would be more sophisticated
    setTimeout(() => {
      try {
        const doc = nlp(storyText);
        const sentences = doc.sentences().out('array');
        const words = storyText.split(/\s+/);
        
        const metrics = readabilityMetrics[selectedAgeGroup];
        
        // Calculate sentence length statistics
        const sentenceLengths = sentences.map(sentence => {
          const wordCount = sentence.split(/\s+/).length;
          return wordCount;
        });
        
        const avgSentenceLength = sentenceLengths.reduce((sum, len) => sum + len, 0) / sentenceLengths.length;
        const longSentences = sentenceLengths.filter(len => len > metrics.maxSentenceLength).length;
        const percentLongSentences = (longSentences / sentenceLengths.length) * 100;
        
        // Calculate word length statistics
        const wordLengths = words.map(word => word.replace(/[^a-zA-Z]/g, '').length).filter(len => len > 0);
        const avgWordLength = wordLengths.reduce((sum, len) => sum + len, 0) / wordLengths.length;
        const longWords = wordLengths.filter(len => len > metrics.maxWordLength).length;
        const percentLongWords = (longWords / wordLengths.length) * 100;
        
        // Calculate overall readability score (simplified)
        // 100 is perfect for the age group, 0 is completely inappropriate
        let readabilityScore = 100;
        
        // Penalize for too many long sentences
        if (percentLongSentences > 10) {
          readabilityScore -= (percentLongSentences - 10) * 2;
        }
        
        // Penalize for too many long words
        if (percentLongWords > 15) {
          readabilityScore -= (percentLongWords - 15) * 3;
        }
        
        // Ensure score is between 0 and 100
        readabilityScore = Math.max(0, Math.min(100, readabilityScore));
        
        setAnalysis({
          ageGroup: selectedAgeGroup,
          metrics,
          statistics: {
            sentenceCount: sentences.length,
            wordCount: words.length,
            avgSentenceLength,
            longSentences,
            percentLongSentences,
            avgWordLength,
            longWords,
            percentLongWords
          },
          readabilityScore,
          readabilityLevel: getReadabilityLevel(readabilityScore),
          improvements: generateImprovements(
            readabilityScore, 
            percentLongSentences, 
            percentLongWords, 
            selectedAgeGroup
          )
        });
        
        setIsAnalyzing(false);
      } catch (err) {
        console.error('Error analyzing text:', err);
        setIsAnalyzing(false);
      }
    }, 1200);
  };
  
  const getReadabilityLevel = (score) => {
    if (score >= 90) return 'Excellent';
    if (score >= 70) return 'Good';
    if (score >= 50) return 'Adequate';
    if (score >= 30) return 'Difficult';
    return 'Too Complex';
  };
  
  const generateImprovements = (score, longSentences, longWords, ageGroup) => {
    const improvements = [];
    
    if (score < 70) {
      if (longSentences > 20) {
        improvements.push({
          type: 'sentence',
          message: `Simplify sentences. Your story has ${Math.round(longSentences)}% long sentences, which may be difficult for ${ageGroups.find(ag => ag.id === ageGroup).name}.`
        });
      }
      
      if (longWords > 25) {
        improvements.push({
          type: 'vocabulary',
          message: `Use simpler words. Your story has ${Math.round(longWords)}% complex words, which may be challenging for ${ageGroups.find(ag => ag.id === ageGroup).name}.`
        });
      }
      
      if (improvements.length === 0) {
        improvements.push({
          type: 'general',
          message: `Consider adapting your content to better match the interests and reading level of ${ageGroups.find(ag => ag.id === ageGroup).name}.`
        });
      }
    } else {
      improvements.push({
        type: 'positive',
        message: `Your story is well-suited for ${ageGroups.find(ag => ag.id === ageGroup).name}!`
      });
    }
    
    return improvements;
  };
  
  // Effect to analyze text when it changes
  useEffect(() => {
    if (storyText) {
      handleAnalyze();
    }
  }, [selectedAgeGroup]); // Reanalyze when age group changes

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-bold mb-4">Readability Analyzer</h3>
      
      <div className="mb-6">
        <label className="block text-sm font-medium mb-1">Target Age Group</label>
        <div className="flex space-x-4">
          {ageGroups.map(group => (
            <label key={group.id} className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="ageGroup"
                value={group.id}
                checked={selectedAgeGroup === group.id}
                onChange={() => setSelectedAgeGroup(group.id)}
                className="mr-2"
              />
              {group.name}
            </label>
          ))}
        </div>
      </div>
      
      <button
        onClick={handleAnalyze}
        disabled={isAnalyzing || !storyText}
        className="px-4 py-2 bg-deepseablue text-white rounded hover:bg-blue-700 disabled:bg-gray-400 mb-6"
      >
        {isAnalyzing ? 'Analyzing...' : 'Analyze Readability'}
      </button>
      
      {analysis && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-medium">Readability Score</h4>
            <span 
              className={`font-bold px-3 py-1 rounded ${
                analysis.readabilityScore >= 70 ? 'bg-green-100 text-green-800' :
                analysis.readabilityScore >= 50 ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}
            >
              {analysis.readabilityScore}/100 - {analysis.readabilityLevel}
            </span>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-2.5 mb-6">
            <div 
              className={`h-2.5 rounded-full ${
                analysis.readabilityScore >= 70 ? 'bg-green-600' :
                analysis.readabilityScore >= 50 ? 'bg-yellow-500' :
                'bg-red-600'
              }`} 
              style={{ width: `${analysis.readabilityScore}%` }}
            ></div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-gray-50 p-3 rounded">
              <h5 className="font-medium text-sm mb-1">Key Statistics</h5>
              <div className="text-sm space-y-1">
                <p>Words: {analysis.statistics.wordCount}</p>
                <p>Sentences: {analysis.statistics.sentenceCount}</p>
                <p>Avg. words per sentence: {analysis.statistics.avgSentenceLength.toFixed(1)}</p>
                <p>Avg. characters per word: {analysis.statistics.avgWordLength.toFixed(1)}</p>
              </div>
            </div>
            
            <div className="bg-gray-50 p-3 rounded">
              <h5 className="font-medium text-sm mb-1">Recommendation for {ageGroups.find(ag => ag.id === selectedAgeGroup).name}</h5>
              <div className="text-sm space-y-1">
                <p>Ideal max sentence length: {analysis.metrics.maxSentenceLength} words</p>
                <p>Ideal max word length: {analysis.metrics.maxWordLength} characters</p>
                <p>Recommended vocabulary: {analysis.metrics.preferredVocabulary.join(', ')}</p>
              </div>
            </div>
          </div>
          
          <div>
            <h5 className="font-medium mb-2">Suggested Improvements</h5>
            <div className="space-y-3">
              {analysis.improvements.map((improvement, index) => (
                <div 
                  key={index} 
                  className={`p-3 rounded ${
                    improvement.type === 'positive' ? 'bg-green-50 border border-green-200' :
                    improvement.type === 'sentence' ? 'bg-yellow-50 border border-yellow-200' :
                    improvement.type === 'vocabulary' ? 'bg-orange-50 border border-orange-200' :
                    'bg-blue-50 border border-blue-200'
                  }`}
                >
                  {improvement.message}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReadabilityAnalyzer;
