import React, { useState, useRef, useEffect } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Title from '../Title';
import forest from "../static/forest.png";
import nlp from 'compromise';

const ContextMenu = ({ children, onAction1, onAction2, onAction3 }) => {
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const [showMenu, setShowMenu] = useState(false);
  const [range, setRange] = useState(null);
  const [selectedText, setSelectedText] = useState('');
  const [showImagePanel, setShowImagePanel] = useState(false);
  const [wordType, setWordType] = useState(null);
  const containerRef = useRef(null);

  const handleTextSelection = (e) => {
    const userSelection = window.getSelection();
    const selectedStr = userSelection.toString();
    
    if (selectedStr.length > 0) {
      const rect = e.target.getBoundingClientRect();
      setMenuPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });

      // Save the current selection range
      setRange(userSelection.getRangeAt(0));
      setSelectedText(selectedStr);

      // Analyze the word type using Compromise
      try {
        const doc = nlp(selectedStr);
        if (doc.has('#Noun')) setWordType('noun');
        else if (doc.has('#Verb')) setWordType('verb');
        else if (doc.has('#Adjective')) setWordType('adjective');
        else if (doc.has('#Adverb')) setWordType('adverb');
        else if (doc.has('#Preposition')) setWordType('preposition');
        else setWordType('other');
      } catch (e) {
        console.error('Error analyzing text:', e);
        setWordType('unknown');
      }

      setShowMenu(true);
    } else {
      setShowMenu(false);
    }
  };

  const handleClickOutside = (e) => {
    if (containerRef.current && !containerRef.current.contains(e.target)) {
      setShowMenu(false);
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const Component = ({ imgString, imgObj }) => (
    <span>
      <img className="char" src={imgObj} alt="" />
      (<Title text={imgString} />)
    </span>
  );

  const handleMouseDown = (e) => {
    // Prevent losing selection before clicking
    e.preventDefault();
  };

  const handleReplace = (imgObj, imgString) => {
    if (range) {
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);

      range.deleteContents();

      const wrapper = document.createElement('span');
      wrapper.innerHTML = renderToStaticMarkup(<Component imgString={imgString || "forest"} imgObj={imgObj || forest} />);
      range.insertNode(wrapper);

      setShowMenu(false);
      setShowImagePanel(false);
      selection.removeAllRanges(); // Deselect the text after replacement
    }
  };
  
  const handleHighlight = (color) => {
    if (range) {
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);

      // Create a highlight span
      const highlightSpan = document.createElement('span');
      highlightSpan.style.backgroundColor = color;
      highlightSpan.className = 'highlighted-text';
      
      // Move the contents of the range into the span
      highlightSpan.appendChild(range.extractContents());
      
      // Insert the span
      range.insertNode(highlightSpan);

      setShowMenu(false);
      selection.removeAllRanges();
    }
  };

  const handleMouseOver = () => {
    if (range) {
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseUp={handleTextSelection}
      style={{ position: 'relative' }}
    >
      {children}
      {showMenu && (
        <div
          style={{
            top: menuPosition.y + 20,
            left: menuPosition.x,
            boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
          }}
          className="absolute bg-white border z-99 w-[240px] text-left"
        >
          <ul style={{ listStyleType: 'none', margin: 0, padding: '10px' }}>
            <li
              className="cursor-pointer px-2 py-1 hover:bg-lightgrey hover:font-bold"
              onMouseDown={handleMouseDown} // Prevent losing selection on click
              onMouseOver={handleMouseOver} // Restore selection on mouse over
              onClick={handleReplace}       // Replace selected text with image
            >
              Replace with Image
            </li>
            <li
              className="cursor-pointer px-2 py-1 hover:bg-lightgrey hover:font-bold"
              onMouseDown={handleMouseDown}
              onMouseOver={handleMouseOver}
              onClick={() => onAction2(selectedText)}
            >
              Use random font
            </li>
            <li
              className="cursor-pointer px-2 py-1 hover:bg-lightgrey hover:font-bold"
              onMouseDown={handleMouseDown}
              onMouseOver={handleMouseOver}
              onClick={() => onAction3(selectedText)}
            >
              Use random color
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default ContextMenu;
