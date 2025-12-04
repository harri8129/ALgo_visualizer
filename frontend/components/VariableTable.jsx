import React from 'react';

function VariableTable({ frame }) {
  if (!frame || !frame.local_vars) {
    return <div style={{ color: 'var(--text-secondary)' }}>No variables to display</div>;
  }

  const { local_vars } = frame;

  // Filter out array variables (they're shown in ArrayVisualizer)
  const nonArrayVars = Object.entries(local_vars).filter(([name, value]) => {
    const varType = frame.variable_types?.[name];
    return varType !== 'array' && varType !== 'string';
  });

  if (nonArrayVars.length === 0) {
    return <div style={{ color: 'var(--text-secondary)' }}>All variables shown in visualizations above</div>;
  }

  return (
    <div className="overflow-auto">
      <table className="w-full text-sm" style={{ color: 'var(--text-secondary)' }}>
        <thead style={{ background: 'var(--bg-tertiary)' }}>
          <tr>
            <th className="px-4 py-2 text-left" style={{ color: 'var(--text-primary)' }}>Variable</th>
            <th className="px-4 py-2 text-left" style={{ color: 'var(--text-primary)' }}>Value</th>
            <th className="px-4 py-2 text-left" style={{ color: 'var(--text-primary)' }}>Type</th>
          </tr>
        </thead>
        <tbody>
          {nonArrayVars.map(([name, value]) => {
            const varType = frame.variable_types?.[name] || 'value';
            return (
              <tr key={name} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td className="px-4 py-2 font-medium" style={{ color: 'var(--text-primary)' }}>
                  {name}
                </td>
                <td className="px-4 py-2 font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                </td>
                <td className="px-4 py-2">
                  <span className="badge badge-info text-xs">{varType}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default VariableTable;
