import React from 'react';

function LoopView({ frame }) {
  if (!frame || !frame.loop_iterations) {
    return <div>No loop data</div>;
  }

  const activeLoops = Object.entries(frame.loop_iterations);

  return (
    <div>
      {activeLoops.length > 0 ? (
        <ul>
          {activeLoops.map(([line, count]) => (
            <li key={line}>
              Loop at line {line}: Iteration {count}
            </li>
          ))}
        </ul>
      ) : (
        <p>No active loops</p>
      )}
    </div>
  );
}

export default LoopView;
