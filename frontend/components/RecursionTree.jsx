import React from 'react';

function RecursionTree({ frame }) {
  if (!frame || !frame.call_stack) {
    return <div>No call stack data</div>;
  }

  return (
    <div className="overflow-auto">
      <ul>
        {frame.call_stack.map((funcName, index) => (
          <li key={index} style={{ paddingLeft: `${index * 20}px` }}>
            {funcName}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default RecursionTree;
