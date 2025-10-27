import React, { useState, useEffect } from 'react';
import nlp from 'compromise';

const FlashcardsBuilder = ({ storyContent }) => {
  const [flashcards, setFlashcards] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [cardType, setCardType] = useState('vocabulary');
  const [customFlashcard, setCustomFlashcard] = useState({ front: '', back: '', image: null });
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [editIndex, setEditIndex] = useState(null);
  const [studyMode, setStudyMode] = useState(false);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Extract text from story content for automatic flashcard generation
  const extractStoryText = () => {
    if (!storyContent || !storyContent.current) return '';
    
    // Get all text nodes from story content
    const textContent = storyContent.current.textContent || '';
    return textContent;
  };

  const generateFlashcards = () => {
    setIsGenerating(true);
    
    const storyText = extractStoryText();
    
    // In a real implementation, this would use more sophisticated NLP
    // For now, we'll use a simple approach to extract key terms
    
    setTimeout(() => {
      try {
        const doc = nlp(storyText);
        let newCards = [];
        
        if (cardType === 'vocabulary') {
          // Find nouns and create vocabulary flashcards
          const nouns = doc.nouns().out('array');
          const uniqueNouns = [...new Set(nouns.map(n => n.toLowerCase()))].slice(0, 5);
          
          newCards = uniqueNouns.map(noun => ({
            front: noun,
            back: `A ${noun} is an important part of the story.`,
            image: null
          }));
        } else if (cardType === 'character') {
          // Find proper nouns (likely character names)
          const characters = doc.match('#ProperNoun').out('array');
          const uniqueCharacters = [...new Set(characters)].slice(0, 3);
          
          newCards = uniqueCharacters.map(character => ({
            front: character,
            back: `${character} is a character in the story.`,
            image: null
          }));
        } else if (cardType === 'concept') {
          // Sample concepts from the story
          newCards = [
            {
              front: 'Where does the baby elephant live?',
              back: 'In a thick forest',
              image: null
            },
            {
              front: 'What happened to the baby elephant in the pond?',
              back: 'A fishing hook got stuck in its leg',
              image: null
            }
          ];
        }
        
        setFlashcards(prev => [...prev, ...newCards]);
        setIsGenerating(false);
      } catch (err) {
        console.error('Error generating flashcards:', err);
        setIsGenerating(false);
      }
    }, 1500);
  };

  const handleAddCustomFlashcard = () => {
    if (customFlashcard.front.trim() === '' || customFlashcard.back.trim() === '') {
      return;
    }
    
    if (editIndex !== null) {
      // Editing existing flashcard
      const updatedFlashcards = [...flashcards];
      updatedFlashcards[editIndex] = { ...customFlashcard };
      setFlashcards(updatedFlashcards);
      setEditIndex(null);
    } else {
      // Adding new flashcard
      setFlashcards(prev => [...prev, { ...customFlashcard }]);
    }
    
    // Reset form
    setCustomFlashcard({ front: '', back: '', image: null });
    setShowCustomForm(false);
  };

  const handleEditCard = (index) => {
    setCustomFlashcard({ ...flashcards[index] });
    setEditIndex(index);
    setShowCustomForm(true);
  };

  const handleDeleteCard = (index) => {
    const updatedFlashcards = flashcards.filter((_, i) => i !== index);
    setFlashcards(updatedFlashcards);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      setCustomFlashcard(prev => ({ ...prev, image: event.target.result }));
    };
    reader.readAsDataURL(file);
  };

  const nextCard = () => {
    setFlipped(false);
    setTimeout(() => {
      setCurrentCardIndex((prev) => (prev + 1) % flashcards.length);
    }, 300);
  };

  const prevCard = () => {
    setFlipped(false);
    setTimeout(() => {
      setCurrentCardIndex((prev) => 
        prev === 0 ? flashcards.length - 1 : prev - 1
      );
    }, 300);
  };

  const startStudyMode = () => {
    if (flashcards.length === 0) return;
    setCurrentCardIndex(0);
    setFlipped(false);
    setStudyMode(true);
  };

  const exportFlashcards = () => {
    // Create a CSV format for export
    let csvContent = "front,back\n";
    flashcards.forEach(card => {
      csvContent += `"${card.front}","${card.back}"\n`;
    });
    
    // Create and trigger download
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', 'flashcards.csv');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-bold mb-4">Flashcards Builder</h3>
      
      {!studyMode ? (
        <div>
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <label className="block text-sm font-medium mb-1">Flashcard Type</label>
                <select 
                  value={cardType} 
                  onChange={(e) => setCardType(e.target.value)}
                  className="p-2 border rounded"
                >
                  <option value="vocabulary">Vocabulary</option>
                  <option value="character">Characters</option>
                  <option value="concept">Concepts</option>
                </select>
              </div>
              
              <button 
                onClick={generateFlashcards}
                disabled={isGenerating}
                className="px-4 py-2 bg-deepseablue text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
              >
                {isGenerating ? 'Generating...' : 'Generate Flashcards'}
              </button>
              
              <button 
                onClick={() => setShowCustomForm(true)}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Add Custom Card
              </button>
            </div>

            {showCustomForm && (
              <div className="border p-4 rounded mb-4">
                <h4 className="font-bold mb-2">
                  {editIndex !== null ? 'Edit Flashcard' : 'Create Custom Flashcard'}
                </h4>
                <div className="mb-3">
                  <label className="block text-sm font-medium mb-1">Front (Question/Term)</label>
                  <input
                    type="text"
                    value={customFlashcard.front}
                    onChange={(e) => setCustomFlashcard(prev => ({ ...prev, front: e.target.value }))}
                    className="w-full p-2 border rounded"
                    placeholder="Enter term or question"
                  />
                </div>
                <div className="mb-3">
                  <label className="block text-sm font-medium mb-1">Back (Answer/Definition)</label>
                  <textarea
                    value={customFlashcard.back}
                    onChange={(e) => setCustomFlashcard(prev => ({ ...prev, back: e.target.value }))}
                    className="w-full p-2 border rounded"
                    placeholder="Enter definition or answer"
                    rows="2"
                  />
                </div>
                <div className="mb-3">
                  <label className="block text-sm font-medium mb-1">Image (Optional)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="w-full p-2 border rounded"
                  />
                  {customFlashcard.image && (
                    <div className="mt-2">
                      <img 
                        src={customFlashcard.image} 
                        alt="Flashcard" 
                        className="h-20 object-contain"
                      />
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => {
                      setShowCustomForm(false);
                      setEditIndex(null);
                      setCustomFlashcard({ front: '', back: '', image: null });
                    }}
                    className="px-3 py-1 bg-gray-200 rounded"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddCustomFlashcard}
                    className="px-3 py-1 bg-deepseablue text-white rounded"
                  >
                    {editIndex !== null ? 'Update' : 'Add'} Flashcard
                  </button>
                </div>
              </div>
            )}
          </div>
          
          {flashcards.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-bold">{flashcards.length} Flashcards Created</h4>
                <div>
                  <button 
                    onClick={startStudyMode} 
                    className="px-4 py-2 bg-deepseablue text-white rounded mr-2"
                  >
                    Study Cards
                  </button>
                  <button 
                    onClick={exportFlashcards} 
                    className="px-4 py-2 bg-gray-600 text-white rounded"
                  >
                    Export Cards
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto p-2">
                {flashcards.map((card, index) => (
                  <div key={index} className="border rounded p-3 bg-gray-50">
                    <div className="flex justify-between mb-2">
                      <h5 className="font-bold">Card {index + 1}</h5>
                      <div>
                        <button 
                          onClick={() => handleEditCard(index)} 
                          className="text-blue-600 mr-2"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDeleteCard(index)} 
                          className="text-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <p><strong>Front:</strong> {card.front}</p>
                    <p><strong>Back:</strong> {card.back}</p>
                    {card.image && (
                      <img 
                        src={card.image} 
                        alt="Flashcard" 
                        className="h-16 object-contain mt-2" 
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center">
          {flashcards.length > 0 && (
            <>
              <div className="text-center mb-4">
                <p className="text-gray-500">Card {currentCardIndex + 1} of {flashcards.length}</p>
              </div>
              
              <div 
                className={`cursor-pointer w-full max-w-md h-64 border rounded shadow-lg transition-all duration-500 ${
                  flipped ? 'bg-blue-50' : 'bg-white'
                }`}
                onClick={() => setFlipped(!flipped)}
                style={{ transformStyle: 'preserve-3d', transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
              >
                <div 
                  className={`absolute w-full h-full flex flex-col items-center justify-center p-6 ${
                    flipped ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  <div className="text-2xl font-bold mb-4">{flashcards[currentCardIndex].front}</div>
                  {flashcards[currentCardIndex].image && (
                    <img 
                      src={flashcards[currentCardIndex].image} 
                      alt="Flashcard" 
                      className="max-h-32 object-contain mt-2" 
                    />
                  )}
                  <div className="text-sm text-gray-500 mt-auto">(Click to flip)</div>
                </div>
                
                <div 
                  className={`absolute w-full h-full flex items-center justify-center p-6 ${
                    flipped ? 'opacity-100' : 'opacity-0'
                  }`}
                  style={{ transform: 'rotateY(180deg)' }}
                >
                  <div className="text-xl">{flashcards[currentCardIndex].back}</div>
                </div>
              </div>
              
              <div className="flex items-center justify-center mt-6 gap-4">
                <button 
                  onClick={prevCard} 
                  className="px-4 py-2 bg-gray-200 rounded"
                >
                  Previous
                </button>
                <button 
                  onClick={() => setStudyMode(false)} 
                  className="px-4 py-2 bg-red-500 text-white rounded"
                >
                  Exit
                </button>
                <button 
                  onClick={nextCard} 
                  className="px-4 py-2 bg-deepseablue text-white rounded"
                >
                  Next
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default FlashcardsBuilder;
