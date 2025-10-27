import React from 'react';
import { useProject } from '../contexts/ProjectContext';

/**
 * LayoutSelector
 * Lets user pick a basic layout template for the story.
 * Layout object shape stored on story: { type: string, options: { ... } }
 */
const LAYOUTS = [
  {
    type: 'single-page',
    label: 'Single Page (image above text)',
    description: 'One illustration on top, story text below.',
    preview: '🖼️\n———\n✍️ text'
  },
  {
    type: 'image-left',
    label: 'Image Left / Text Right',
    description: 'Landscape layout with illustration left and story text right.',
    preview: '🖼️ | ✍️'
  },
  {
    type: 'image-right',
    label: 'Text Left / Image Right',
    description: 'Mirrored layout for visual variety.',
    preview: '✍️ | 🖼️'
  },
  {
    type: 'double-spread',
    label: 'Double Spread',
    description: 'Full spread art with text overlay or caption.',
    preview: '🖼️🖼️\n✍️'
  },
  {
    type: 'grid-2',
    label: 'Two Panel Grid',
    description: 'Two smaller images side by side above text.',
    preview: '🖼️ 🖼️\n✍️'
  }
];

const LayoutSelector = ({ storyId }) => {
  const { activeProject, updateStory } = useProject();
  if (!activeProject) return null;
  const story = (activeProject.stories || []).find(s => s.id === storyId);
  if (!story) return null;
  const currentType = story.layout?.type || 'single-page';

  const selectLayout = (type) => {
    updateStory(storyId, { layout: { type, options: {} } });
  };

  return (
    <div className="layout-selector space-y-3">
      <h3 className="text-lg font-semibold">Layout</h3>
      <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-4">
        {LAYOUTS.map(l => {
          const active = currentType === l.type;
          return (
            <button
              key={l.type}
              onClick={() => selectLayout(l.type)}
              className={`border rounded p-3 text-left text-xs hover:border-purple-500 transition relative ${active ? 'ring-2 ring-purple-600 bg-purple-50' : ''}`}
            >
              <div className="font-bold mb-1">{l.label}</div>
              <pre className="text-[10px] font-mono leading-snug mb-1 whitespace-pre-wrap">{l.preview}</pre>
              <div className="text-[10px] text-gray-600 line-clamp-3">{l.description}</div>
              {active && <span className="absolute top-1 right-1 text-[10px] bg-purple-600 text-white px-1 rounded">Selected</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default LayoutSelector;
