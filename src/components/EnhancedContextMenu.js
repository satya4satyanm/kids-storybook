import React, { useState, useRef, useEffect } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Title from '../Title';
import imageList from './ImageList';
import nlp from 'compromise';

const EnhancedContextMenu = ({ children }) => {
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const [showMenu, setShowMenu] = useState(false);
  const [range, setRange] = useState(null);
  const [selectedText, setSelectedText] = useState('');
  const [showImagePanel, setShowImagePanel] = useState(false);
  const [editTextValue, setEditTextValue] = useState("");
  const [wordType, setWordType] = useState(null);
  const [undoStack, setUndoStack] = useState([]);
  const containerRef = useRef(null);

  // Remove highlight from selected text
  const handleClearHighlight = () => {
    if (range) {
      saveToUndoStack();
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      // If the selection is inside a highlight span, unwrap it
      const container = range.commonAncestorContainer;
      let span = container.nodeType === 1 ? container : container.parentElement;
      if (span && span.classList && span.classList.contains('highlighted-text')) {
        const parent = span.parentNode;
        while (span.firstChild) parent.insertBefore(span.firstChild, span);
        parent.removeChild(span);
      }
      setShowMenu(false);
      selection.removeAllRanges();
    }
  };

  const handleTextSelection = (e) => {
    const userSelection = window.getSelection();
    const selectedStr = userSelection.toString();
    if (selectedStr.length > 0) {
      const rect = e.target.getBoundingClientRect();
      setMenuPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      setRange(userSelection.getRangeAt(0));
      setSelectedText(selectedStr);
      setEditTextValue(selectedStr); // Populate textarea with selected text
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
    }
    //  else {
    //   setShowMenu(false);
    // }
  };

  // Edit selected text
  // const handleEditText = () => {
  //   setEditTextValue(selectedText);
  //   setShowMenu(false);
  // };

  const handleEditTextOk = () => {
    if (range) {
      saveToUndoStack();
      range.deleteContents();
      range.insertNode(document.createTextNode(editTextValue));
      setEditTextValue("");
      setSelectedText("");
      setRange(null);
      window.getSelection().removeAllRanges();
      setShowMenu(false);
    }
  };

  const handleEditTextCancel = () => {
    setEditTextValue("");
    setSelectedText("");
    setRange(null);
    setShowMenu(false);
  };

  const handleClickOutside = (e) => {
    // Prevent closing if click is inside textarea or edit buttons
    if (containerRef.current && !containerRef.current.contains(e.target)) {
      // If editing, check if click is inside textarea or buttons
      const classList = e.target.classList || [];
      if (
        e.target.tagName === 'TEXTAREA' ||
        (e.target.tagName === 'BUTTON' && (e.target.textContent === 'Ok' || e.target.textContent === 'Cancel'))
      ) {
        return;
      }
      setShowMenu(false);
      setShowImagePanel(false);
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const saveToUndoStack = (container) => {
    if (containerRef.current) {
      // Save current state to undo stack
      setUndoStack(prev => [...prev, containerRef.current.innerHTML]);
    }
  };

  const handleUndo = () => {
    if (undoStack.length > 0) {
      // Get last state from undo stack
      const lastState = undoStack[undoStack.length - 1];
      
      // Remove last state from stack
      setUndoStack(prev => prev.slice(0, -1));
      
      // Restore HTML
      if (containerRef.current) {
        containerRef.current.innerHTML = lastState;
      }
    }
  };

  // Component for rendering image+text, now clickable to change image
  const Component = ({ imgString, imgObj }) => (
    <span
      className="inline-img-word clickable-img-word"
      style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
      onClick={e => {
        e.stopPropagation();
        setShowImagePanel(true);
        setShowMenu(false);
      }}
    >
      <img className="char inline-img" src={imgObj} alt="" />
      (<Title text={selectedText} />)
    </span>
  );

  const handleMouseDown = (e) => {
    // Prevent losing selection before clicking
    e.preventDefault();
  };

  const handleReplace = (imgObj, imgString) => {
    if (range) {
      saveToUndoStack();
      
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);

      range.deleteContents();

      const wrapper = document.createElement('span');
  wrapper.innerHTML = renderToStaticMarkup(<Component imgString={selectedText} imgObj={imgObj} />);
      range.insertNode(wrapper);

      setShowMenu(false);
      setShowImagePanel(false);
      selection.removeAllRanges(); // Deselect the text after replacement
    }
  };
  
  const handleHighlight = (color) => {
    if (range) {
      saveToUndoStack();
      
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);

      // Create a highlight span
      const highlightSpan = document.createElement('span');
      highlightSpan.style.backgroundColor = color;
      highlightSpan.className = 'highlighted-text';
      highlightSpan.dataset.wordtype = wordType;
      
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

  // Use the shared imageList for all images
  const images = imageList.map((img, idx) => ({
    src: img,
    name: `image-${idx + 1}`,
  }));
  
  return (
    <div className="relative">
      {/* <div className="mb-2 flex justify-between items-center">
        <button 
          onClick={handleUndo}
          disabled={undoStack.length === 0}
          className={`px-3 py-1 text-sm rounded ${undoStack.length > 0 ? 'bg-deepseablue text-white' : 'bg-gray-300 text-gray-600'}`}
        >
          Undo
        </button>
        <div className="text-xs text-gray-500">
          {wordType && <span className="px-2 py-1 bg-gray-100 rounded">Selected word type: {wordType}</span>}
        </div>
      </div> */}
      
      <div
        ref={containerRef}
        onMouseUp={handleTextSelection}
        style={{ position: 'relative' }}
      >
        {children}
        {showMenu && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100vw',
              height: '100vh',
              background: 'rgba(0,0,0,0.3)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              userSelect: 'none',
            }}
          >
            <div style={{ background: '#fff', padding: 32, borderRadius: 16, width: '70vw', maxWidth: 500, minWidth: 320, minHeight: 200, overflowY: 'auto', display: 'flex', flexDirection: 'column', position: 'relative', userSelect: 'none' }}>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">{wordType ? `Word Type: ${wordType}` : 'Text Menu'}</h2>
                <button 
                  className="text-xl bg-gray-200 px-2 rounded hover:bg-gray-300"
                  style={{ lineHeight: 1 }}
                  onClick={() => setShowMenu(false)}
                >
                  ×
                </button>
              </div>
              <div className="mb-4">
                <label className="block font-semibold mb-1">Edit Text</label>
                <textarea
                  value={editTextValue}
                  onChange={e => setEditTextValue(e.target.value)}
                  rows={3}
                  className="w-full border rounded p-2 mb-2"
                  onMouseDown={e => e.stopPropagation()}
                  style={{ userSelect: 'text' }}
                />
                <button className="mr-2 px-3 py-1 bg-deepseablue text-white rounded" onMouseDown={e => e.stopPropagation()} onClick={handleEditTextOk}>Ok</button>
                <button className="px-3 py-1 bg-gray-200 rounded" onMouseDown={e => e.stopPropagation()} onClick={handleEditTextCancel}>Cancel</button>
              </div>
              <div className="mb-4">
                <button
                  className="w-full px-3 py-2 bg-blue-100 rounded hover:bg-blue-200 font-semibold mb-2"
                  onMouseDown={handleMouseDown}
                  onMouseOver={handleMouseOver}
                  onClick={() => setShowImagePanel(!showImagePanel)}
                >
                  Replace with Image
                </button>
                {showImagePanel && (
                  <div className="mt-2">
                    <h4 className="font-bold text-sm mb-2">Select an image</h4>
                    <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                      {images.map((img, index) => (
                        <div 
                          key={index} 
                          className="cursor-pointer border hover:bg-gray-100 p-1 text-center rounded"
                          onClick={() => handleReplace(img.src, img.name)}
                        >
                          <img src={img.src} alt={img.name} className="h-12 mx-auto rounded" />
                          <div className="text-xs text-center mt-1">{img.name}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div>
                <div className="font-bold text-xs mb-1">Highlight as:</div>
                <div className="flex flex-wrap gap-2">
                  <span 
                    className="block px-2 py-1 bg-yellow-200 text-xs rounded cursor-pointer hover:bg-yellow-300" 
                    onMouseDown={handleMouseDown} 
                    onClick={() => handleHighlight('#FFEB3B')}
                  >
                    Noun
                  </span>
                  <span 
                    className="block px-2 py-1 bg-green-200 text-xs rounded cursor-pointer hover:bg-green-300" 
                    onMouseDown={handleMouseDown} 
                    onClick={() => handleHighlight('#A5D6A7')}
                  >
                    Verb
                  </span>
                  <span 
                    className="block px-2 py-1 bg-blue-200 text-xs rounded cursor-pointer hover:bg-blue-300" 
                    onMouseDown={handleMouseDown} 
                    onClick={() => handleHighlight('#90CAF9')}
                  >
                    Adjective
                  </span>
                  <span 
                    className="block px-2 py-1 bg-purple-200 text-xs rounded cursor-pointer hover:bg-purple-300" 
                    onMouseDown={handleMouseDown} 
                    onClick={() => handleHighlight('#CE93D8')}
                  >
                    Adverb
                  </span>
                  <span 
                    className="block px-2 py-1 bg-gray-100 text-xs rounded cursor-pointer hover:bg-gray-200 border border-gray-300" 
                    onMouseDown={handleMouseDown} 
                    onClick={handleClearHighlight}
                  >
                    Clear
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EnhancedContextMenu;
