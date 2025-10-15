import React, { useState } from 'react';

const StreamSettings = ({ onStreamSubmit, currentUrl }) => {
  const [rtspUrl, setRtspUrl] = useState(currentUrl || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (rtspUrl.trim()) {
      onStreamSubmit(rtspUrl.trim());
    } else {
      alert('Please enter a valid RTSP URL');
    }
  };

  return (
    <div className="stream-settings">
      <h2>Stream Settings</h2>
      
      <form onSubmit={handleSubmit} className="stream-form">
        <div className="form-group">
          <label htmlFor="rtsp-url">RTSP Stream URL:</label>
          <input
            type="url"
            id="rtsp-url"
            value={rtspUrl}
            onChange={(e) => setRtspUrl(e.target.value)}
            placeholder="rtsp://example.com/stream"
            required
          />
        </div>
        
        <button type="submit" className="btn-primary">
          Set Stream URL
        </button>
      </form>

      <div className="stream-info">
        <h3>Current Stream:</h3>
        <p>{currentUrl || 'No stream URL set'}</p>
        
        <div className="help-text">
          <h4>How to get RTSP URLs for testing:</h4>
          <ul>
            <li>Use services like RTSP.me</li>
            <li>Test with public RTSP streams</li>
            <li>Example: rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_115k.mp4</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default StreamSettings;