import React, { useState, useEffect } from 'react';

const PuzzleBuilder = ({ storyContent }) => {
  const [puzzleType, setPuzzleType] = useState('jigsaw');
  const [puzzleImage, setPuzzleImage] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [difficulty, setDifficulty] = useState('easy');
  const [generatedPuzzle, setGeneratedPuzzle] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [customText, setCustomText] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [puzzlePieces, setPuzzlePieces] = useState([]);
  const [solvedPieces, setSolvedPieces] = useState([]);
  const [wordPuzzleWords, setWordPuzzleWords] = useState([]);
  
  const puzzleDifficultyMap = {
    'easy': { jigsawPieces: 9, wordCount: 5 },
    'medium': { jigsawPieces: 16, wordCount: 10 },
    'hard': { jigsawPieces: 25, wordCount: 15 }
  };

  // Extract images from story content for puzzle options
  useEffect(() => {
    if (storyContent && storyContent.current) {
      const images = storyContent.current.querySelectorAll('img');
      if (images.length > 0) {
        // Set the first image as default
        setSelectedImage(images[0].src);
      }
    }
  }, [storyContent]);

  const extractTextFromStory = () => {
    if (!storyContent || !storyContent.current) return '';
    return storyContent.current.textContent || '';
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      setSelectedImage(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const generateJigsawPuzzle = () => {
    if (!selectedImage) return;
    
    setIsGenerating(true);
    
    // Create an image element to work with
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const pieceCount = puzzleDifficultyMap[difficulty].jigsawPieces;
      const gridSize = Math.sqrt(pieceCount);
      const pieceWidth = img.width / gridSize;
      const pieceHeight = img.height / gridSize;
      
      const pieces = [];
      
      // Create a canvas for the full image (for preview)
      const fullCanvas = document.createElement('canvas');
      fullCanvas.width = img.width;
      fullCanvas.height = img.height;
      const fullCtx = fullCanvas.getContext('2d');
      fullCtx.drawImage(img, 0, 0);
      const fullImageData = fullCanvas.toDataURL('image/png');
      
      // Create individual pieces
      for (let y = 0; y < gridSize; y++) {
        for (let x = 0; x < gridSize; x++) {
          const pieceCanvas = document.createElement('canvas');
          pieceCanvas.width = pieceWidth;
          pieceCanvas.height = pieceHeight;
          const pieceCtx = pieceCanvas.getContext('2d');
          
          pieceCtx.drawImage(
            img, 
            x * pieceWidth, y * pieceHeight, 
            pieceWidth, pieceHeight, 
            0, 0, 
            pieceWidth, pieceHeight
          );
          
          pieces.push({
            id: `piece-${y * gridSize + x}`,
            src: pieceCanvas.toDataURL('image/png'),
            originalX: x,
            originalY: y,
            solved: false
          });
        }
      }
      
      // Shuffle the pieces
      const shuffledPieces = [...pieces].sort(() => Math.random() - 0.5);
      
      setPuzzlePieces(shuffledPieces);
      setGeneratedPuzzle({
        type: 'jigsaw',
        fullImage: fullImageData,
        difficulty,
        gridSize
      });
      setIsGenerating(false);
      setShowPreview(true);
    };
    
    img.onerror = () => {
      setIsGenerating(false);
      alert('Error loading image. Please try another one.');
    };
    
    img.src = selectedImage;
  };

  const generateWordPuzzle = () => {
    setIsGenerating(true);
    
    setTimeout(() => {
      try {
        const storyText = customText || extractTextFromStory();
        
        // Create a word search puzzle
        const words = storyText
          .split(/\s+/)
          .map(word => word.replace(/[^a-zA-Z]/g, ''))
          .filter(word => word.length >= 3)
          .map(word => word.toUpperCase());
        
        // Remove duplicates and limit by difficulty
        const uniqueWords = [...new Set(words)];
        const selectedWords = uniqueWords.slice(0, puzzleDifficultyMap[difficulty].wordCount);
        
        setWordPuzzleWords(selectedWords);
        
        // Create word search grid (in a real app, this would place words in various directions)
        const gridSize = difficulty === 'easy' ? 10 : (difficulty === 'medium' ? 15 : 20);
        
        // Generate puzzle with placed words (simplified for this demo)
        const wordGrid = Array(gridSize).fill().map(() => Array(gridSize).fill(''));
        
        // In a real implementation, words would be placed in various directions
        // and overlapping when possible
        
        // For demo purposes, we're just indicating that a puzzle was generated
        setGeneratedPuzzle({
          type: 'word',
          difficulty,
          gridSize,
          words: selectedWords
        });
        
        setIsGenerating(false);
        setShowPreview(true);
      } catch (err) {
        console.error('Error generating word puzzle:', err);
        setIsGenerating(false);
      }
    }, 1500);
  };
  
  const generateScramblePuzzle = () => {
    setIsGenerating(true);
    
    setTimeout(() => {
      try {
        const storyText = customText || extractTextFromStory();
        
        // Extract sentences
        const sentences = storyText.match(/[^.!?]+[.!?]+/g) || [];
        
        // Select sentences based on difficulty
        const selectedCount = difficulty === 'easy' ? 3 : (difficulty === 'medium' ? 5 : 8);
        const selectedSentences = sentences.slice(0, selectedCount);
        
        // For demo purposes, we're just indicating that a puzzle was generated
        setGeneratedPuzzle({
          type: 'scramble',
          difficulty,
          sentences: selectedSentences
        });
        
        setIsGenerating(false);
        setShowPreview(true);
      } catch (err) {
        console.error('Error generating scramble puzzle:', err);
        setIsGenerating(false);
      }
    }, 1500);
  };

  const handleGeneratePuzzle = () => {
    switch (puzzleType) {
      case 'jigsaw':
        generateJigsawPuzzle();
        break;
      case 'word':
        generateWordPuzzle();
        break;
      case 'scramble':
        generateScramblePuzzle();
        break;
      default:
        break;
    }
  };

  const handlePieceClick = (pieceId) => {
    // In a real implementation, this would handle puzzle piece selection and placement
    const updatedPieces = puzzlePieces.map(piece => 
      piece.id === pieceId ? { ...piece, solved: true } : piece
    );
    
    setPuzzlePieces(updatedPieces);
    setSolvedPieces([...solvedPieces, pieceId]);
    
    // Check if puzzle is complete
    if (updatedPieces.every(piece => piece.solved)) {
      setTimeout(() => {
        alert('Congratulations! You completed the puzzle!');
      }, 500);
    }
  };

  const renderPuzzlePreview = () => {
    if (!generatedPuzzle) return null;
    
    switch (generatedPuzzle.type) {
      case 'jigsaw':
        return (
          <div className="text-center">
            <h4 className="font-bold mb-2">Jigsaw Puzzle Preview</h4>
            <div className="mb-4">
              <img 
                src={generatedPuzzle.fullImage} 
                alt="Complete Puzzle" 
                className="max-h-48 mx-auto"
              />
            </div>
            
            {puzzlePieces.length > 0 && (
              <div className="border rounded p-4 bg-gray-50">
                <h5 className="font-medium mb-2">Click pieces to solve:</h5>
                <div className={`grid grid-cols-${generatedPuzzle.gridSize} gap-1 max-w-md mx-auto`}>
                  {puzzlePieces.map(piece => (
                    <div 
                      key={piece.id} 
                      className={`cursor-pointer border ${
                        piece.solved ? 'opacity-50' : 'hover:border-blue-500'
                      }`}
                      onClick={() => !piece.solved && handlePieceClick(piece.id)}
                    >
                      <img src={piece.src} alt="Puzzle Piece" />
                    </div>
                  ))}
                </div>
                <div className="mt-2 text-sm text-gray-500">
                  {solvedPieces.length} of {puzzlePieces.length} pieces placed
                </div>
              </div>
            )}
          </div>
        );
        
      case 'word':
        return (
          <div className="text-center">
            <h4 className="font-bold mb-2">Word Search Puzzle</h4>
            <p className="mb-4">Find these words in the puzzle:</p>
            <div className="flex flex-wrap gap-2 justify-center mb-4">
              {generatedPuzzle.words.map((word, index) => (
                <span key={index} className="px-2 py-1 bg-blue-100 rounded">
                  {word}
                </span>
              ))}
            </div>
            <p className="text-sm italic mb-4">(A {generatedPuzzle.gridSize}x{generatedPuzzle.gridSize} word search grid would be generated)</p>
            <button 
              className="px-4 py-2 bg-deepseablue text-white rounded"
              onClick={() => alert('In a full implementation, this would print the puzzle!')}
            >
              Print Puzzle
            </button>
          </div>
        );
        
      case 'scramble':
        return (
          <div className="text-center">
            <h4 className="font-bold mb-2">Sentence Scramble Puzzle</h4>
            <p className="mb-4">Unscramble these sentences from the story:</p>
            <div className="space-y-4 mb-4 max-w-md mx-auto text-left">
              {generatedPuzzle.sentences.map((sentence, index) => {
                // Create a simple scrambled version for demo
                const words = sentence.trim().split(' ');
                const scrambledWords = [...words].sort(() => Math.random() - 0.5);
                
                return (
                  <div key={index} className="border p-3 rounded bg-gray-50">
                    <p className="font-medium mb-1">Scrambled #{index + 1}:</p>
                    <p className="mb-2">{scrambledWords.join(' ')}</p>
                    <details className="text-sm">
                      <summary className="cursor-pointer text-blue-600">View answer</summary>
                      <p className="mt-2 text-green-700">{sentence}</p>
                    </details>
                  </div>
                );
              })}
            </div>
            <button 
              className="px-4 py-2 bg-deepseablue text-white rounded"
              onClick={() => alert('In a full implementation, this would print the puzzle!')}
            >
              Print Puzzle
            </button>
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-bold mb-4">Puzzle Builder</h3>
      
      <div className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium mb-1">Puzzle Type</label>
            <select 
              value={puzzleType} 
              onChange={(e) => setPuzzleType(e.target.value)}
              className="w-full p-2 border rounded"
            >
              <option value="jigsaw">Jigsaw Puzzle</option>
              <option value="word">Word Search</option>
              <option value="scramble">Sentence Scramble</option>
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
        
        {puzzleType === 'jigsaw' && (
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Puzzle Image</label>
            <div className="flex items-center gap-4">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="border rounded p-1"
              />
              {selectedImage && (
                <img 
                  src={selectedImage} 
                  alt="Selected" 
                  className="h-12 object-contain" 
                />
              )}
            </div>
          </div>
        )}
        
        {(puzzleType === 'word' || puzzleType === 'scramble') && (
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">
              Custom Text (Optional - will use story text if empty)
            </label>
            <textarea
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              className="w-full p-2 border rounded"
              rows="3"
              placeholder="Enter custom text for your puzzle, or leave empty to use story text"
            ></textarea>
          </div>
        )}
        
        <button 
          onClick={handleGeneratePuzzle}
          disabled={isGenerating || (puzzleType === 'jigsaw' && !selectedImage)}
          className="w-full py-2 bg-deepseablue text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {isGenerating ? 'Generating...' : 'Generate Puzzle'}
        </button>
      </div>
      
      {showPreview && (
        <div className="border-t pt-4">
          {renderPuzzlePreview()}
        </div>
      )}
    </div>
  );
};

export default PuzzleBuilder;
