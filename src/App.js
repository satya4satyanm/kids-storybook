
// --- External imports ---
import { useState, useRef } from "react";

import jsPDF from "jspdf";
import { toPng } from "html-to-image";
// PDF Export Handler
const handleExportPDF = async () => {
  const pdf = new jsPDF({ unit: 'px', format: 'letter' });
  const pageElements = Array.from(document.querySelectorAll('.storybook-pdf-page'));

  // Helper to check if a stylesheet is same-origin
  function isLocalStyleSheet(sheet) {
    if (!sheet.href) return true; // Inline <style> tags
    try {
      const sheetUrl = new URL(sheet.href, window.location.origin);
      return sheetUrl.origin === window.location.origin;
    } catch {
      return false;
    }
  }

  // Optionally, you could inline local CSS if needed for html-to-image
  // but html-to-image usually handles computed styles.

  for (let i = 0; i < pageElements.length; i++) {
    // Hide add-page-btns for export
    pageElements[i].querySelectorAll('.add-page-btn').forEach(el => el.style.display = 'none');
    // If you ever need to inline CSS, only use local stylesheets:
    // Array.from(document.styleSheets).forEach(sheet => {
    //   if (!isLocalStyleSheet(sheet)) return;
    //   try {
    //     // Access sheet.cssRules safely
    //     const rules = sheet.cssRules;
    //     // ... do something with rules ...
    //   } catch (e) {
    //     // Ignore SecurityError
    //   }
    // });
    const dataUrl = await toPng(pageElements[i], { quality: 1, backgroundColor: '#fff' });
    const imgProps = pdf.getImageProperties(dataUrl);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    if (i > 0) pdf.addPage();
    pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight);
    // Restore add-page-btns
    pageElements[i].querySelectorAll('.add-page-btn').forEach(el => el.style.display = '');
  }
  pdf.save('storybook.pdf');
};

// --- Styles ---
import "./styles.css";
import "./components/inline-img-word.css";
import "./print.css";

// --- Internal components ---
import imageList, { sketchImages } from "./components/ImageList";
import Title from "./Title";
import EnhancedContextMenu from "./components/EnhancedContextMenu";
import ImageConverter from "./ImageConverter";
import Footer from "./components/Footer";

export default function App() {
  // --- Modal state for image selection ---
  const [modalState, setModalState] = useState({
    selectedSrc: '',
    selectedSize: 'M',
    openForId: null, // track which image id the modal is for
  });

  const previewRef = useRef(null);
  // --- Modal for template selection ---
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [pendingPageIdx, setPendingPageIdx] = useState(null);

  // Styles for Title component
  const titleStyles = [
    { color: '#000', fontFamily: 'Anton, sans-serif', fontWeight: 'bold', textShadow: '2px 0 #fff, -2px 0 #fff, 0 2px #fff, 0 -2px #fff, 1px 1px #fff, -1px -1px #fff, 1px -1px #fff, -1px 1px #fff' },
    { color: '#000', fontFamily: 'Bangers, cursive', letterSpacing: '2px', textShadow: '2px 0 #fff, -2px 0 #fff, 0 2px #fff, 0 -2px #fff, 1px 1px #fff, -1px -1px #fff, 1px -1px #fff, -1px 1px #fff' },
    { color: '#000', fontFamily: 'Lilita One, cursive', textTransform: 'uppercase', textShadow: '2px 0 #fff, -2px 0 #fff, 0 2px #fff, 0 -2px #fff, 1px 1px #fff, -1px -1px #fff, 1px -1px #fff, -1px 1px #fff' },
    { color: '#000', fontFamily: 'Bevan, serif', fontWeight: '900', textShadow: '2px 0 #fff, -2px 0 #fff, 0 2px #fff, 0 -2px #fff, 1px 1px #fff, -1px -1px #fff, 1px -1px #fff, -1px 1px #fff' },
    { color: '#000', fontFamily: 'Luckiest Guy, cursive', textShadow: '2px 0 #fff, -2px 0 #fff, 0 2px #fff, 0 -2px #fff, 1px 1px #fff, -1px -1px #fff, 1px -1px #fff, -1px 1px #fff' },
  ];
  // Per-page title style state: { [pageId]: styleIdx }
  const [titleStyleIdxMap, setTitleStyleIdxMap] = useState({});

  // Handler to randomize Title style for a given page
  const handleTitleClick = (pageId) => {
    setTitleStyleIdxMap(prev => {
      const currentIdx = prev[pageId] ?? 0;
      let nextIdx = Math.floor(Math.random() * titleStyles.length);
      if (nextIdx === currentIdx) {
        nextIdx = (nextIdx + 1) % titleStyles.length;
      }
      return { ...prev, [pageId]: nextIdx };
    });
  };
  const [imageShape, setImageShape] = useState({ id: 'default', clipPath: 'none' });
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  // Add storyTitle state
  const [storyTitle, setStoryTitle] = useState('The Story of a Baby Elephant');

  const storyContentRef = useRef(null);

  // Use all images from ImageList for selection
  const imageOptions = imageList.map((src, idx) => ({ label: `Image ${idx + 1}`, src }));

  // State to track which image instance is being edited (by unique id)
  const [editingImageId, setEditingImageId] = useState(null); // unique id of image instance

  // --- Pages Data ---
  // Each page contains an array of image objects: { id, src, type }
  const [pages, setPages] = useState([
    {
      id: 1,
      type: 'cover',
      images: [
        { id: 'img-1', src: imageList[51], type: 'mammy' },
        { id: 'img-2', src: imageList[6], type: 'ele' },
      ],
    },
    {
      id: 2,
      type: 'story1',
      images: [
        { id: 'img-3', src: imageList[51], type: 'mammy' },
        { id: 'img-4', src: imageList[6], type: 'ele' },
        { id: 'img-5', src: imageList[62], type: 'pond' },
        { id: 'img-6', src: imageList[21], type: 'fish' },
        { id: 'img-7', src: imageList[24], type: 'hook' },
      ],
    },
    {
      id: 3,
      type: 'sketch',
      images: [
        { id: 'img-8', src: imageList[12], type: 'es' },
      ],
    },
    {
      id: 4,
      type: 'story2',
      images: [
        { id: 'img-9', src: imageList[12], type: 'es' },
      ],
    },
  ]);

  // --- Page Templates ---
  const PAGE_TEMPLATES = [
    {
      id: 'template1',
      name: 'Title, Text, Image',
      structure: () => ({
        title: 'Page Title 1',
        text: 'Write your story here...',
        images: [
          { id: `img-${Date.now()}-1`, src: imageList[6], type: 'custom' }
        ]
      })
    },
    {
      id: 'template2',
      name: 'Title, 2 Images, Text',
      structure: () => ({
        title: 'Page Title 2',
        text: 'Write your story here...',
        images: [
          { id: `img-${Date.now()}-1`, src: imageList[6], type: 'custom' },
          { id: `img-${Date.now()}-2`, src: imageList[6], type: 'custom' }
        ]
      })
    },
    {
      id: 'template3',
      name: 'Title, Image',
      structure: () => ({
        title: 'Page Title 3',
        images: [
          { id: `img-${Date.now()}-1`, src: imageList[6], type: 'custom' }
        ]
      })
    }
  ];

  // Handler for image click (set editing image by unique id)
  const handleImageClick = (imgId) => {
    // Find the current image object by id
    let currentImgObj = null;
    let currentSize = 'M';
    pages.forEach(page => {
      if (page.images) {
        const found = page.images.find(img => img.id === imgId);
        if (found) {
          currentImgObj = found;
          if (found.size) currentSize = found.size;
        }
      }
    });
    setModalState({
      selectedSrc: currentImgObj?.src || '',
      selectedSize: currentSize,
      openForId: imgId,
    });
    setEditingImageId(imgId);
  };

  // Handler for image change (update only the image with the matching id)
  // No longer used: handleImageChange


  // Add new page at a given index, with random image and editable story
  const getRandomImage = () => imageList[Math.floor(Math.random() * imageList.length)];
  // Open template modal instead of adding page directly
  const addPageAt = (idx) => {
    setPendingPageIdx(idx);
    setShowTemplateModal(true);
  };

  // Add page with selected template
  const handleSelectTemplate = (templateId) => {
    const template = PAGE_TEMPLATES.find(t => t.id === templateId);
    if (!template) return;
    const newPageData = template.structure();
    const newPage = {
      id: Date.now(),
      type: templateId,
      ...newPageData
    };
    setPages(prev => [
      ...prev.slice(0, pendingPageIdx + 1),
      newPage,
      ...prev.slice(pendingPageIdx + 1)
    ]);
    setShowTemplateModal(false);
    setPendingPageIdx(null);
  };

  // Handler to update story or image for a custom page
  const updateCustomPage = (id, updates) => {
    setPages(prev => prev.map(page =>
      page.id === id ? { ...page, ...updates } : page
    ));
  };

  // --- Render page content helper ---
  function renderPageContent({
    page,
    titleStyles,
    titleStyleIdxMap,
    handleTitleClick,
    storyTitle,
    imageShape,
    handleImageClick
  }) {
    if (page.type === 'section') {
      // Section divider page: big centered title only
      return (
        <div className="storybook-pdf-page flex items-center justify-center min-h-[1020px] bg-white">
          <h1 style={{ fontSize: '3.5rem', fontWeight: 'bold', textAlign: 'center', letterSpacing: 2, color: '#264653', fontFamily: 'Luckiest Guy, cursive' }}>
            {page.title}
          </h1>
        </div>
      );
    }
    if (page.type === 'cover') {
      return (
        <div className="leftc px-10 my-10 p-6">
          <div className="mb-8">
            <EnhancedContextMenu>
              <h1
                className="font-weight-600 mb-4"
                style={titleStyles[titleStyleIdxMap[page.id] ?? 0]}
                onClick={e => {
                  // Only change style if no text is selected
                  if (window.getSelection && window.getSelection().toString().length === 0) {
                    handleTitleClick(page.id);
                  }
                }}
                title="Click to change style"
              >
                <Title text="Pond Friends" />
              </h1>
              <h2
                style={{
                  lineHeight: "2rem",
                  fontFamily: "anton-regular",
                }}
                className="text-2xl text-left"
              >
                <p>
                  Friends are lucky we care!”
                </p>
              </h2>
              <div className="mt-10">
                {page.images.map(img => (
                  <img
                    key={img.id}
                    className="svg-clipped mx-auto"
                    src={img.src}
                    onClick={() => handleImageClick(img.id)}
                    alt={img.type}
                    width={img.type === 'mammy' ? '300' : '150'}
                    style={{ clipPath: imageShape.clipPath, display: 'inline-block', verticalAlign: 'bottom', marginBottom: img.type === 'ele' ? '15px' : 0 }}
                  />
                ))}
              </div>
            </EnhancedContextMenu>
          </div>
        </div>
      );
    }
    if (page.type === 'story1') {
      // For demo, just render all images in a row and in the story text
      const imgMap = {};
      page.images.forEach(img => { imgMap[img.type] = img; });
      return (
        <div className="leftc px-10 my-10 bg-white p-6">
          <div className="mb-8">
            <EnhancedContextMenu>
              <h1
                className="font-weight-600 mb-4"
                style={titleStyles[titleStyleIdxMap[page.id] ?? 0]}
                onClick={e => {
                  if (window.getSelection && window.getSelection().toString().length === 0) {
                    handleTitleClick(page.id);
                  }
                }}
                title="Click to change style"
              >
                <Title text="Pond Friends" />
              </h1>
              <h2
                style={{
                  lineHeight: "2rem",
                  fontFamily: "anton-regular",
                }}
                className="text-2xl text-left"
              >
                <p>
                  <img className="char charbig" src={imgMap.mammy?.src} alt="" onClick={() => handleImageClick(imgMap.mammy?.id)} title="Click to change image" />
                  (<Title text="mammy elephant" />) and
                  <img className="char" src={imgMap.ele?.src} alt="" onClick={() => handleImageClick(imgMap.ele?.id)} title="Click to change image" />
                  (<Title text="baby elephant" />) walked to the
                  <img className="char" src={imgMap.pond?.src} alt="" onClick={() => handleImageClick(imgMap.pond?.id)} title="Click to change image" />
                  (<Title text="mini pond" />).
                  <img className="char" src={imgMap.ele?.src} alt="" onClick={() => handleImageClick(imgMap.ele?.id)} title="Click to change image" /> saw shiny
                  <img className="char" src={imgMap.fish?.src} alt="" onClick={() => handleImageClick(imgMap.fish?.id)} title="Click to change image" />
                  (<Title text="fish" />).
                  Suddenly, a
                  <img className="char" src={imgMap.hook?.src} alt="" onClick={() => handleImageClick(imgMap.hook?.id)} title="Click to change image" />
                  (<Title text="fishing hook" />) splashed!
                  <Title text='“Careful, Baby!”' /> said
                  <img className="char charbig" src={imgMap.mammy?.src} alt="" onClick={() => handleImageClick(imgMap.mammy?.id)} title="Click to change image" />.
                  She lifted the
                  <img className="char" src={imgMap.hook?.src} alt="" onClick={() => handleImageClick(imgMap.hook?.id)} title="Click to change image" /> away with her trunk.
                  The <img className="char" src={imgMap.fish?.src} alt="" onClick={() => handleImageClick(imgMap.fish?.id)} title="Click to change image" /> swam safe and happy.
                  <img className="char" src={imgMap.ele?.src} alt="" onClick={() => handleImageClick(imgMap.ele?.id)} title="Click to change image" /> giggled, "
                  <img className="char" src={imgMap.pond?.src} alt="" onClick={() => handleImageClick(imgMap.pond?.id)} title="Click to change image" /> friends are lucky we care!”
                </p>
              </h2>
              <div className="mt-10">
                {page.images.map(img => (
                  <img
                    key={img.id}
                    className="svg-clipped mx-auto"
                    src={img.src}
                    onClick={() => handleImageClick(img.id)}
                    alt={img.type}
                    width={'180'}
                    style={{ clipPath: imageShape.clipPath, display: 'inline-block', verticalAlign: 'bottom', marginBottom: img.type === 'ele' ? '15px' : 0 }}
                  />
                ))}
              </div>
            </EnhancedContextMenu>
          </div>
        </div>
      );
    }
    if (page.type === 'sketch') {
      return (
        <div className="leftc p-6">
          <EnhancedContextMenu>
            <h1
              className="font-weight-600 mb-4"
              style={titleStyles[titleStyleIdxMap[page.id] ?? 0]}
              onClick={e => {
                if (window.getSelection && window.getSelection().toString().length === 0) {
                  handleTitleClick(page.id);
                }
              }}
              title="Click to change style"
            >
              <Title text="Refer and color the below art..." />
            </h1>
            {page.images.map(img => (
              <img
                key={img.id}
                className="svg-clip1 mx-auto"
                src={img.src}
                alt={img.type}
                width="100%"
                style={{ clipPath: imageShape.clipPath }}
                onClick={() => handleImageClick(img.id)}
                title="Click to change image"
              />
            ))}
          </EnhancedContextMenu>
        </div>
      );
    }
    if (page.type === 'story2') {
      return (
        <div className="leftc p-6">
          <EnhancedContextMenu>
            <h1
              className="font-weight-600 mb-4"
              style={titleStyles[titleStyleIdxMap[page.id] ?? 0]}
              onClick={e => {
                if (window.getSelection && window.getSelection().toString().length === 0) {
                  handleTitleClick(page.id);
                }
              }}
              title="Click to change style"
            >
              <Title text="The adventure continues..." />
            </h1>
            {page.images.map(img => (
              <img
                key={img.id}
                className="svg-clip1 mx-auto"
                src={img.src}
                alt={img.type}
                width="200"
                style={{ clipPath: imageShape.clipPath }}
                onClick={() => handleImageClick(img.id)}
                title="Click to change image"
              />
            ))}
            <h2
              style={{
                lineHeight: "2rem",
                fontFamily: "anton-regular",
              }}
              className="text-2xl text-left mt-4"
            >
              In a deep jungle, a wise elephant walked beside a playful monkey. The tiger roared loudly, but the cheerful parrot sang sweetly from a tall tree. Near the cool river, a thirsty deer bent its neck to drink. Suddenly, a huge lion appeared, but instead of fear, the friendly animals shared their fresh fruits. The proud lion smiled, and the happy jungle echoed with laughter and harmony.
            </h2>
          </EnhancedContextMenu>
        </div>
      );
    }
    // Template 1: Title, Text, Image
    if (page.type === 'template1') {
      return (
        <div className="leftc p-6">
          <EnhancedContextMenu>
            <input
              className="font-weight-600 mb-4 text-2xl w-full text-center border-b outline-none"
              style={titleStyles[titleStyleIdxMap[page.id] ?? 0]}
              value={page.title || ''}
              onChange={e => updateCustomPage(page.id, { title: e.target.value })}
              onClick={e => {
                if (window.getSelection && window.getSelection().toString().length === 0) {
                  handleTitleClick(page.id);
                }
              }}
              title="Click to change style"
            />
            {page.images && page.images[0] && (
              <img
                key={page.images[0].id}
                className="svg-clip1 mx-auto my-4"
                src={page.images[0].src}
                alt={page.images[0].type}
                width="200"
                style={{ clipPath: imageShape.clipPath }}
                onClick={() => handleImageClick(page.images[0].id)}
                title="Click to change image"
              />
            )}
            <p
              className="w-full mt-4 p-2 rounded text-lg"
              value={page.text || ''}
              onChange={e => updateCustomPage(page.id, { text: e.target.value })}
              rows={4}
              placeholder="Write your story here..."
            >
              {page.text || 'Sample'}
            </p>
          </EnhancedContextMenu>
        </div>
      );
    }
    // Template 2: Title, 2 Images, Text
    if (page.type === 'template2') {
      return (
        <div className="leftc p-6">
          <EnhancedContextMenu>
            <input
              className="font-weight-600 mb-4 text-2xl w-full text-center border-b outline-none"
              style={titleStyles[titleStyleIdxMap[page.id] ?? 0]}
              value={page.title || ''}
              onChange={e => updateCustomPage(page.id, { title: e.target.value })}
              onClick={e => {
                if (window.getSelection && window.getSelection().toString().length === 0) {
                  handleTitleClick(page.id);
                }
              }}
              title="Click to change style"
            />
            <div className="flex flex-row justify-center gap-4 my-4">
              {page.images && page.images.slice(0, 2).map(img => (
                <img
                  key={img.id}
                  className="svg-clip1"
                  src={img.src}
                  alt={img.type}
                  width="180"
                  style={{ clipPath: imageShape.clipPath }}
                  onClick={() => handleImageClick(img.id)}
                  title="Click to change image"
                />
              ))}
            </div>
            <p
              className="w-full mt-4 p-2 rounded text-lg"
              value={page.text || ''}
              onChange={e => updateCustomPage(page.id, { text: e.target.value })}
              rows={4}
              placeholder="Write your story here..."
            > {page.text || 'Sample'}</p>
          </EnhancedContextMenu>
        </div>
      );
    }
    // Template 3: Title, Image
    if (page.type === 'template3') {
      return (
        <div className="leftc p-6">
          <EnhancedContextMenu>
            <input
              className="font-weight-600 mb-4 text-2xl w-full text-center border-b outline-none"
              style={titleStyles[titleStyleIdxMap[page.id] ?? 0]}
              value={page.title || ''}
              onChange={e => updateCustomPage(page.id, { title: e.target.value })}
              onClick={e => {
                if (window.getSelection && window.getSelection().toString().length === 0) {
                  handleTitleClick(page.id);
                }
              }}
              title="Click to change style"
            />
            {page.images && page.images[0] && (
              <img
                key={page.images[0].id}
                className="svg-clip1 mx-auto my-4"
                src={page.images[0].src}
                alt={page.images[0].type}
                width="200"
                style={{ clipPath: imageShape.clipPath }}
                onClick={() => handleImageClick(page.images[0].id)}
                title="Click to change image"
              />
            )}
          </EnhancedContextMenu>
        </div>
      );
    }
    // Custom/empty page fallback
    if (page.type === 'custom') {
      return (
        <div className="leftc p-6">
          <EnhancedContextMenu>
            <h1
              className="font-weight-600 mb-4"
              style={titleStyles[titleStyleIdxMap[page.id] ?? 0]}
              onClick={e => {
                if (window.getSelection && window.getSelection().toString().length === 0) {
                  handleTitleClick(page.id);
                }
              }}
              title="Click to change style"
            >
              <Title text="Next..." />
            </h1>
            {page.images.map(img => (
              <img
                key={img.id}
                className="svg-clip1 mx-auto"
                src={img.src}
                alt={img.type}
                width="200"
                style={{ clipPath: imageShape.clipPath }}
                onClick={() => handleImageClick(img.id)}
                title="Click to change image"
              />
            ))}
            <h2
              style={{
                lineHeight: "2rem",
                fontFamily: "anton-regular",
              }}
              className="text-2xl text-left mt-4"
            >
              Sample...
            </h2>
          </EnhancedContextMenu>
        </div>
      );
    }
  }


  // Helper to render story text with HTML and <Title> component
  function renderStoryWithComponents(storyText) {
    // Handle undefined/null/empty input
    if (!storyText) return null;
    // Replace <Title text='...'> or <Title text="..."> with a placeholder and collect the text for each Title
    const titleRegex = /<Title text=['"]([^'"]+)['"]\s*\/>/g;
    let parts = [];
    let lastIndex = 0;
    let match;
    let idx = 0;
    while ((match = titleRegex.exec(storyText)) !== null) {
      // Push preceding text (may contain HTML)
      if (match.index > lastIndex) {
        parts.push(storyText.slice(lastIndex, match.index));
      }
      // Push Title component
      parts.push({ type: 'title', text: match[1], key: `title-${idx++}` });
      lastIndex = match.index + match[0].length;
    }
    // Push any remaining text
    if (typeof storyText === 'string' && lastIndex < storyText.length) {
      parts.push(storyText.slice(lastIndex));
    }
    // For each part, if it's a string, render as HTML (for <img> etc), else as React
    return parts.map((part, i) => {
      if (typeof part === 'string') {
        return <span key={i} dangerouslySetInnerHTML={{ __html: part }} />;
      } else if (part.type === 'title') {
        return <Title key={part.key} text={part.text} />;
      }
      return null;
    });
  }

  return (
    <div className="App">
      <div className="bg-deepseablue text-white">
        <h1 className="text-3xl p-4 text-left">Interactive Book Builder</h1>

      </div>
      <div className="bg-darkorange h-1"></div>

      <div className="grid grid-cols-12">
        <div className="col-span-2 bg-lightgrey pb-8">
          <h2 className="p-4 text-2xl font-bold">Editor Options</h2>
        </div>

        <div className="col-span-8 pb-8 bg-[#f0f8ff]">
          <h2 className="p-4 text-2xl font-bold">Preview</h2>
          <ImageConverter>
            <div ref={previewRef} className="m-auto max-w-[80%] text-center">
              {/* {pages.map((page, idx) => (
                <div key={page.id} className="storybook-pdf-page" style={{ padding: 0, margin: 0 }}>
                  {renderPageContent({
                    page,
                    titleStyles,
                    titleStyleIdxMap,
                    handleTitleClick,
                    storyTitle,
                    imageShape,
                    handleImageClick
                  })}
                  <div className="flex justify-center my-4 add-page-btn">
                    <button
                      className="px-3 py-1 bg-gray-200 rounded text-sm"
                      onClick={() => addPageAt(idx)}
                    >
                      + Add Page Here
                    </button>
                  </div>
      {showTemplateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg shadow-lg p-6 min-w-[320px]">
            <h3 className="text-lg font-bold mb-4">Select a Page Template</h3>
            <div className="space-y-3">
              {PAGE_TEMPLATES.map(tpl => (
                <button
                  key={tpl.id}
                  className="w-full px-4 py-2 border rounded hover:bg-gray-100 text-left"
                  onClick={() => handleSelectTemplate(tpl.id)}
                >
                  <span className="font-semibold">{tpl.name}</span>
                </button>
              ))}
            </div>
            <button
              className="mt-6 px-4 py-1 bg-gray-300 rounded hover:bg-gray-400"
              onClick={() => { setShowTemplateModal(false); setPendingPageIdx(null); }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
                  <div
                    className="storybook-page-break"
                    style={{ breakAfter: 'page', pageBreakAfter: 'always', MozBreakAfter: 'page', WebkitBreakAfter: 'page' }}
                  />
                </div>

              

              ))} */}









              {/* Static Page Start */}

              {/* Static Story Pages Start */}
              {[
                { title: "Index", type: "index" }, { type: "empty" }, { title: "Proper Nouns", type: "section", subheading: "Specific names of people, places, or things", chapter: "Chapter 1", image: '/static/bg2.jpeg' }, {
                  title: "Emma’s Trip to Paris", type: "Proper Nouns (specific names of people, places, or things)", moral: "Exploring teaches us new things.", images: [{src:'/static/1/emma.jpeg', name:'Emma'}, {src:'/static/1/city.jpeg', name:'Paris'}, {src:'/static/1/tower.jpeg', name:'Eiffel Tower'}, {src:'/static/1/seine-1.jpeg', name:'Seine River'}], story: `One sunny morning, <img class='char' src='/static/1/emma.jpeg'/>
                  (<Title text='Emma' />) began her exciting journey with her loving parents to wonderful <img class='char' src='/static/1/city.jpeg'/>
                  (<Title text='Paris' />). Her eyes grew wide when she saw the tall, sparkling <img class='char' src='/static/1/tower.jpeg'/>
                  (<Title text='Eiffel Tower' />). “It touches the sky!” she shouted with joy. At the grand museum, <Title text='Emma' /> explored bright paintings and shiny coins, feeling like a real adventurer. In a cozy café, she tasted warm bread and sweet cake, like treasures on her trip. Later, she skipped beside the glittering river <img class='char' src='/static/1/seine-1.jpeg'/>
                  (<Title text='Seine' />), waving at colorful boats. At night, the glowing <img class='char' src='/static/1/tower.jpeg'/>
                  (<Title text='Eiffel Tower' />) twinkled like a million stars. “Exploring is magical!” whispered <Title text='Emma' />.` },
                { title: "Lucas at the Amazon River", type: "Proper Nouns (specific names of people, places, or things)", moral: "Protect nature everywhere.", images: [{src:'/static/2/lucas2.jpeg', name:'Lucas'}, {src:'/static/2/amazon.jpeg', name:'Amazon River'}, {src:'/static/2/andes.jpeg', name:'Andes Mountains'}, {src:'/static/2/janauary.jpeg', name:'Lake Janauari'}], story: `<img class='char' src='/static/2/lucas2.jpeg'/>
                  (<Title text='Lucas' />) began his journey along the <img class='char' src='/static/2/amazon.jpeg'/> (<Title text='Amazon River' />) in <Title text='Brazil' />, the heart of <Title text='South America' />. From the <img class='char' src='/static/2/andes.jpeg'/>
                  (<Title text='Andes Mountains' />), waters flowed into the wide river near <Title text='Manaus' />. In the sky above, bright macaws from <Title text='Rio de Janeiro' /> soared, while playful howler monkeys swung in the trees in the forests of <Title text='Amazon' />. On the river, <Title text='Lucas' /> rode a boat past shimmering fish near <img class='char' src='/static/2/janauary.jpeg'/> (<Title text='Lake Janauari' />). A giant butterfly from <Title text='Peru' /> fluttered by, and <Title text='Lucas' /> smiled with wonder. Gazing at the sparkling water, <Title text='Lucas' /> whispered, “The <img class='char' src='/static/2/amazon.jpeg'/> (<Title text='Amazon River' />) is a treasure of Earth that must stay safe forever.”` },
                { title: "Maya’s Birthday in London", type: "Proper Nouns (specific names of people, places, or things)", moral: "Sharing brings happiness.", images: [{src:'/static/3/london.jpeg', name:'London'}, {src:'/static/3/londoneye.jpeg', name:'London Eye'}, {src:'/static/3/bigben.jpeg', name:'Big Ben'}, {src:'/static/3/hydepark.jpeg', name:'Hyde Park'}], story: `It was <img class='char' src='/static/3/maya.jpeg'/> (<Title text='Maya' />)’s birthday, and her family took her to <img class='char' src='/static/3/london.jpeg'/> (<Title text='London' />). In the morning, they visited the <img class='char' src='/static/3/londoneye.jpeg'/> (<Title text='London Eye' />) and watched the shining city from above. They also stopped by <img class='char' src='/static/3/bigben.jpeg'/> (<Title text='Big Ben' />) before lunch. At noon, <Title text='Maya' />’s parents surprised her with a big cake covered in colorful candles. She invited other children at <img class='char' src='/static/3/hydepark.jpeg'/> (<Title text='Hyde Park' />) to join the party. Everyone sang, clapped, and shared slices of cake, cookies, and juice. The children played with balloons and chased playful pigeons. <Title text='Maya' /> smiled and said, “I’m happiest when I share.” Her parents hugged her warmly.` },
                { title: "Grandpa John’s Secret Garden", type: "Proper Nouns (specific names of people, places, or things)", moral: "Caring creates beauty.", images: [{src: '/static/4/john.jpeg', name: 'Grandpa John'}, {src: '/static/4/ella.jpeg', name: 'Ella'}, {src: '/static/4/greenwood.jpeg', name: 'Greenwood Town'}, {src: '/static/4/roses.jpeg', name: 'Roses and Sunflowers'}], story: `<img class='char' src='/static/4/john.jpeg'/> (<Title text='Grandpa John' />) took his granddaughter <img class='char' src='/static/4/ella.jpeg'/> (<Title text='Ella' />) to a quiet garden behind his house in <img class='char' src='/static/4/greenwood.jpeg'/> (<Title text='Greenwood Town' />). “This is my secret place,” he whispered. <Title text='Ella' /> saw bright <img class='char' src='/static/4/roses.jpeg'/> (<Title text='Roses, yellow Sunflowers' />), tall trees, and tiny bees buzzing around. A little fountain splashed cool water, and colorful butterflies danced in the air. Grandpa gave <Title text='Ella' /> a small <Title text='Fiskars' /> (a brand) shovel and said, “Plant this seed with care.” Together they covered it with soil and poured water. “One day, it will bloom,” Grandpa smiled. <Title text='Ella' /> hugged him and said, “Your garden in <Title text='Greenwood Town' /> is so beautiful because you care for it.”` },
                { title: "Sofia’s Adventure at Mount Everest", type: "Proper Nouns (specific names of people, places, or things)", moral: "Courage helps us grow.", images: [{src: '/static/5/everest.jpeg', name: 'Mount Everest'}, {src: '/static/5/nepal.jpeg', name: 'Nepal'}, {src: '/static/5/himalayas.jpeg', name: 'Himalayas'}, {src: '/static/5/lhotse.jpeg', name: 'Lhotse'}], story: `<img class='char' src='/static/5/sofia.jpeg'/> (<Title text='Sofia' />) traveled with her parents to see the great <img class='char' src='/static/5/everest.jpeg'/> (<Title text='Mount Everest' />) in <img class='char' src='/static/5/nepal.jpeg'/> (<Title text='Nepal' />). The snowy mountains looked like shining ice castles. She wore warm boots, a thick jacket, soft gloves, and a woolly hat. The climb was steep, and cold winds blew against her face. At one point, <Title text='Sofia' /> felt tired and wanted to stop. Her father handed her a warm cup of tea and said, “Be brave, little climber.” With courage, <Title text='Sofia' /> took small steps and finally reached a high point near the <img class='char' src='/static/5/himalayas.jpeg'/> (<Title text='Himalayas' />) where she saw clouds beneath her feet and the distant peak of <img class='char' src='/static/5/lhotse.jpeg'/> (<Title text='Lhotse' />) shining in the sun.` },
                { title: "Oliver’s Visit to New York Zoo", type: "Proper Nouns (specific names of people, places, or things)", moral: "Respect animals.", images: [{src: '/static/6/oliver.jpeg', name: 'Oliver'}, {src: '/static/6/green.jpeg', name: 'Mrs. Green'}, {src:'/static/6/lion.jpeg', name:'African Lions'}, {src: '/static/6/zookeeper.jpeg', name: 'Mr. Harris'}], story: `<img class='char' src='/static/6/oliver.jpeg'/> (<Title text='Oliver' />) and his classmates from <Title text='Brighton School' /> visited the <Title text='New York Zoo' /> in <Title text='New York City' />. Their teacher, <img class='char' src='/static/6/green.jpeg'/> (<Title text='Mrs. Green' />), guided them to see the tall giraffes and the roaring <img class='char' src='/static/6/lion.jpeg'/> (<Title text='African Lions' />). Colorful parrots from <Title text='South America' /> squawked loudly, making the children laugh. The zookeeper, <img class='char' src='/static/6/zookeeper.jpeg'/> (<Title text='Mr. Harris' />), explained how animals need food, water, and safe homes. During lunch, <Title text='Oliver' /> shared his sandwiches with <Title text='Sophie' /> under a tree. It was a trip he would never forget.` },{ title: "Common Nouns", type: "section", subheading: "General names for people, places, or things)", chapter: "Chapter 2", image: '/static/ff1.jpeg' },
                { title: "The Helpful Teacher", type: "Common Nouns (general names for people, places, or things)", moral: "Knowledge grows when shared.", story: "At school, Mia struggled to read a long sentence from her book. She looked at her teacher, who smiled kindly. “Let’s try together,” the teacher said, pointing to each word on the page. Soon, Mia read aloud while other children listened. The teacher then gave the class colorful cards and fun games to practice. Mia’s face lit up with a big smile. At the end of the day, she said, “Thank you for helping me.” The teacher replied, “Knowledge grows when we share it with others.” Everyone clapped happily." },
                { title: "The Lost Puppy", type: "Common Nouns (general names for people, places, or things)", moral: "Kindness matters.", story: "One sunny morning, a little boy named Leo saw a tiny puppy near the park. The puppy looked scared and hungry. Leo picked up a small bowl of water from his house and placed it gently in front of the puppy. Soon, the puppy wagged its tail happily. Leo asked the neighbors if anyone had lost a dog. A smiling girl ran forward, shouting, “That’s my puppy!” She hugged Leo and said, “Thank you for being so kind.” The puppy barked joyfully, and everyone cheered." },
                { title: "The Brave Firefighter", type: "Common Nouns (general names for people, places, or things)", moral: "Helping others is noble.", story: "One windy night, a small house caught fire in the village. The frightened family stood outside, holding their children tightly. A brave firefighter arrived with his truck and hose. He climbed a tall ladder, spraying cool water to stop the burning flames. Inside, he found a little cat hiding under a table. Carefully, he carried the cat out, safe and sound. The neighbors clapped and thanked the firefighter for his courage. The family hugged their pet, smiling with relief." },
                { title: "The Busy Farmer", type: "Common Nouns (general names for people, places, or things)", moral: "Hard work gives results.", story: "In a quiet village, a busy farmer woke up early every morning. He picked up his tools and went to the field. The sun shone as he planted tiny seeds in the soil. Day after day, he watered the plants and pulled out the weeds. His children often watched and learned about patience. Soon, green crops grew tall and strong, ready for harvest. The family celebrated together, enjoying the fruits of his labor. The farmer smiled, knowing his efforts brought happiness." },
                { title: "The Children in the Park", type: "Common Nouns (general names for people, places, or things)", moral: "Friendship is joy.", story: "On a bright afternoon, several children gathered in the park. Some brought a colorful ball, others carried sweet snacks. They played under the tall trees, laughing as the birds sang above. Two boys argued over the swing, but soon their friends reminded them to share. The girls built a small sandcastle, while others ran races across the grass. When the sun began to set, they all sat together on a wooden bench, eating cookies and telling funny stories. Everyone went home smiling." },
                { title: "The Market Adventure", type: "Common Nouns (general names for people, places, or things)", moral: "Honesty is the best policy.", story: "One sunny morning, little Tom went with his mother to the market. They walked past colorful shops full of fruits, vegetables, and shining toys. At one stall, Tom picked up a red apple but forgot to pay. As they left, he noticed the apple in his bag. His heart beat fast. “Mom, I didn’t pay for this!” he said. His mother smiled, and they returned it to the kind shopkeeper. The man praised Tom’s honesty and gave him another apple as a gift." },
                { title: "The Golden Apple", type: "Concrete Nouns (things you can see, touch, taste, hear, smell)", moral: "Be grateful for food.", story: "In a quiet orchard, a shiny golden apple grew on a tall tree. One day, a hungry boy found the apple and placed it in his basket. At home, his mother sliced it with a silver knife and shared it on a small plate. The family sat around the wooden table, tasting its sweet flavor. The dog wagged its tail, hoping for a piece. The boy smiled, realizing how special food was. They kept the shiny seed to plant more trees in the garden." },
                { title: "The Broken Toy", type: "Concrete Nouns (things you can see, touch, taste, hear, smell)", moral: "Take care of belongings.", story: "Little Ella loved her soft teddy bear. She carried it in her small bag, placed it on her bed, and even sat it on a wooden chair during meals. One busy day, she left the toy in the garden. Soon, the playful dog found it and pulled at its ear. The thread tore, and fluffy cotton spilled out. Ella cried when she saw her favorite toy broken. Her father stitched it gently with a needle and thread, reminding her to be careful." },
                { title: "The Singing Drum", type: "Concrete Nouns (things you can see, touch, taste, hear, smell)", moral: "Music spreads joy.", story: "In a colorful village, a shiny drum sat inside a small shop. One curious boy saved his coins to buy it. At home, he tapped it with his wooden sticks, and the deep sound echoed through the room. Soon, his friends gathered, clapping their hands and stomping their feet. Even the family’s cat curled up near the door, listening. The cheerful music filled the street, and neighbors smiled, dancing together. The boy’s heart felt light as laughter spread everywhere." },
                { title: "The Magic Kite", type: "Concrete Nouns (things you can see, touch, taste, hear, smell)", moral: "Dreams lift us high.", story: "On a windy day, little Sam found a colorful kite in his wooden box. He ran to the open field, holding the long string tightly. The sun shone above, and the clouds drifted across the blue sky. As the kite soared higher than the tall trees, Sam imagined touching the bright stars and the glowing moon. Birds flew beside it, as if cheering him on. His friends clapped and laughed, watching his kite dance. Sam felt his heart fly with it." },
                { title: "The Painted Chair", type: "Concrete Nouns (things you can see, touch, taste, hear, smell)", moral: "Creativity makes life colorful.", story: "In a cozy room, an old wooden chair stood quietly in the corner. Little Lily noticed its faded legs and dull seat. She brought out her box of bright paints, a soft brush, and a small cup of water. Carefully, she painted red flowers, blue stars, and yellow smiles across the chair’s back. Her dog wagged its tail as she worked, and her mother clapped when she finished. The simple chair now looked like a piece of art, shining with joy." },
                { title: "The Lost Shoes", type: "Concrete Nouns (things you can see, touch, taste, hear, smell)", moral: "Keep things safe.", story: "One sunny morning, Mia wore her favorite blue shoes to the park. She ran across the green grass, jumped over a small stone, and played near the bubbling fountain. After a while, she realized one shoe was missing! She searched behind the tree, under the bench, and near the slide, but it was gone. A kind friend spotted it near the sandbox and returned it. Mia hugged her friend tightly and carefully tied her laces this time. She promised to always keep her belongings safe." },
                { title: "The Gift of Kindness", type: "Abstract Nouns (ideas, feelings, qualities, states)", moral: "Kindness changes the world.", story: "One chilly morning, little Liam saw a hungry cat shivering under a tree. He offered it some warm milk from his cup and a soft blanket from his bag. Nearby, his friends noticed and decided to help too. Together, they shared extra food, a cozy box, and gentle words. The cat purred happily, and the children’s hearts felt light. Their small act of kindness spread through the neighborhood, inspiring others to help birds, dogs, and elderly neighbors." },
                { title: "The Courage of a Little Girl", type: "Abstract Nouns (ideas, feelings, qualities, states)", moral: "Be brave always.", story: "Sofia was nervous about her first swimming lesson at the pool. The deep water seemed scary, and her small hands trembled. Her instructor encouraged her with kind words and showed her gentle strokes. Sofia took a deep breath, held her floating board, and stepped in. Slowly, she paddled past the colorful tiles and splashing waves. Her friends cheered, and her heart filled with pride. By the end of the class, Sofia jumped and smiled, feeling her courage grow." },
                { title: "The Power of Honesty", type: "Abstract Nouns (ideas, feelings, qualities, states)", moral: "Truth wins every time.", story: "In a bright classroom, little Ben accidentally spilled blue paint on a big poster. His friends whispered, “Don’t tell anyone.” Ben felt a heavy guilt in his heart, but he decided to speak the truth. He told the teacher exactly what happened. The teacher smiled and said, “Thank you for your honesty, Ben. Mistakes happen, but truth is important.” Ben felt light and proud. Later, the class helped him fix the poster with colorful markers and glitter. Everyone clapped, celebrating honesty and teamwork." },
                { title: "The Joy of Friendship", type: "Abstract Nouns (ideas, feelings, qualities, states)", moral: "Friends make life better.", story: "In a sunny playground, little Lily felt lonely while other children played together. She held her bright ball and sat near a tall tree. Soon, a kind boy named Max came over and shared his colorful chalk to draw fun pictures. Together, they built a small sandcastle and chased fluttering butterflies. More friends joined, laughing and clapping. Lily’s heart felt warm with happiness. They shared snacks, told stories, and ran across the green grass, smiling together." },
                { title: "The Value of Patience", type: "Abstract Nouns (ideas, feelings, qualities, states)", moral: "Good things take time.", story: "Little Maya planted tiny seeds in a sunny garden. She watered them every morning and watched the soft soil. Days passed, and she felt impatient as nothing grew. Her grandfather smiled and said, “Good things take time.” Maya continued to care for the plants, pulling weeds and singing gentle songs. Slowly, bright flowers bloomed, and green leaves reached for the sun. Maya’s heart filled with joy as butterflies danced around. She realized that patience and care made her garden beautiful." },
                { title: "The Peaceful Garden", type: "Abstract Nouns (ideas, feelings, qualities, states)", moral: "Peace brings happiness.", story: "In a quiet garden, little Aiden walked among soft flowers and tall trees. The gentle breeze carried the sweet fragrance of roses and lavender. Birds sang joyful songs while a small fountain splashed cool water nearby. Aiden’s heart felt calm as he watched butterflies land on colorful petals. His friend Maya joined him, and together they spread seeds in the soil, humming cheerful tunes. Sitting on a wooden bench, they breathed deeply, feeling the warmth of the sun. In the peaceful silence, Aiden realized that calm moments make life happy." },
                { title: "The Flock of Birds", type: "Collective Nouns (names for groups)", moral: "Unity gives strength.", story: "On a sunny morning, a flock of colorful birds gathered in the big tree near the river. Each little bird chirped a happy song. Suddenly, strong winds blew, making it hard for them to fly. The elder bird said, “Stay close, and fly together!” The small birds held their wings near one another, forming a tight group. Together, they soared above the tall mountains, crossed the sparkling lake, and reached a safe forest. The young birds learned that sticking together made even the toughest journey easier." },
                { title: "The Herd of Elephants", type: "Collective Nouns (names for groups)", moral: "Families care for each other.", story: "In the vast savannah, a herd of gentle elephants moved together near a cool river. The tiny baby elephants played in the soft mud, while the strong adults guarded them carefully. When a hungry lion appeared nearby, the elders raised their tall trunks and trumpeted loudly. The calves huddled close to the mothers, feeling safe. One little elephant got stuck in a deep ditch, but the herd worked together, pulling it out with their strong legs and trunks. The sun set as the herd moved forward, safe and united." },
                { title: "The Team of Friends", type: "Collective Nouns (names for groups)", moral: "Teamwork makes us stronger.", story: "In a sunny playground, a team of cheerful friends gathered for a friendly soccer match. Each child carried a shiny ball, and their coach handed out colorful cones to mark the field. At first, the players tried to score alone, but the ball often missed the goal. The coach reminded them, “Pass to each other and work together!” The children learned to share the ball, coordinate their moves, and cheer for one another. With teamwork, they scored goals and celebrated together." },
                { title: "The Class Trip", type: "Collective Nouns (names for groups)", moral: "Obey rules and stay safe.", story: "One sunny morning, a class of excited children boarded a bright yellow bus for a trip to the zoo. Their teacher reminded everyone to follow the rules: hold hands, stay in line, and listen carefully. The students carried small bags with snacks, water, and notebooks to write observations. At the entrance, the children watched playful monkeys, tall giraffes, and roaring lions. Everyone followed the paths and crossed the bridges safely. By the end of the day, the students returned home happily, smiling and sharing stories of the fun day." },
                { title: "The Army of Ants", type: "Collective Nouns (names for groups)", moral: "Small efforts achieve big goals.", story: "In a sunny garden, an army of tiny ants marched across the soft soil. Each ant carried a small leaf or crumb, working steadily toward their big nest under a tall tree. Suddenly, a strong wind scattered some crumbs, but the ants didn’t give up. They coordinated, helping each other lift heavy pieces and cross small stones. Slowly, the nest grew, and the ants stored food for the coming days. Even though each ant was small, their combined efforts created a safe, thriving home." },
                { title: "The Family Picnic", type: "Collective Nouns (names for groups)", moral: "Family is love.", story: "On a sunny Saturday, a happy family packed their colorful basket with sandwiches, fruits, and cold juice. They spread a soft blanket under a big tree near the sparkling river. The children ran and played with a bright ball, while the parents prepared a small fire to roast marshmallows. Birds chirped from the tall trees, and butterflies danced around the blooming flowers. They laughed, shared stories, and enjoyed the tasty food together. As the sun began to set, everyone hugged, feeling warm hearts and happy memories." },
                { title: "The Two Apples", type: "Countable Nouns (things we can count)", moral: "Sharing is caring.", story: "One sunny morning, little Anna picked two shiny apples from her garden. She held them tightly in her small hands and skipped to the park. Along the way, she met her friend Ben, who looked hungry. Anna thought for a moment and said, “Let’s share these apples!” They split the sweet fruit, biting into the crisp skin and juicy flesh. Nearby birds chirped as if cheering them on. Anna smiled at Ben, and he thanked her with a big hug. Sharing made the day bright for both children." },
                { title: "The Three Kittens", type: "Countable Nouns (things we can count)", moral: "Care for pets.", story: "One rainy morning, little Emma found three tiny kittens shivering under a wooden bench. She gently picked up each kitten and carried them to her cozy house. She gave them warm blankets, small bowls of milk, and soft toys to play with. Her brother helped make a little bed near the fireplace. The kittens purred happily, their tiny tails swaying. Emma learned how important it was to feed and care for pets, cleaning their fur and making sure they were safe. By evening, all three kittens slept peacefully in the warm home." },
                { title: "The Five Stars", type: "Countable Nouns (things we can count)", moral: "Shine in your way.", story: "One clear night, little Liam looked at the sky and saw five bright stars twinkling above. Each star sparkled differently—one was red, one blue, one green, one yellow, and one white. Liam whispered to his sister, “Let’s make wishes!” They each closed their eyes and wished for something special. The moon smiled as the stars shimmered even brighter. Liam realized that, just like the stars, every person can shine in their own way. He ran to tell his friends, encouraging them to follow their dreams, big or small, under the sparkling sky." },
                { title: "The Ten Books", type: "Countable Nouns (things we can count)", moral: "Reading grows the mind.", story: "In a sunny library, little Maya found ten colorful books stacked on a wooden shelf. She carried them carefully to a soft chair by the window. One by one, she opened the pages and explored magical stories about dragons, forests, rivers, and faraway lands. Her friend Leo joined her, and together they read about brave heroes, clever animals, and shining stars. Each book brought new ideas, words, and adventures. By the end of the day, Maya’s mind felt full of imagination and excitement. She promised to read every day." },
                { title: "The Seven Friends", type: "Countable Nouns (things we can count)", moral: "Friendship is precious.", story: "On a sunny afternoon, seven happy friends met at the neighborhood park. Each child carried a small toy or colorful ball. They played games, shared snacks, and built a tiny fort from sticks and leaves. When one friend fell while climbing a small hill, the others ran to help. They held hands, laughed, and cheered, making sure everyone was safe. Birds sang from tall trees, and butterflies danced above bright flowers. As the sun began to set, the friends hugged and promised to meet again. They realized their friendship was their greatest treasure." },
                { title: "The Four Balloons", type: "Countable Nouns (things we can count)", moral: "Simple things bring joy.", story: "On a sunny morning, little Sophie received four colorful balloons from her mother. She held one red, one blue, one yellow, and one green balloon tightly in her small hands. At the park, she ran across the soft grass, letting the balloons float above her head. Her friends saw the bright colors and joined her, laughing and chasing the floating balloons. A gentle breeze carried them higher, making everyone giggle. Sophie realized that she didn’t need big gifts to be happy—the simple joy of balloons and friends made her heart shine." },
                { title: "The Importance of Water", type: "Uncountable Nouns (things we cannot count)", moral: "Save every drop.", story: "In a small village, little Aarav noticed the water in the well was running low. He saw adults carrying buckets of water from the river and realized how precious it was. Aarav filled a small cup carefully, washing only his hands and saving the rest. He reminded his friends to turn off the tap and not waste water while playing. That evening, they collected rain water in a barrel. The children learned that every drop of water counts. With care, the village had enough for drinking, cooking, and bathing." },
                { title: "The Taste of Sugar", type: "Uncountable Nouns (things we cannot count)", moral: "Don’t waste food.", story: "Little Nina helped her mother bake sweet cookies using sugar, flour, and butter. She measured the sugar carefully, tasting a tiny pinch as she stirred the batter. When the cookies came out of the oven, their sweet aroma filled the kitchen. Nina shared the cookies with her friends, watching them smile with joy. One friend dropped a cookie on the floor, and Nina reminded everyone to be careful. She realized that sweet food is precious and should not be wasted. Together, they cleaned up, appreciating the effort that went into making the treats." },
                { title: "The Beauty of Music", type: "Uncountable Nouns (things we cannot count)", moral: "Music heals the heart.", story: "In a quiet room, little Liam listened to soft music from a small piano. The gentle melody filled the air, calming his restless thoughts. He closed his eyes and felt happy as the soothing sound echoed through the house. His mother joined, singing along, while the cat purred nearby. Friends from the neighborhood peeked in, smiling at the cheerful tunes. Liam realized that music brings comfort, joy, and peace to the heart. Even on cloudy days, the beauty of music made everything feel brighter and lighter." },
                { title: "The Treasure of Knowledge", type: "Uncountable Nouns (things we cannot count)", moral: "Learning is endless.", story: "In a sunny classroom, little Sara discovered a bright book filled with stories, facts, and pictures. The more she read, the more knowledge she gained about animals, rivers, stars, and faraway lands. Her teacher encouraged her to explore new ideas and ask questions. Each day, Sara’s mind grew with exciting information, and she shared her learning with friends during playtime. Even at home, she read stories aloud to her family, discovering new words and concepts. Sara realized that learning never ends, and each new piece of knowledge is a treasure." },
                { title: "The Warmth of Love", type: "Uncountable Nouns (things we cannot count)", moral: "Love makes us strong.", story: "On a chilly morning, little Emma felt cold and lonely in her room. Her mother wrapped her in a soft blanket and gave her warm soup in a tiny bowl. The gentle touch and kind words made Emma’s heart feel safe and happy. Her father joined, reading a cheerful story, and her siblings brought handmade cards. The house filled with laughter, hugs, and the comforting presence of family. Emma realized that love gives strength, courage, and warmth, making even cold days bright and joyful." },
                { title: "The Power of Hope", type: "Uncountable Nouns (things we cannot count)", moral: "Hope lights the way.", story: "Little Noah watched dark clouds cover the bright sky. He felt sad as the heavy rain poured, flooding the small garden. His grandmother held his hand and said, “Hope will bring sunshine again.” Noah planted tiny seeds in wet soil, believing they would grow. Day by day, the dark clouds cleared, and the warm sunlight shone. Green sprouts appeared, and colorful flowers bloomed. Noah’s heart filled with joy, realizing that hope gives strength during difficult times. Even in stormy days, hope lights the way forward." },
              ].map((story, idx) => {
                // Page number logic: start numbering from 1 at the 3rd page (idx 2)
                const pageNumber = idx >= 2 ? (idx - 1) : '';
                if (story.type === "empty") {
                  return (
                    <div key={idx} className="storybook-pdf-page leftc px-10 my-10 p-6 min-h-[1020px] flex flex-col bg-white">
                      <h3
                        className="font-weight-600 mb-[20px] text-3xl text-center font-black mt-[40px]"
                        style={titleStyles[titleStyleIdxMap[0] ?? 0]}
                      >
                        Preface
                      </h3>
                      <div class="markdown prose dark:prose-invert w-full break-words light markdown-new-styling text-lg">
                        <p className="mb-5 mt-8">Hello, young readers and wonderful parents!</p>
                        <p className="mb-5">I am <strong >Satyanarayan Mishra</strong>, an author, educator, and lifelong learner. Over the years, I have discovered the joy of combining stories with learning, especially for young children. My goal is to make learning simple, fun, and memorable by weaving it into exciting little journeys full of imagination, adventure, and morals. Introducing <strong>Visual-First Academic Learning System</strong>.</p>
                        <p className="mb-5">This book is designed to teach children about <strong >nouns</strong> through delightful short stories. Each story is not only a lesson in grammar but also a journey into kindness, courage, friendship, and discovery. I truly believe that when children learn with stories, the knowledge stays with them forever.</p>
                        <p className="mb-5">It is my hope that this book becomes a companion for your child, one that sparks curiosity, builds creativity, and makes learning a joyful adventure.</p>
                        <p className="mb-5">Thank you for being part of this journey.</p>
                        <p className="mb-5">With love and learning,<br />
                          <strong >Satyanarayan Mishra</strong></p>
                        <hr className="mb-5" />
                        <p className="mb-5">Scan the QR code below to see all my books in one place:</p>
                        <p >QR</p>
                      </div>
                    </div>
                  )
                }
                if (story.type === "index") {
                  // Section list and their corresponding first page numbers (assume each section starts at a known index)
                  const sectionList = [
                    { name: "Proper Nouns", page: 1 },
                    { name: "Common Nouns", page: 8 },
                    { name: "Concrete Nouns", page: 15 },
                    { name: "Abstract Nouns", page: 22 },
                    { name: "Collective Nouns", page: 29 },
                    { name: "Countable Nouns", page: 36 },
                    { name: "Uncountable Nouns", page: 42 },
                    { name: "Material Nouns", page: 49 },
                  ];
                  return (
                    <div key={story.title} className="storybook-pdf-page leftc px-10 my-10 p-6 min-h-[1020px] flex flex-col">
                      <h3
                        className="font-weight-600 mb-[20px] text-3xl text-center font-black mt-[70px]"
                        style={titleStyles[titleStyleIdxMap[0] ?? 0]}
                      >
                        {story.title}
                      </h3>
                      <div className="mt-10 flex flex-row justify-center gap-12">
                        <div className="flex-1">
                          {sectionList.map((section, sIdx) => (
                            <div key={section.name} className="mb-6 flex flex-row items-center justify-between">
                              <h4 className="text-2xl font-bold mb-2">{section.name}</h4>
                              <span className="ml-4 text-xl text-gray-500">{section.page}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="block text-center text-gray-500 mt-[200px]">{pageNumber}</div>
                    </div>
                  )
                }
                if (story.type === "section") {
                  return (
                    <div key={story.title} className="storybook-pdf-page leftc px-10 my-10 p-6 min-h-[1020px] flex flex-col">
                      {/* ...existing code... */}
                      <h3
                        className="font-weight-600 mb-[20px] text-6xl text-center font-black mt-[40px]"
                        style={titleStyles[titleStyleIdxMap[0] ?? 0]}
                      >
                        {story.title}
                      </h3>
                      <img src={story.image} alt='section' />
                      <h3
                        className="font-weight-600 mb-[20px] text-3xl text-center font-black mt-[20px]"
                        style={titleStyles[titleStyleIdxMap[4] ?? 0]}
                      >
                        {story.subheading}
                      </h3>
                      <div className="block text-center text-gray-500">{pageNumber}</div>
                    </div>
                  )
                }
                return (
                  <div key={story.title} className="storybook-pdf-page leftc px-10 my-10 bg-white p-6">
                    <div className="mb-8">
                      <EnhancedContextMenu>
                        <h1
                          className="font-weight-600 mb-[50px] text-2xl"
                          style={titleStyles[titleStyleIdxMap[0] ?? 0]}
                          onClick={e => {
                            if (window.getSelection && window.getSelection().toString().length === 0) {
                              handleTitleClick(0);
                            }
                          }}
                        >
                          <Title text={story.title} />
                        </h1>
                        <h2
                          style={{
                            lineHeight: "2rem",
                            fontFamily: "anton-regular",
                          }}
                          className="text-2xl text-left mb-5"
                        >
                          <p className=" mb-[20px] font-bold text-lg">
                            Moral: {story.moral}
                          </p>
                          <div className="mt-4 text-1.5xl text-gray-700 text-justify leading-[2]">
                            {renderStoryWithComponents(story.story)}
                          </div>

                        </h2>
                        {/* <h3>
                          {story.type}
                        </h3> */}
                        <div className="mt-10 flex justify-center">
                          {story.images && story.images.map((img, imgIdx) => (
                            <div>
                            <img
                              key={imgIdx}
                              src={img.src}
                              alt={`Story Image ${imgIdx + 1}`}
                              className="mx-2 rounded-lg"
                              style={{ maxWidth: '180px', maxHeight: '180px', objectFit: 'cover' }}
                            /> {img.name}</div>
                          ))}
                        </div>
                      </EnhancedContextMenu>
                    </div>
                    <div className="block text-center text-gray-500">{pageNumber}</div>
                  </div>
                )
              })}
              {/* Static Story Pages End */}
              {/* Static Page End */}




            </div>
          </ImageConverter>
        </div>

        <div className="col-span-2 pb-8">
          <div className="sticky top-0">
            <h2 className="p-4 text-2xl font-bold">Controls</h2>
            <button
              className="p-2 bg-deepseablue text-white rounded hover:bg-blue-700 mt-4"
              onClick={handleExportPDF}
            >
              Export to PDF
            </button>
          </div>
        </div>
      </div>


      <div className="bg-orange h-1 mt-8"></div>
      <div className="bg-deepseablue text-white">
        <h1 className="text-3xl p-4">🎨 AI-Powered Children's Book Creation Platform</h1>
      </div>
      <Footer />

      {/* Image selection modal */}
      {editingImageId && (
        (() => {
          // Size options
          const sizeOptions = [
            { label: 'XS', value: 'XS', px: 50 },
            { label: 'S', value: 'S', px: 80 },
            { label: 'M', value: 'M', px: 120 },
            { label: 'L', value: 'L', px: 180 },
            { label: 'XL', value: 'XL', px: 250 },
          ];
          const getSizePx = (size) => {
            const opt = sizeOptions.find(o => o.value === size);
            return opt ? opt.px : 120;
          };
          // Handlers
          const handleSelectImage = (src) => {
            setModalState(s => ({ ...s, selectedSrc: src }));
          };
          const handleSelectSize = (size) => {
            setModalState(s => ({ ...s, selectedSize: size }));
          };
          const handleCancel = () => {
            setEditingImageId(null);
            setModalState({ selectedSrc: '', selectedSize: 'M', openForId: null });
          };
          const handleOk = () => {
            setPages(prevPages => prevPages.map(page => ({
              ...page,
              images: page.images
                ? page.images.map(img => img.id === editingImageId ? { ...img, src: modalState.selectedSrc, size: modalState.selectedSize } : img)
                : [],
            })));
            setEditingImageId(null);
            setModalState({ selectedSrc: '', selectedSize: 'M', openForId: null });
          };
          // Handler to delete image
          const handleDelete = () => {
            setPages(prevPages => prevPages.map(page => ({
              ...page,
              images: page.images ? page.images.filter(img => img.id !== editingImageId) : [],
            })));
            setEditingImageId(null);
            setModalState({ selectedSrc: '', selectedSize: 'M', openForId: null });
          };
          return (
            <div style={{
              position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
              background: 'rgba(0,0,0,0.3)', zIndex: 9999, display: 'flex',
              alignItems: 'center', justifyContent: 'center'
            }}>
              <div style={{ background: '#fff', padding: 32, borderRadius: 16, width: '70vw', height: '80vh', minWidth: 320, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                <h2 className="text-xl mb-4">Select Image</h2>
                {/* Preview current selection */}
                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                  <img
                    src={modalState.selectedSrc}
                    alt="Preview"
                    style={{
                      width: getSizePx(modalState.selectedSize),
                      height: getSizePx(modalState.selectedSize),
                      objectFit: 'contain',
                      borderRadius: 12,
                      border: '3px solid #457b9d',
                      marginBottom: 8
                    }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 8 }}>
                    {sizeOptions.map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => handleSelectSize(opt.value)}
                        style={{
                          padding: '4px 12px',
                          borderRadius: 6,
                          border: opt.value === modalState.selectedSize ? '2px solid #e63946' : '1px solid #ccc',
                          background: opt.value === modalState.selectedSize ? '#ffe5e5' : '#f7f7f7',
                          fontWeight: opt.value === modalState.selectedSize ? 'bold' : 'normal',
                          cursor: 'pointer',
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Image options */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, overflowY: 'auto', justifyContent: 'center' }}>
                  {imageOptions.map(opt => (
                    <img
                      key={opt.src}
                      src={opt.src}
                      alt={opt.label}
                      style={{
                        width: 100,
                        height: 100,
                        objectFit: 'cover',
                        borderRadius: 8,
                        border: modalState.selectedSrc === opt.src ? '3px solid #e63946' : '2px solid #eee',
                        cursor: 'pointer',
                        boxShadow: modalState.selectedSrc === opt.src ? '0 0 8px #e63946' : 'none',
                      }}
                      onClick={() => handleSelectImage(opt.src)}
                      title={opt.label}
                    />
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 16, marginTop: 32 }}>
                  <button className="px-4 py-2 bg-red-500 rounded" onClick={handleDelete}>Delete Image</button>
                  <button className="px-4 py-2 bg-blue-600 rounded" onClick={handleOk}>Ok</button>
                  <button className="px-4 py-2 bg-gray-200 rounded" onClick={handleCancel}>Cancel</button>
                </div>
              </div>
            </div>
          );
        })()
      )}
    </div>
  );
}

// https://www.sarasoueidan.com/blog/css-svg-clipping/
// https://boxy-svg.com/embed
