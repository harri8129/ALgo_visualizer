import React from 'react';

function Timeline({ frame, totalFrames, onFrameChange, onReset }) {
  const handleSliderChange = (e) => {
    onFrameChange(parseInt(e.target.value, 10));
  };

  const handlePrev = () => {
    if (frame > 0) {
      onFrameChange(frame - 1);
    }
  };

  const handleNext = () => {
    if (frame < totalFrames - 1) {
      onFrameChange(frame + 1);
    }
  };

  return (
    <div className="flex items-center space-x-4">
      <button onClick={onReset} className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600">
        Reset
      </button>
      <button onClick={handlePrev} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
        Prev
      </button>
      <input
        type="range"
        min="0"
        max={totalFrames - 1}
        value={frame}
        onChange={handleSliderChange}
        className="w-full"
      />
      <button onClick={handleNext} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
        Next
      </button>
      <span>
        Frame: {frame + 1} / {totalFrames}
      </span>
    </div>
  );
}

export default Timeline;
