import { useState, useCallback } from 'react';
import { BVHParser } from './utils/bvhParser';
import { BVHViewerCanvas } from './components/BVHViewer';
import './App.css';

function App() {
  const [bvhData, setBvhData] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');

  const handleFileUpload = useCallback((event) => {
    const file = event.target.files[0];
    if (!file) return;

    setFileName(file.name);
    setError('');

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const parser = new BVHParser();
        const data = parser.parse(text);

        console.log('Parsed BVH data:', data);

        if (data.joints.length === 0 || data.frames === 0) {
          setError('Invalid BVH file: No joints or frames found');
          return;
        }

        setBvhData(data);
        setCurrentFrame(0);
        setIsPlaying(false);
      } catch (err) {
        console.error('Error parsing BVH file:', err);
        setError(`Error parsing BVH file: ${err.message}`);
      }
    };
    reader.onerror = () => {
      setError('Error reading file');
    };
    reader.readAsText(file);
  }, []);

  const togglePlayback = useCallback(() => {
    setIsPlaying(prev => !prev);
  }, []);

  const handleFrameChange = useCallback((frame) => {
    setCurrentFrame(frame);
  }, []);

  const resetAnimation = useCallback(() => {
    setCurrentFrame(0);
    setIsPlaying(false);
  }, []);

  return (
    <div className="app">
      <div className="controls-panel">
        <div className="header">
          <h1>BVH Viewer</h1>
          <p className="subtitle">Three.js + React + Vite</p>
        </div>

        <div className="control-group">
          <label htmlFor="file-upload" className="file-label">
            Load BVH File
          </label>
          <input
            id="file-upload"
            type="file"
            accept=".bvh"
            onChange={handleFileUpload}
            className="file-input"
          />
          {fileName && (
            <div className="file-name">
              Loaded: {fileName}
            </div>
          )}
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {bvhData && (
          <>
            <div className="info-section">
              <h3>Animation Info</h3>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Joints:</span>
                  <span className="info-value">{bvhData.joints.length}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Frames:</span>
                  <span className="info-value">{bvhData.frames}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Frame Time:</span>
                  <span className="info-value">{bvhData.frameTime.toFixed(4)}s</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Duration:</span>
                  <span className="info-value">
                    {(bvhData.frames * bvhData.frameTime).toFixed(2)}s
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Current Frame:</span>
                  <span className="info-value">{Math.floor(currentFrame)}</span>
                </div>
              </div>
            </div>

            <div className="control-group">
              <h3>Playback Controls</h3>
              <div className="button-group">
                <button onClick={togglePlayback} className="btn btn-primary">
                  {isPlaying ? '⏸ Pause' : '▶ Play'}
                </button>
                <button onClick={resetAnimation} className="btn btn-secondary">
                  ⏮ Reset
                </button>
              </div>
            </div>

            <div className="control-group">
              <label htmlFor="speed-slider">
                Playback Speed: {playbackSpeed.toFixed(2)}x
              </label>
              <input
                id="speed-slider"
                type="range"
                min="0.1"
                max="3.0"
                step="0.1"
                value={playbackSpeed}
                onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                className="slider"
              />
            </div>

            <div className="skeleton-info">
              <h3>Skeleton Hierarchy</h3>
              <div className="joint-list">
                <SkeletonTree joint={bvhData.joints[0]} joints={bvhData.joints} />
              </div>
            </div>
          </>
        )}

        {!bvhData && !error && (
          <div className="welcome-message">
            <p>👆 Upload a BVH file to get started</p>
            <p className="help-text">
              BVH (Biovision Hierarchy) files contain motion capture data
            </p>
          </div>
        )}
      </div>

      <div className="viewer-container">
        {bvhData ? (
          <BVHViewerCanvas
            bvhData={bvhData}
            isPlaying={isPlaying}
            playbackSpeed={playbackSpeed}
            onFrameChange={handleFrameChange}
          />
        ) : (
          <div className="viewer-placeholder">
            <div className="placeholder-content">
              <h2>3D Viewer</h2>
              <p>Load a BVH file to see the animation</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Component to display skeleton hierarchy
function SkeletonTree({ joint, joints, level = 0 }) {
  if (!joint) return null;

  return (
    <div className="joint-item" style={{ marginLeft: `${level * 15}px` }}>
      <div className="joint-name">
        {joint.type === 'End Site' ? '└─ ' : '├─ '}
        {joint.name}
        {joint.channels.length > 0 && (
          <span className="channel-count"> ({joint.channels.length} channels)</span>
        )}
      </div>
      {joint.children.map((childIndex) => (
        <SkeletonTree
          key={childIndex}
          joint={joints[childIndex]}
          joints={joints}
          level={level + 1}
        />
      ))}
    </div>
  );
}

export default App;
