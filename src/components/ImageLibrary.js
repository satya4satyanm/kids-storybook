import React, { useState } from 'react';

// Import all images from static folder

import imageList from './ImageList';

const ImageLibrary = ({ onSelectImage }) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Use the shared imageList for all images
  const images = imageList.map((img, idx) => ({
    id: idx + 1,
    src: img,
    alt: `image-${idx + 1}`,
    name: `image-${idx + 1}`,
    tags: [],
  }));

  const filteredImages = images.filter(image => 
    image.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    image.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="p-4 border-t">
      <h3 className="text-xl font-bold mb-2">Image Library</h3>
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search images..."
          className="w-full p-2 border rounded"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-3 gap-2">
        {filteredImages.map(image => (
          <div 
            key={image.id}
            className="border p-2 cursor-pointer hover:bg-gray-100 text-center"
            onClick={() => onSelectImage(image)}
          >
            <img src={image.src} alt={image.alt} className="h-16 mx-auto mb-1" />
            <div className="text-xs">{image.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImageLibrary;
