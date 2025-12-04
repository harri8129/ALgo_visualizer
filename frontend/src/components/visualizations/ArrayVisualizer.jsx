/**
 * ArrayVisualizer - Universal array/list visualization with animations
 * Automatically detects and animates: comparisons, swaps, sorted elements
 */
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ArrayVisualizer = ({ frame, prevFrame }) => {
    if (!frame || !frame.local_vars) {
        return null;
    }

    // Find all array/string variables
    const arrays = Object.entries(frame.variable_types || {})
        .filter(([name, type]) => type === 'array' || type === 'string')
        .map(([name, type]) => {
            let values = frame.local_vars[name];
            // If it's a string, split into characters for visualization
            if (type === 'string' && typeof values === 'string') {
                values = values.split('');
            }
            return {
                name,
                values: values || [],
                type
            };
        });

    if (arrays.length === 0) {
        return null;
    }

    // Get pointers (i, j, left, right, etc.)
    const pointers = Object.entries(frame.variable_types || {})
        .filter(([name, type]) => type === 'pointer')
        .reduce((acc, [name, _]) => {
            acc[name] = frame.local_vars[name];
            return acc;
        }, {});

    // Detect actions from frame
    const actions = frame.actions || [];
    const isComparing = actions.some(a => a.type === 'comparison');
    const swapAction = actions.find(a => a.type === 'swap');

    return (
        <div className="space-y-6">
            {arrays.map((array) => (
                <div key={array.name} className="card">
                    <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                        {array.name} = [{array.values.join(', ')}]
                    </h3>

                    <div className="relative">
                        {/* Array Elements */}
                        <div className="flex gap-2 items-end justify-center min-h-[200px]">
                            {array.values.map((value, index) => {
                                // Check if this index is being pointed to
                                const pointedBy = Object.entries(pointers)
                                    .filter(([_, ptrValue]) => ptrValue === index)
                                    .map(([name]) => name);

                                const isPointed = pointedBy.length > 0;
                                const isComparing = pointedBy.length >= 2;

                                // Determine element state
                                let elementClass = 'array-element';
                                let bgColor = 'var(--bg-secondary)';
                                let borderColor = 'var(--border-color)';

                                if (isComparing) {
                                    elementClass += ' comparing';
                                    bgColor = 'rgba(245, 158, 11, 0.2)';
                                    borderColor = 'var(--color-accent-500)';
                                } else if (swapAction && pointedBy.length > 0) {
                                    elementClass += ' swapping';
                                    bgColor = 'rgba(239, 68, 68, 0.2)';
                                    borderColor = 'var(--color-error)';
                                } else if (isPointed) {
                                    bgColor = 'rgba(79, 70, 229, 0.1)';
                                    borderColor = 'var(--color-primary-500)';
                                }

                                // Calculate height for bar chart effect (only for numbers)
                                const isNumber = typeof value === 'number';
                                const maxValue = isNumber ? Math.max(...array.values, 1) : 1;
                                const heightPercent = isNumber ? (value / maxValue) * 100 : 100;

                                // For strings, use a fixed square size
                                const height = isNumber ? `${Math.max(heightPercent, 30)}px` : '40px';
                                const width = isNumber ? '60px' : '40px';

                                return (
                                    <motion.div
                                        key={`${array.name}-${index}`}
                                        className="flex flex-col items-center gap-2"
                                        layout
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        {/* Pointer indicators above */}
                                        {pointedBy.length > 0 && (
                                            <div className="flex gap-1 mb-1">
                                                {pointedBy.map((ptrName) => (
                                                    <motion.div
                                                        key={ptrName}
                                                        className="badge badge-info text-xs"
                                                        initial={{ scale: 0 }}
                                                        animate={{ scale: 1 }}
                                                        transition={{ type: 'spring', stiffness: 500 }}
                                                    >
                                                        {ptrName}
                                                    </motion.div>
                                                ))}
                                            </div>
                                        )}

                                        {/* Array element as bar or box */}
                                        <motion.div
                                            className={elementClass}
                                            style={{
                                                background: bgColor,
                                                borderColor: borderColor,
                                                height: height,
                                                minWidth: width,
                                                width: width,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontWeight: 'bold',
                                                fontSize: '0.875rem'
                                            }}
                                            animate={{
                                                scale: isComparing ? 1.1 : 1,
                                                y: swapAction && isPointed ? -10 : 0
                                            }}
                                            transition={{ duration: 0.3 }}
                                        >
                                            {value}
                                        </motion.div>

                                        {/* Index below */}
                                        <div className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                                            [{index}]
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>

                        {/* Action description */}
                        {actions.length > 0 && (
                            <motion.div
                                className="mt-4 p-3 rounded"
                                style={{ background: 'var(--bg-tertiary)' }}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                            >
                                <div className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                                    {actions.map((action, idx) => (
                                        <div key={idx}>
                                            {action.type === 'comparison' && '🔍 Comparing elements'}
                                            {action.type === 'swap' && '🔄 Swapping elements'}
                                            {action.type === 'pointer_move' && `➡️ ${action.variable} moved ${action.direction}`}
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ArrayVisualizer;
