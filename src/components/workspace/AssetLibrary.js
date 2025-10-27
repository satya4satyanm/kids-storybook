import React, { useState } from 'react';
import { useProject } from '../../contexts/ProjectContext';
import './AssetLibrary.css';

const AssetLibrary = () => {
  const { activeProject, assets, updateAsset, deleteAsset } = useProject();
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [showGenerateModal, setShowGenerateModal] = useState(false); // Deprecated modal (kept for future built-in AI)
  const [generatePrompt, setGeneratePrompt] = useState('');

  if (!activeProject) {
    return (
      <div className="asset-library-empty">
        <div className="empty-icon">📁</div>
        <h3>No Project Selected</h3>
        <p>Please select or create a project to view assets</p>
      </div>
    );
  }

  const filteredAssets = assets.filter(asset => {
    const matchesFilter = filter === 'all' || asset.type === filter;
    const matchesSearch = asset.prompt?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          asset.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const handleGenerateImage = async (e) => {
    e.preventDefault();
    // Feature deprecated
    alert('The Chrome extension based image generation has been removed. Built-in AI generation will arrive in a future update. For now, add assets manually.');
    setShowGenerateModal(false);
    setGeneratePrompt('');
  };

  const handleDeleteAsset = (assetId) => {
    if (window.confirm('Are you sure you want to delete this asset?')) {
      deleteAsset(assetId);
      if (selectedAsset?.id === assetId) {
        setSelectedAsset(null);
      }
    }
  };

  const handleTagAdd = (assetId, tag) => {
    const asset = assets.find(a => a.id === assetId);
    if (asset && !asset.tags?.includes(tag)) {
      updateAsset(assetId, {
        tags: [...(asset.tags || []), tag]
      });
    }
  };

  return (
    <div className="asset-library">
      <div className="library-header">
        <h2>🖼️ Asset Library</h2>
        {/* Extension-based AI generation removed */}
      </div>

      {/* Filters */}
      <div className="library-controls">
        <div className="filter-tabs">
          <button 
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All ({assets.length})
          </button>
          <button 
            className={filter === 'image' ? 'active' : ''}
            onClick={() => setFilter('image')}
          >
            Images ({assets.filter(a => a.type === 'image').length})
          </button>
          <button 
            className={filter === 'document' ? 'active' : ''}
            onClick={() => setFilter('document')}
          >
            Documents ({assets.filter(a => a.type === 'document').length})
          </button>
        </div>

        <input
          type="text"
          className="search-input"
          placeholder="Search assets..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Asset Grid */}
      <div className="assets-grid">
        {filteredAssets.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎨</div>
            <h3>No assets yet</h3>
            <p>Generate images with AI or upload your own assets</p>
            <button 
              className="btn-primary"
              onClick={() => setShowGenerateModal(true)}
            >
              Generate First Image
            </button>
          </div>
        ) : (
          filteredAssets.map(asset => (
            <div 
              key={asset.id}
              className="asset-card"
              onClick={() => setSelectedAsset(asset)}
            >
              {asset.type === 'image' && (
                <div className="asset-thumbnail">
                  <img src={asset.url} alt={asset.prompt || 'Asset'} />
                  <div className="asset-overlay">
                    <button className="overlay-btn">View</button>
                  </div>
                </div>
              )}
              
              <div className="asset-info">
                <div className="asset-meta">
                  <span className="asset-source">{asset.source}</span>
                  <span className="asset-date">
                    {new Date(asset.uploadedAt).toLocaleDateString()}
                  </span>
                </div>
                
                {asset.prompt && (
                  <p className="asset-prompt">
                    {asset.prompt.substring(0, 60)}...
                  </p>
                )}

                {asset.tags && asset.tags.length > 0 && (
                  <div className="asset-tags">
                    {asset.tags.slice(0, 3).map((tag, i) => (
                      <span key={i} className="tag">{tag}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Asset Detail Modal */}
      {selectedAsset && (
        <div className="modal-overlay" onClick={() => setSelectedAsset(null)}>
          <div className="modal modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Asset Details</h2>
              <button 
                className="modal-close"
                onClick={() => setSelectedAsset(null)}
              >
                ×
              </button>
            </div>

            <div className="modal-content asset-detail">
              {selectedAsset.type === 'image' && (
                <div className="asset-preview">
                  <img src={selectedAsset.url} alt={selectedAsset.prompt} />
                </div>
              )}

              <div className="asset-details">
                <div className="detail-group">
                  <label>Prompt</label>
                  <p>{selectedAsset.prompt || 'No prompt'}</p>
                </div>

                <div className="detail-group">
                  <label>Source</label>
                  <p>{selectedAsset.source}</p>
                </div>

                <div className="detail-group">
                  <label>Uploaded</label>
                  <p>{new Date(selectedAsset.uploadedAt).toLocaleString()}</p>
                </div>

                <div className="detail-group">
                  <label>Tags</label>
                  <div className="asset-tags">
                    {selectedAsset.tags?.map((tag, i) => (
                      <span key={i} className="tag">{tag}</span>
                    ))}
                  </div>
                </div>

                <div className="modal-actions">
                  <button 
                    className="btn-danger"
                    onClick={() => handleDeleteAsset(selectedAsset.id)}
                  >
                    Delete Asset
                  </button>
                  <a 
                    href={selectedAsset.url} 
                    download
                    className="btn-primary"
                  >
                    Download
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Generate Modal */}
      {showGenerateModal && (
        <div className="modal-overlay" onClick={() => setShowGenerateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Generate Image with AI</h2>
              <button 
                className="modal-close"
                onClick={() => setShowGenerateModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleGenerateImage} className="modal-content">
              <div className="form-group">
                <label>Image Prompt</label>
                <textarea
                  value={generatePrompt}
                  onChange={(e) => setGeneratePrompt(e.target.value)}
                  placeholder="Describe the image you want to generate..."
                  rows="4"
                  required
                />
                <small className="form-hint">
                  Example: "A friendly dragon playing in a magical forest, colorful children's book illustration style"
                </small>
              </div>

              <div className="modal-actions">
                <button 
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowGenerateModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Open Perchance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetLibrary;
