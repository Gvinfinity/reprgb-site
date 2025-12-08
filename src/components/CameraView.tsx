import React, { useState, useEffect } from 'react';
import { Camera } from '../models/Camera';
import { cameraService } from '../services/cameraService';
import '../styles/CameraView.css';

interface CameraViewProps {
  camera: Camera;
}

const CameraView: React.FC<CameraViewProps> = ({ camera }) => {
  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStream = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const stream = await cameraService.getStream(camera.id);
      setStreamUrl(stream.url);
    } catch (err) {
      setError('Failed to load camera stream');
      console.error('Error loading stream:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStream();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera.id]);

  if (isLoading) {
    return (
      <div className="camera-view">
        <div className="stream-loading">Loading stream...</div>
      </div>
    );
  }

  if (error || !streamUrl) {
    return (
      <div className="camera-view">
        <div className="stream-error">
          <p>{error || 'Stream unavailable'}</p>
          <button onClick={loadStream}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="camera-view">
      <div className="camera-info">
        <h2>{camera.name}</h2>
        {camera.location && <p className="location">📍 {camera.location}</p>}
        <span className={`status-badge status-${camera.status}`}>
          {camera.status}
        </span>
      </div>

      <div className="stream-container">
        {/* For live streams, you might use video tag or img tag for MJPEG streams */}
        <img 
          src={streamUrl} 
          alt={`${camera.name} stream`}
          className="stream-video"
          onError={() => setError('Failed to load stream')}
        />
        {/* Alternative for video streams:
        <video 
          src={streamUrl} 
          controls 
          autoPlay 
          className="stream-video"
        />
        */}
      </div>

      <div className="camera-controls">
        <button onClick={loadStream} className="control-btn">
          🔄 Refresh Stream
        </button>
        <button className="control-btn">
          📸 Take Snapshot
        </button>
        <button className="control-btn">
          ⚙️ Settings
        </button>
      </div>

      {camera.lastUpdate && (
        <div className="last-update">
          Last updated: {new Date(camera.lastUpdate).toLocaleString()}
        </div>
      )}
    </div>
  );
};

export default CameraView;
