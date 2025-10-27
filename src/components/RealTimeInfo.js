import React, { useState, useEffect } from 'react';

const RealTimeInfo = () => {
  const [selectedElement, setSelectedElement] = useState(null);
  const [infoData, setInfoData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Simulate fetching real-time information about an element
  const fetchElementInfo = (element) => {
    setIsLoading(true);
    
    // This would be an API call in a real implementation
    setTimeout(() => {
      // Sample data - in a real app this would come from an API
      const mockInfoMap = {
        'elephant': {
          scientificName: 'Elephas maximus / Loxodonta',
          habitat: 'Forests, grasslands, and marshes',
          diet: 'Herbivore - grasses, leaves, fruits',
          lifespan: '60-70 years',
          conservation: 'Vulnerable/Endangered',
          funFact: 'Elephants are the largest land animals and have excellent memory!'
        },
        'fish': {
          scientificName: 'Various species',
          habitat: 'Freshwater and marine environments',
          diet: 'Varies by species (omnivore/carnivore/herbivore)',
          lifespan: '1-100+ years depending on species',
          conservation: 'Varies by species',
          funFact: 'There are over 33,000 species of fish in the world!'
        },
        'pond': {
          type: 'Freshwater ecosystem',
          characteristics: 'Still water, usually smaller than lakes',
          wildlife: 'Supports fish, amphibians, insects, plants',
          importance: 'Provides habitat, water source for wildlife',
          funFact: 'Ponds help maintain local biodiversity and water cycles'
        },
        'forest': {
          type: 'Terrestrial ecosystem',
          characteristics: 'Dense tree coverage, multiple vegetation layers',
          wildlife: 'Diverse animals, insects, and plants',
          importance: 'Carbon storage, oxygen production, habitat',
          funFact: 'Forests cover about 31% of the world\'s land surface'
        }
      };
      
      const info = mockInfoMap[element] || {
        description: 'No detailed information available for this element.'
      };
      
      setInfoData(info);
      setIsLoading(false);
    }, 800);
  };

  // Listen for clicks on images to show information
  useEffect(() => {
    const handleElementClick = (e) => {
      // Check if it's an image element
      if (e.target.tagName === 'IMG' && e.target.alt) {
        const elementName = e.target.alt.toLowerCase() || 
                           e.target.dataset.name || 
                           e.target.className.includes('char') ? 'element' : null;
                           
        if (elementName) {
          // Get the element name from alt text or nearby text
          let name = '';
          if (e.target.alt) {
            name = e.target.alt.toLowerCase();
          } else {
            // Try to find text near the image
            const parent = e.target.parentElement;
            if (parent && parent.textContent) {
              const text = parent.textContent.toLowerCase();
              ['elephant', 'fish', 'pond', 'forest'].forEach(word => {
                if (text.includes(word)) {
                  name = word;
                }
              });
            }
          }
          
          if (name) {
            setSelectedElement(name);
            fetchElementInfo(name);
          }
        }
      }
    };
    
    document.addEventListener('click', handleElementClick);
    
    return () => {
      document.removeEventListener('click', handleElementClick);
    };
  }, []);

  if (!selectedElement) {
    return (
      <div className="p-4 border rounded bg-white">
        <h3 className="text-lg font-bold mb-2">Real-Time Information</h3>
        <p className="text-sm text-gray-500">
          Click on any image in your story to get real-time information about it.
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 border rounded bg-white">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-lg font-bold">About: {selectedElement}</h3>
        <button 
          onClick={() => {
            setSelectedElement(null);
            setInfoData(null);
          }}
          className="text-xs bg-gray-200 px-2 py-1 rounded hover:bg-gray-300"
        >
          Close
        </button>
      </div>
      
      {isLoading ? (
        <div className="p-4 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-200 border-t-deepseablue"></div>
          <p className="text-sm mt-2">Loading information...</p>
        </div>
      ) : infoData ? (
        <div className="text-sm">
          {Object.entries(infoData).map(([key, value]) => (
            <div key={key} className="mb-2">
              <div className="font-semibold capitalize">{key.replace(/([A-Z])/g, ' $1')}</div>
              <div>{value}</div>
            </div>
          ))}
          
          <div className="mt-4 text-xs text-gray-600 border-t pt-2">
            <p>This information could be updated in real-time from educational databases or APIs.</p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-gray-500">No information available.</p>
      )}
    </div>
  );
};

export default RealTimeInfo;
