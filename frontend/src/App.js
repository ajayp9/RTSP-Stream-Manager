import React, { useState, useEffect } from 'react';
import axios from 'axios';
import VideoPlayer from './components/VideoPlayer';
import OverlayManager from './components/OverlayManager';
import StreamSettings from './components/StreamSettings';
import './App.css';

const API_BASE = 'http://localhost:5000/api';

function App() {
  const [overlays, setOverlays] = useState([]);
  const [rtspUrl, setRtspUrl] = useState('');
  const [activeTab, setActiveTab] = useState('stream');

  useEffect(() => {
    fetchOverlays();
  }, []);

  const fetchOverlays = async () => {
    try {
      const response = await axios.get(`${API_BASE}/overlays`);
      setOverlays(response.data);
    } catch (error) {
      console.error('Error fetching overlays:', error);
    }
  };

  const handleStreamSubmit = async (url) => {
    try {
      await axios.post(`${API_BASE}/stream-info`, { rtsp_url: url });
      setRtspUrl(url);
      alert('Stream URL set successfully!');
    } catch (error) {
      console.error('Error setting stream:', error);
      alert('Error setting stream URL');
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>RTSP Stream Viewer</h1>
        <nav>
          <button 
            className={activeTab === 'stream' ? 'active' : ''} 
            onClick={() => setActiveTab('stream')}
          >
            Live Stream
          </button>
          <button 
            className={activeTab === 'overlays' ? 'active' : ''} 
            onClick={() => setActiveTab('overlays')}
          >
            Manage Overlays
          </button>
          <button 
            className={activeTab === 'settings' ? 'active' : ''} 
            onClick={() => setActiveTab('settings')}
          >
            Stream Settings
          </button>
        </nav>
      </header>

      <main>
        {activeTab === 'stream' && (
          <VideoPlayer rtspUrl={rtspUrl} overlays={overlays} />
        )}
        
        {activeTab === 'overlays' && (
          <OverlayManager 
            overlays={overlays} 
            onOverlayUpdate={fetchOverlays} 
          />
        )}
        
        {activeTab === 'settings' && (
          <StreamSettings 
            onStreamSubmit={handleStreamSubmit} 
            currentUrl={rtspUrl}
          />
        )}
      </main>
    </div>
  );
}

export default App;