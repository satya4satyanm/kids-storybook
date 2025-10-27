import React, { useState } from 'react';
import nlp from 'compromise';

const QuizGenerator = ({ storyText }) => {
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [quizType, setQuizType] = useState('multiple-choice');
  const [difficulty, setDifficulty] = useState('easy');
  const [questionCount, setQuestionCount] = useState(3);
  const [showQuiz, setShowQuiz] = useState(false);
  const [currentAnswers, setCurrentAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  const generateQuiz = () => {
    setIsGenerating(true);
    
    // In a real implementation, this would use NLP and AI to generate questions
    // For now, we'll use a simple approach based on the story content
    
    setTimeout(() => {
      try {
        const doc = nlp(storyText || "There was a baby elephant living in a thick forest! It saw a mini pond and jumped into it. The fish jumped out of the pond. There was a fishing hook which got stuck in the elephant's leg. Then the mommy elephant came and pulled her baby elephant.");
        
        // Extract entities and build questions based on them
        const animals = doc.match('(elephant|fish)').out('array');
        const places = doc.match('(forest|pond)').out('array');
        const actions = doc.match('#Verb').out('array');
        
        const questions = [];
        
        // Generate questions based on the extracted information
        if (animals.length > 0) {
          questions.push({
            id: 1,
            question: 'What animal is the main character of the story?',
            options: ['Elephant', 'Fish', 'Bird', 'Rabbit'],
            correctAnswer: 'Elephant'
          });
        }
        
        if (places.length > 0) {
          questions.push({
            id: 2,
            question: 'Where did the baby elephant see a pond?',
            options: ['In the forest', 'In the zoo', 'In the jungle', 'In the park'],
            correctAnswer: 'In the forest'
          });
        }
        
        if (actions.length > 0) {
          questions.push({
            id: 3,
            question: 'What happened when the baby elephant jumped into the pond?',
            options: [
              'The fish jumped out',
              'The water splashed everywhere',
              'It started to rain',
              'The pond dried up'
            ],
            correctAnswer: 'The fish jumped out'
          });
          
          questions.push({
            id: 4,
            question: 'What got stuck in the baby elephant\'s leg?',
            options: ['A fishing hook', 'A thorn', 'A rock', 'A rope'],
            correctAnswer: 'A fishing hook'
          });
          
          questions.push({
            id: 5,
            question: 'Who helped the baby elephant?',
            options: ['The mommy elephant', 'A fish', 'A bird', 'A hunter'],
            correctAnswer: 'The mommy elephant'
          });
        }
        
        // Add true/false questions
        questions.push({
          id: 6,
          question: 'The baby elephant was happy in the water.',
          options: ['True', 'False'],
          correctAnswer: 'False',
          type: 'true-false'
        });
        
        questions.push({
          id: 7,
          question: 'The mommy elephant pulled the baby elephant out of the pond.',
          options: ['True', 'False'],
          correctAnswer: 'True',
          type: 'true-false'
        });
        
        // Add fill-in-the-blank questions
        questions.push({
          id: 8,
          question: 'The baby elephant lived in a thick _______.',
          correctAnswer: 'forest',
          type: 'fill-in-blank'
        });
        
        questions.push({
          id: 9,
          question: 'When the elephant jumped into the pond, the _______ jumped out.',
          correctAnswer: 'fish',
          type: 'fill-in-blank'
        });
        
        // Filter based on difficulty and type
        let filteredQuestions = questions;
        
        if (difficulty === 'easy') {
          filteredQuestions = filteredQuestions.filter(q => q.id <= 5);
        } else if (difficulty === 'medium') {
          filteredQuestions = filteredQuestions.filter(q => q.id > 2 && q.id <= 7);
        } else { // hard
          filteredQuestions = filteredQuestions.filter(q => q.id >= 5);
        }
        
        if (quizType !== 'all') {
          filteredQuestions = filteredQuestions.filter(q => {
            if (quizType === 'multiple-choice') return !q.type || q.type === 'multiple-choice';
            return q.type === quizType;
          });
        }
        
        // Limit to requested question count
        filteredQuestions = filteredQuestions.slice(0, questionCount);
        
        setQuizQuestions(filteredQuestions);
        setIsGenerating(false);
        setShowQuiz(true);
        setShowResults(false);
        setCurrentAnswers({});
        
      } catch (error) {
        console.error('Error generating quiz:', error);
        setIsGenerating(false);
      }
    }, 1500);
  };
  
  const handleAnswerChange = (questionId, answer) => {
    setCurrentAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };
  
  const checkAnswers = () => {
    setShowResults(true);
  };
  
  const resetQuiz = () => {
    setQuizQuestions([]);
    setShowQuiz(false);
    setShowResults(false);
    setCurrentAnswers({});
  };
  
  const calculateScore = () => {
    let correctCount = 0;
    
    quizQuestions.forEach(question => {
      if (currentAnswers[question.id] === question.correctAnswer) {
        correctCount++;
      }
    });
    
    return {
      correct: correctCount,
      total: quizQuestions.length,
      percentage: Math.round((correctCount / quizQuestions.length) * 100)
    };
  };
  
  return (
    <div className="p-4 border rounded bg-white">
      <h3 className="text-xl font-bold mb-3">Quiz Generator</h3>
      
      {!showQuiz ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Quiz Type</label>
              <select
                value={quizType}
                onChange={(e) => setQuizType(e.target.value)}
                className="w-full p-2 border rounded"
              >
                <option value="multiple-choice">Multiple Choice</option>
                <option value="true-false">True/False</option>
                <option value="fill-in-blank">Fill in the Blank</option>
                <option value="all">All Types</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full p-2 border rounded"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Number of Questions</label>
            <input
              type="range"
              min="1"
              max="10"
              value={questionCount}
              onChange={(e) => setQuestionCount(parseInt(e.target.value))}
              className="w-full"
            />
            <div className="text-sm text-gray-600 text-right">{questionCount} questions</div>
          </div>
          
          <button
            onClick={generateQuiz}
            disabled={isGenerating}
            className="w-full py-2 bg-deepseablue text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
          >
            {isGenerating ? 'Generating Quiz...' : 'Generate Quiz'}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <h4 className="font-bold">Story Quiz</h4>
          
          {quizQuestions.map((question) => (
            <div key={question.id} className="p-3 border rounded bg-gray-50">
              <p className="font-medium mb-2">{question.question}</p>
              
              {(question.type === 'fill-in-blank') ? (
                <input
                  type="text"
                  value={currentAnswers[question.id] || ''}
                  onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                  placeholder="Type your answer..."
                  className="w-full p-2 border rounded"
                />
              ) : (
                <div className="space-y-2">
                  {question.options.map((option, index) => (
                    <label key={index} className="flex items-center">
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        checked={currentAnswers[question.id] === option}
                        onChange={() => handleAnswerChange(question.id, option)}
                        className="mr-2"
                      />
                      <span className={
                        showResults
                          ? option === question.correctAnswer
                            ? 'text-green-700 font-medium'
                            : currentAnswers[question.id] === option
                              ? 'text-red-700 line-through'
                              : ''
                          : ''
                      }>
                        {option}
                      </span>
                    </label>
                  ))}
                </div>
              )}
              
              {showResults && (
                <div className="mt-2 text-sm">
                  {question.type === 'fill-in-blank' ? (
                    <>
                      <p className="font-bold">Answer: {question.correctAnswer}</p>
                      {currentAnswers[question.id]?.toLowerCase() === question.correctAnswer.toLowerCase() ? (
                        <p className="text-green-600">Correct!</p>
                      ) : (
                        <p className="text-red-600">Incorrect</p>
                      )}
                    </>
                  ) : (
                    currentAnswers[question.id] === question.correctAnswer ? (
                      <p className="text-green-600">Correct!</p>
                    ) : (
                      <p className="text-red-600">Incorrect. The correct answer is: {question.correctAnswer}</p>
                    )
                  )}
                </div>
              )}
            </div>
          ))}
          
          {!showResults ? (
            <button
              onClick={checkAnswers}
              className="w-full py-2 bg-deepseablue text-white rounded hover:bg-blue-700"
            >
              Check Answers
            </button>
          ) : (
            <div>
              <div className="p-3 border rounded bg-blue-50 mb-4">
                <h4 className="font-bold">Your Results</h4>
                <div className="text-xl font-bold">
                  {calculateScore().correct} / {calculateScore().total} correct ({calculateScore().percentage}%)
                </div>
                
                {calculateScore().percentage >= 70 ? (
                  <p className="text-green-600 mt-2">Great job! You understood the story well!</p>
                ) : (
                  <p className="text-amber-600 mt-2">You might want to read the story again.</p>
                )}
              </div>
              
              <div className="flex gap-2">
                <button
                  onClick={resetQuiz}
                  className="flex-1 py-2 bg-gray-200 rounded hover:bg-gray-300"
                >
                  Try Another Quiz
                </button>
                
                <button
                  onClick={() => {setShowResults(false); setCurrentAnswers({});}}
                  className="flex-1 py-2 bg-deepseablue text-white rounded hover:bg-blue-700"
                >
                  Retry This Quiz
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      
      <div className="mt-4 text-xs text-gray-500">
        <p>Generate quizzes based on your storybook to test comprehension.</p>
      </div>
    </div>
  );
};

export default QuizGenerator;
