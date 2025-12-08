import React, { useState, useEffect } from 'react';
import { cameraService } from '../services/cameraService';
import { Camera } from '../models/Camera';
import CameraView from '../components/CameraView';
import '../styles/CameraPage.css';

const CameraPage: React.FC = () => {
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<Camera | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCameras();
  }, []);

  const loadCameras = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await cameraService.getAll();
      setCameras(data);
      if (data.length > 0) {
        setSelectedCamera(data[0]);
      }
    } catch (err) {
      setError('Failed to load cameras. Please check your connection.');
      console.error('Error loading cameras:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCameraSelect = (camera: Camera) => {
    setSelectedCamera(camera);
  };

  if (loading) {
    return (
      <div className="camera-page">
        <div className="loading">Loading cameras...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="camera-page">
        <div className="error-message">
          <p>{error}</p>
          <button onClick={loadCameras}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="camera-page">
      <header className="camera-header">
        <h1>Camera Monitoring</h1>
        <button onClick={loadCameras} className="refresh-btn">
          🔄 Refresh
        </button>
      </header>

      <div className="camera-content">
        <aside className="camera-list">
          <h2>Available Cameras</h2>
          {cameras.length === 0 ? (
            <p className="no-cameras">No cameras available</p>
          ) : (
            <ul>
              {cameras.map((camera) => (
                <li
                  key={camera.id}
                  className={`camera-item ${selectedCamera?.id === camera.id ? 'active' : ''}`}
                  onClick={() => handleCameraSelect(camera)}
                >
                  <div className="camera-item-info">
                    <span className="camera-name">{camera.name}</span>
                    <span className={`camera-status status-${camera.status}`}>
                      {camera.status}
                    </span>
                  </div>
                  {camera.location && (
                    <span className="camera-location">{camera.location}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </aside>

        <main className="camera-viewer">
          {selectedCamera ? (
            <CameraView camera={selectedCamera} />
          ) : (
            <div className="no-selection">
              <p>Select a camera to view the stream</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default CameraPage;
