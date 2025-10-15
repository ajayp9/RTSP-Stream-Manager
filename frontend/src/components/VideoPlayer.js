import React, { useRef, useState, useEffect } from 'react';
import Draggable from 'react-draggable';
import Hls from 'hls.js';

const VideoPlayer = ({ rtspUrl, overlays }) => {
  const videoRef = useRef(null);
  const hlsRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Test HLS streams that actually work
  const getTestStreams = () => [
    "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
    "https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8",
    "https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8"
  ];

  // Get a working video source
  const getVideoSource = () => {
    if (!rtspUrl) return getTestStreams()[0]; // Default test stream
    
    // For demo, use test streams. In production, you'd convert RTSP to HLS on backend
    return getTestStreams()[0];
  };

  // Initialize HLS player
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const source = getVideoSource();
    setIsLoading(true);
    setError('');

    if (Hls.isSupported()) {
      // Destroy previous HLS instance
      if (hlsRef.current) {
        hlsRef.current.destroy();
      }

      // Create new HLS instance
      const hls = new Hls({
        enableWorker: false,
        lowLatencyMode: true,
        backBufferLength: 90
      });

      hlsRef.current = hls;

      hls.loadSource(source);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setIsLoading(false);
        console.log('HLS manifest parsed successfully');
      });

      hls.on(Hls.Events.ERROR, (event, data) => {
        setIsLoading(false);
        console.error('HLS error:', data);
        
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              setError('Network error: Failed to load video stream');
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              setError('Media error: Failed to play video');
              hls.recoverMediaError();
              break;
            default:
              setError('Failed to play video stream');
              hls.destroy();
              break;
          }
        }
      });

    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Native HLS support (Safari)
      video.src = source;
      video.addEventListener('loadedmetadata', () => {
        setIsLoading(false);
      });
      video.addEventListener('error', () => {
        setIsLoading(false);
        setError('Failed to load video stream');
      });
    } else {
      setIsLoading(false);
      setError('HLS is not supported in your browser');
    }

    // Cleanup function
    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
      }
    };
  }, [rtspUrl]);

  const handlePlay = async () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      await video.play();
      setIsPlaying(true);
      setError('');
    } catch (err) {
      console.error('Play failed:', err);
      setError('Failed to play video: ' + err.message);
    }
  };

  const handlePause = () => {
    const video = videoRef.current;
    if (!video) return;

    video.pause();
    setIsPlaying(false);
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    const video = videoRef.current;
    if (video) {
      video.volume = newVolume;
    }
  };

  const handleRetry = () => {
    setError('');
    const video = videoRef.current;
    if (video && hlsRef.current) {
      hlsRef.current.startLoad();
    }
  };

  const handleStreamChange = (streamUrl) => {
    setError('');
    setIsLoading(true);
    
    if (hlsRef.current) {
      hlsRef.current.loadSource(streamUrl);
      hlsRef.current.startLoad();
    }
  };

  return (
    <div className="video-player-container">
      <div className="video-wrapper">
        {error && (
          <div className="video-error">
            <p>❌ {error}</p>
            <div className="error-actions">
              <button onClick={handleRetry} className="btn-retry">
                Retry
              </button>
              <button 
                onClick={() => handleStreamChange(getTestStreams()[1])}
                className="btn-secondary"
              >
                Try Different Stream
              </button>
            </div>
          </div>
        )}

        {isLoading && (
          <div className="video-loading">
            <p>Loading stream...</p>
          </div>
        )}

        <video
          ref={videoRef}
          className="video-element"
          controls
          muted={false}
          playsInline
          preload="auto"
        >
          Your browser does not support the video tag.
        </video>

        {/* Render overlays */}
        {overlays.map((overlay) => (
          <Draggable key={overlay._id} bounds="parent">
            <div
              className={`overlay ${overlay.type}`}
              style={{
                position: 'absolute',
                left: overlay.position.x,
                top: overlay.position.y,
                width: overlay.size.width,
                height: overlay.size.height,
                pointerEvents: 'auto',
              }}
            >
              {overlay.type === 'text' && (
                <span style={{ 
                  color: overlay.content.color || 'white',
                  fontSize: overlay.content.fontSize || '16px',
                  fontWeight: overlay.content.bold ? 'bold' : 'normal',
                  display: 'block',
                  width: '100%',
                  height: '100%',
                  textAlign: 'center',
                  lineHeight: overlay.size.height + 'px'
                }}>
                  {overlay.content.text}
                </span>
              )}
              {overlay.type === 'logo' && overlay.content.url && (
                <img 
                  src={overlay.content.url} 
                  alt="Logo" 
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  onError={(e) => {
                    console.error('Failed to load logo:', overlay.content.url);
                    e.target.style.display = 'none';
                  }}
                />
              )}
            </div>
          </Draggable>
        ))}
      </div>

      <div className="video-controls">
        <button 
          onClick={isPlaying ? handlePause : handlePlay}
          disabled={!rtspUrl || isLoading}
          className="btn-primary"
        >
          {isLoading ? 'Loading...' : (isPlaying ? 'Pause' : 'Play')}
        </button>
        
        <div className="volume-control">
          <label>Volume: </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            onChange={handleVolumeChange}
            disabled={!rtspUrl}
          />
          <span>{Math.round(volume * 100)}%</span>
        </div>

        <div className="stream-selector">
          <label>Test Streams: </label>
          <select 
            onChange={(e) => handleStreamChange(e.target.value)}
            disabled={isLoading}
          >
            {getTestStreams().map((stream, index) => (
              <option key={index} value={stream}>
                Stream {index + 1}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="stream-info">
        <p><strong>Note:</strong> Using HLS test streams since browsers don't support RTSP directly.</p>
        <p><strong>Current:</strong> {getVideoSource()}</p>
      </div>
    </div>
  );
};

export default VideoPlayer;