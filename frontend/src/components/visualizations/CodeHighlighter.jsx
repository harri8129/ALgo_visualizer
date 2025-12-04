/**
 * CodeHighlighter - Shows code with current line highlighted
 */
import React from 'react';
import { motion } from 'framer-motion';

const CodeHighlighter = ({ code, currentLine, frame }) => {
    if (!code) {
        return null;
    }

    const lines = code.split('\n');

    return (
        <div className="card">
            <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                Code Execution
            </h3>

            <div className="relative">
                <div className="font-mono text-sm" style={{ background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', padding: 'var(--space-md)' }}>
                    {lines.map((line, index) => {
                        const lineNumber = index + 1;
                        const isCurrentLine = lineNumber === currentLine;
                        const codeLine = frame?.code_line || '';

                        return (
                            <motion.div
                                key={index}
                                className="flex gap-4 py-1 px-2 rounded"
                                style={{
                                    background: isCurrentLine ? 'rgba(79, 70, 229, 0.2)' : 'transparent',
                                    borderLeft: isCurrentLine ? '3px solid var(--color-primary-500)' : '3px solid transparent',
                                }}
                                animate={{
                                    scale: isCurrentLine ? 1.02 : 1,
                                }}
                                transition={{ duration: 0.2 }}
                            >
                                <span style={{ color: 'var(--text-tertiary)', minWidth: '30px' }}>
                                    {lineNumber}
                                </span>
                                <span style={{ color: isCurrentLine ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                                    {line || ' '}
                                </span>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Current line indicator */}
                {frame?.code_line && (
                    <motion.div
                        className="mt-3 p-2 rounded text-sm"
                        style={{ background: 'var(--bg-secondary)', borderLeft: '3px solid var(--color-primary-500)' }}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <span style={{ color: 'var(--text-tertiary)' }}>Executing: </span>
                        <span style={{ color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                            {frame.code_line}
                        </span>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default CodeHighlighter;
