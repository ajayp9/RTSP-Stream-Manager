import React, { useState } from 'react';
import axios from 'axios';
import OverlayForm from './OverlayForm';

const API_BASE = 'http://localhost:5000/api';

const OverlayManager = ({ overlays, onOverlayUpdate }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingOverlay, setEditingOverlay] = useState(null);

  const handleDelete = async (overlayId) => {
    if (window.confirm('Are you sure you want to delete this overlay?')) {
      try {
        await axios.delete(`${API_BASE}/overlays/${overlayId}`);
        onOverlayUpdate();
      } catch (error) {
        console.error('Error deleting overlay:', error);
        alert('Error deleting overlay');
      }
    }
  };

  const handleEdit = (overlay) => {
    setEditingOverlay(overlay);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingOverlay(null);
  };

  return (
    <div className="overlay-manager">
      <div className="overlay-header">
        <h2>Manage Overlays</h2>
        <button 
          className="btn-primary" 
          onClick={() => setShowForm(true)}
        >
          Add New Overlay
        </button>
      </div>

      {showForm && (
        <OverlayForm 
          overlay={editingOverlay}
          onSave={onOverlayUpdate}
          onClose={handleFormClose}
        />
      )}

      <div className="overlays-list">
        {overlays.map((overlay) => (
          <div key={overlay._id} className="overlay-item">
            <div className="overlay-info">
              <h3>{overlay.name}</h3>
              <p>Type: {overlay.type}</p>
              <p>Position: ({overlay.position.x}, {overlay.position.y})</p>
              <p>Size: {overlay.size.width} x {overlay.size.height}</p>
            </div>
            <div className="overlay-actions">
              <button 
                className="btn-edit"
                onClick={() => handleEdit(overlay)}
              >
                Edit
              </button>
              <button 
                className="btn-delete"
                onClick={() => handleDelete(overlay._id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
        
        {overlays.length === 0 && (
          <p>No overlays created yet. Click "Add New Overlay" to create one.</p>
        )}
      </div>
    </div>
  );
};

export default OverlayManager;