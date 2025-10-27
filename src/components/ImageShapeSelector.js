import React, { useState } from 'react';

const ImageShapeSelector = ({ onShapeChange }) => {
  const [selectedShape, setSelectedShape] = useState('default');

  const shapes = [
    { 
      id: 'default', 
      name: 'Rectangle', 
      clipPath: 'none', 
      svgPath: null
    },
    { 
      id: 'circle', 
      name: 'Circle', 
      clipPath: 'circle(50% at 50% 50%)', 
      svgPath: null
    },
    { 
      id: 'elephant', 
      name: 'Elephant', 
      clipPath: 'url(#svgPath)', 
      svgPath: `M 6.056 72.341 C 6.056 72.341 22.517 65.54 25.889 27.919 C 29.261 -9.702 88.92 11.338 88.92 11.338 C 88.92 11.338 136.097 26.75 148.936 7.081 C 161.775 -12.588 213.796 21.317 192.032 43.526 C 170.268 65.735 196.252 86.244 194.68 107.923 C 193.108 129.602 206.675 161.748 189.041 173.082 C 171.407 184.416 135.096 160.358 113.309 171.86 C 91.522 183.362 73.336 201.706 54.705 198.106 C 36.074 194.506 6.003 194.144 4.573 170.397 C 3.143 146.65 36.047 123.234 21.046 104.423 C 6.045 85.612 2.855 94.415 6.056 72.341 Z`
    },
    { 
      id: 'cloud', 
      name: 'Cloud', 
      clipPath: 'url(#cloudPath)', 
      svgPath: `M 25 60 C 8.75 60 8.75 40 25 40 C 25 26.25 41.25 26.25 50 32.5 C 57.5 18.75 83.75 23.75 85 40 C 98.75 38.75 103.75 53.75 92.5 60 C 92.5 60 58.75 60 25 60 Z`
    },
    { 
      id: 'star', 
      name: 'Star', 
      clipPath: 'url(#starPath)', 
      svgPath: `M 50 5 L 61 34 L 92 34 L 67 52 L 78 81 L 50 64 L 22 81 L 33 52 L 8 34 L 39 34 Z`
    },
    { 
      id: 'heart', 
      name: 'Heart', 
      clipPath: 'url(#heartPath)', 
      svgPath: `M 50 80 C 23 65 0 27 12 12 C 22 -1 38 8 50 25 C 62 8 78 -1 88 12 C 100 27 77 65 50 80 Z`
    },
    { 
      id: 'bubble', 
      name: 'Speech Bubble', 
      clipPath: 'url(#bubblePath)', 
      svgPath: `M 3 3 H 97 V 62 C 97 62 97 77 82 62 H 3 V 3 Z`
    },
    { 
      id: 'leaf', 
      name: 'Leaf', 
      clipPath: 'url(#leafPath)', 
      svgPath: `M 5 50 Q 5 5 50 5 Q 95 5 95 50 Q 95 95 50 95 Q 95 65 50 50 Q 5 35 5 50 Z`
    }
  ];

  const handleShapeChange = (shapeId) => {
    setSelectedShape(shapeId);
    const shape = shapes.find(s => s.id === shapeId);
    if (onShapeChange) {
      onShapeChange(shape);
    }
  };

  return (
    <div className="p-4">
      <h3 className="text-lg font-bold mb-3">Image Shapes</h3>
      
      <div className="grid grid-cols-3 gap-3">
        {shapes.map(shape => (
          <div 
            key={shape.id}
            className={`cursor-pointer border rounded hover:bg-gray-50 transition-colors p-2 text-center ${
              selectedShape === shape.id ? 'border-2 border-deepseablue' : ''
            }`}
            onClick={() => handleShapeChange(shape.id)}
          >
            <div className="relative h-16 mb-1">
              <div 
                style={{ 
                  backgroundImage: "url('/static/elephants.jpeg')",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  width: "100%",
                  height: "100%",
                  clipPath: shape.clipPath
                }}
              />
              {shape.svgPath && (
                <svg height="0" width="0" style={{ position: 'absolute', top: 0, left: 0 }}>
                  <defs>
                    <clipPath id={`${shape.id}Path`}>
                      <path d={shape.svgPath}></path>
                    </clipPath>
                  </defs>
                </svg>
              )}
            </div>
            <span className="text-xs">{shape.name}</span>
          </div>
        ))}
      </div>
      
      <div className="mt-3 text-xs text-gray-500">
        <p>Click on a shape to apply it to your images.</p>
      </div>
    </div>
  );
};

export default ImageShapeSelector;
