import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import CodeView from '../components/CodeView.jsx';
import VariableTable from '../components/VariableTable.jsx';
import Timeline from '../components/Timeline.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import LoopView from '../components/LoopView.jsx';
import RecursionTree from '../components/RecursionTree.jsx';
import ArrayVisualizer from './components/visualizations/ArrayVisualizer.jsx';
import TreeVisualizer from './components/visualizations/TreeVisualizer.jsx';
import GraphVisualizer from './components/visualizations/GraphVisualizer.jsx';
import CodeHighlighter from './components/visualizations/CodeHighlighter.jsx';
import { useVisualizerStore } from './store/visualizerStore.js';
import { useThemeStore } from './store/themeStore.js';
import { useAnimation } from './hooks/useAnimation.js';
import { useKeyboard } from './hooks/useKeyboard.js';
import { executionAPI } from './api/execution.js';
import { FiMoon, FiSun, FiPlay, FiPause, FiSkipBack } from 'react-icons/fi';
import './App.css';

function App() {
  const {
    frames,
    currentFrame,
    code,
    error,
    isLoading,
    isPlaying,
    playbackSpeed,
    setFrames,
    setCurrentFrame,
    setCode,
    setError,
    setIsLoading,
    play,
    pause,
    reset,
    setPlaybackSpeed,
  } = useVisualizerStore();

  const { theme, toggleTheme } = useThemeStore();

  // Enable keyboard shortcuts
  useKeyboard();

  // Enable auto-play animation
  useAnimation();

  const handleRun = async () => {
    setError(null);
    setIsLoading(true);

    try {
      const result = await executionAPI.execute(code);

      if (result.success) {
        setFrames(result.frames);
        setCurrentFrame(0);
      } else {
        setError(new Error(result.error || 'Execution failed'));
      }
    } catch (err) {
      setError(new Error(err.response?.data?.detail || err.message || 'Failed to execute code'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleFrameChange = (newFrame) => {
    pause();
    setCurrentFrame(newFrame);
  };

  const handleReset = () => {
    reset();
  };

  const handlePlayPause = () => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  };

  return (
    <div className="flex flex-col h-screen" style={{ background: 'var(--bg-primary)' }}>
      <Toaster position="top-right" />

      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-secondary)' }}>
        <div>
          <h1 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Algorithm Visualizer
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Visualize your code execution step-by-step
          </p>
        </div>

        <div className="flex items-center gap-4">
          {/* Playback Speed */}
          {frames.length > 0 && (
            <select
              value={playbackSpeed}
              onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
              className="input"
              style={{ width: 'auto' }}
            >
              <option value={0.5}>0.5x</option>
              <option value={1}>1x</option>
              <option value={2}>2x</option>
              <option value={4}>4x</option>
            </select>
          )}

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="btn btn-outline"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <FiSun size={20} /> : <FiMoon size={20} />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Pane: Code Editor */}
        <div className="flex flex-col w-1/2 border-r" style={{ borderColor: 'var(--border-color)' }}>
          <div className="flex-1 overflow-hidden">
            <CodeView
              onCodeChange={setCode}
              currentLine={frames[currentFrame]?.line_number}
            />
          </div>

          {/* Controls */}
          <div className="p-4 border-t" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-secondary)' }}>
            <ErrorBox error={error} />

            <div className="flex gap-2 mt-4">
              <button
                onClick={handleRun}
                disabled={isLoading || !code}
                className="btn btn-gradient flex-1"
              >
                {isLoading ? 'Running...' : 'Run & Visualize'}
              </button>

              {frames.length > 0 && (
                <>
                  <button
                    onClick={handlePlayPause}
                    className="btn btn-primary"
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isPlaying ? <FiPause size={20} /> : <FiPlay size={20} />}
                  </button>

                  <button
                    onClick={handleReset}
                    className="btn btn-outline"
                    aria-label="Reset"
                  >
                    <FiSkipBack size={20} />
                  </button>
                </>
              )}
            </div>

            {frames.length > 0 && (
              <div className="mt-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
                <p>Keyboard shortcuts: Space (play/pause), ← → (navigate), R (reset)</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Pane: Visualizations */}
        <div className="flex flex-col w-1/2 overflow-auto" style={{ background: 'var(--bg-primary)' }}>
          {frames.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                  No execution data
                </h3>
                <p style={{ color: 'var(--text-secondary)' }}>
                  Write some code and click "Run & Visualize" to see the magic! ✨
                </p>
              </div>
            </div>
          ) : (
            <div className="p-4 space-y-4">
              {/* Code Highlighter */}
              <CodeHighlighter
                code={code}
                currentLine={frames[currentFrame]?.line_number}
                frame={frames[currentFrame]}
              />

              {/* Array Visualization - Auto-detected */}
              <ArrayVisualizer
                frame={frames[currentFrame]}
                prevFrame={currentFrame > 0 ? frames[currentFrame - 1] : null}
              />

              {/* Tree Visualization - Auto-detected */}
              <TreeVisualizer
                frame={frames[currentFrame]}
              />

              {/* Graph Visualization - Auto-detected */}
              <GraphVisualizer
                frame={frames[currentFrame]}
              />

              {/* Variables Table - Only show non-array variables */}
              {Object.keys(frames[currentFrame]?.local_vars || {}).length > 0 && (
                <div className="card">
                  <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                    Variables
                  </h2>
                  <VariableTable frame={frames[currentFrame]} />
                </div>
              )}

              {/* Call Stack */}
              {frames[currentFrame]?.call_stack?.length > 0 && (
                <div className="card">
                  <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                    Call Stack
                  </h2>
                  <RecursionTree frame={frames[currentFrame]} />
                </div>
              )}

              {/* Loop Tracker */}
              {Object.keys(frames[currentFrame]?.loop_iterations || {}).length > 0 && (
                <div className="card">
                  <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                    Loop Tracker
                  </h2>
                  <LoopView frame={frames[currentFrame]} />
                </div>
              )}

              {/* Timeline */}
              <div className="card">
                <Timeline
                  frame={currentFrame}
                  totalFrames={frames.length}
                  onFrameChange={handleFrameChange}
                  onReset={handleReset}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
