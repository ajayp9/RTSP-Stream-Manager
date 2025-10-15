import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

const OverlayForm = ({ overlay, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'text',
    content: { text: '', color: '#ffffff', fontSize: '16px', bold: false },
    position: { x: 50, y: 50 },
    size: { width: 200, height: 50 }
  });

  useEffect(() => {
    if (overlay) {
      setFormData(overlay);
    }
  }, [overlay]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (overlay) {
        // Update existing overlay
        await axios.put(`${API_BASE}/overlays/${overlay._id}`, formData);
      } else {
        // Create new overlay
        await axios.post(`${API_BASE}/overlays`, formData);
      }
      onSave();
      onClose();
    } catch (error) {
      console.error('Error saving overlay:', error);
      alert('Error saving overlay');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleContentChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      content: {
        ...prev.content,
        [name]: type === 'checkbox' ? checked : value
      }
    }));
  };

  const handlePositionChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      position: {
        ...prev.position,
        [name]: parseInt(value)
      }
    }));
  };

  const handleSizeChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      size: {
        ...prev.size,
        [name]: parseInt(value)
      }
    }));
  };

  return (
    <div className="overlay-form-modal">
      <div className="modal-content">
        <h2>{overlay ? 'Edit Overlay' : 'Create New Overlay'}</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name:</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Type:</label>
            <select name="type" value={formData.type} onChange={handleChange}>
              <option value="text">Text</option>
              <option value="logo">Logo</option>
            </select>
          </div>

          {formData.type === 'text' && (
            <>
              <div className="form-group">
                <label>Text:</label>
                <input
                  type="text"
                  name="text"
                  value={formData.content.text}
                  onChange={handleContentChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Color:</label>
                <input
                  type="color"
                  name="color"
                  value={formData.content.color}
                  onChange={handleContentChange}
                />
              </div>
              
              <div className="form-group">
                <label>Font Size:</label>
                <input
                  type="text"
                  name="fontSize"
                  value={formData.content.fontSize}
                  onChange={handleContentChange}
                />
              </div>
              
              <div className="form-group">
                <label>
                  <input
                    type="checkbox"
                    name="bold"
                    checked={formData.content.bold}
                    onChange={handleContentChange}
                  />
                  Bold
                </label>
              </div>
            </>
          )}

          {formData.type === 'logo' && (
            <div className="form-group">
              <label>Logo URL:</label>
              <input
                type="url"
                name="url"
                value={formData.content.url || ''}
                onChange={handleContentChange}
                required
              />
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label>Position X:</label>
              <input
                type="number"
                name="x"
                value={formData.position.x}
                onChange={handlePositionChange}
              />
            </div>
            
            <div className="form-group">
              <label>Position Y:</label>
              <input
                type="number"
                name="y"
                value={formData.position.y}
                onChange={handlePositionChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Width:</label>
              <input
                type="number"
                name="width"
                value={formData.size.width}
                onChange={handleSizeChange}
              />
            </div>
            
            <div className="form-group">
              <label>Height:</label>
              <input
                type="number"
                name="height"
                value={formData.size.height}
                onChange={handleSizeChange}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              {overlay ? 'Update' : 'Create'} Overlay
            </button>
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OverlayForm;