/**
 * TreeVisualizer - Universal tree visualization
 * Uses D3 for layout and Framer Motion for animations
 */
import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as d3 from 'd3';

const TreeVisualizer = ({ frame }) => {
    if (!frame || !frame.local_vars) {
        return null;
    }

    // Find tree root variables
    // We look for variables typed as 'tree' or objects that look like tree nodes (val, left, right)
    const trees = Object.entries(frame.variable_types || {})
        .filter(([name, type]) => type === 'tree')
        .map(([name]) => ({
            name,
            root: frame.local_vars[name]
        }));

    // Also try to auto-detect if not explicitly typed, but usually backend handles this.
    // If no trees found via type, we could scan local_vars for objects with left/right props.

    if (trees.length === 0) {
        return null;
    }

    // Helper to convert Python object structure to D3 hierarchy format
    const buildHierarchy = (node, visited = new Set()) => {
        if (!node || typeof node !== 'object') return null;

        // Avoid cycles
        if (visited.has(node)) return null;
        visited.add(node);

        // Adapt based on common node structures (val/value, left/right, children)
        const value = node.val !== undefined ? node.val : (node.value !== undefined ? node.value : '?');

        const children = [];
        if (node.left) children.push(buildHierarchy(node.left, visited));
        if (node.right) children.push(buildHierarchy(node.right, visited));
        if (node.children && Array.isArray(node.children)) {
            node.children.forEach(child => children.push(buildHierarchy(child, visited)));
        }

        // Filter out null children if using left/right to keep structure valid for d3
        // For binary trees, we might want to keep nulls to preserve structure? 
        // D3 tree layout handles variable children well.
        const validChildren = children.filter(c => c !== null);

        return {
            name: String(value),
            children: validChildren.length > 0 ? validChildren : null,
            // Store original object id or ref if available to track identity?
            // For now we rely on value/structure.
        };
    };

    return (
        <div className="space-y-8">
            {trees.map((tree) => (
                <TreeRenderer key={tree.name} name={tree.name} rootData={tree.root} />
            ))}
        </div>
    );
};

const TreeRenderer = ({ name, rootData }) => {
    const { nodes, links, width, height } = useMemo(() => {
        if (!rootData) return { nodes: [], links: [], width: 0, height: 0 };

        // Convert to hierarchy
        // We need a robust way to handle the recursive structure from the backend
        // The backend sends serialized dicts.

        const hierarchyData = (function toHierarchy(node) {
            if (!node) return null;
            const val = node.val ?? node.value ?? node.key ?? 'Node';
            const children = [];

            // Binary tree standard
            if (node.left) children.push(toHierarchy(node.left));
            if (node.right) children.push(toHierarchy(node.right));

            // N-ary tree standard
            if (node.children && Array.isArray(node.children)) {
                node.children.forEach(c => children.push(toHierarchy(c)));
            }

            // Remove nulls for d3, but for binary tree visualization specifically 
            // sometimes we want to show empty slots. Let's stick to standard d3 tree for now.
            const validChildren = children.filter(c => c !== null);

            return {
                name: String(val),
                children: validChildren.length ? validChildren : undefined
            };
        })(rootData);

        if (!hierarchyData) return { nodes: [], links: [], width: 0, height: 0 };

        const root = d3.hierarchy(hierarchyData);

        // Layout settings
        const nodeSize = 40;
        const levelHeight = 80;

        // Calculate dimensions based on tree size
        // We can use a fixed size or dynamic. Dynamic is safer.
        const treeLayout = d3.tree().nodeSize([nodeSize * 1.5, levelHeight]);

        treeLayout(root);

        // Center the tree
        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;

        root.descendants().forEach(d => {
            minX = Math.min(minX, d.x);
            maxX = Math.max(maxX, d.x);
            minY = Math.min(minY, d.y);
            maxY = Math.max(maxY, d.y);
        });

        const w = Math.max(400, maxX - minX + 100);
        const h = Math.max(200, maxY - minY + 100);

        // Shift nodes to center
        const xOffset = (w - (maxX - minX)) / 2 - minX;
        const yOffset = 40; // Top padding

        const nodes = root.descendants().map(d => ({
            ...d,
            x: d.x + xOffset,
            y: d.y + yOffset,
            id: `${d.depth}-${d.x}` // Simple ID generation
        }));

        const links = root.links().map(link => ({
            source: { ...link.source, x: link.source.x + xOffset, y: link.source.y + yOffset },
            target: { ...link.target, x: link.target.x + xOffset, y: link.target.y + yOffset }
        }));

        return { nodes, links, width: w, height: h };
    }, [rootData]);

    if (!rootData) return null;

    return (
        <div className="card overflow-auto">
            <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                {name}
            </h3>
            <div className="flex justify-center">
                <svg width={width} height={height}>
                    <AnimatePresence>
                        {/* Links */}
                        {links.map((link, i) => (
                            <motion.path
                                key={`link-${i}`}
                                d={`M${link.source.x},${link.source.y} L${link.target.x},${link.target.y}`}
                                stroke="var(--border-color)"
                                strokeWidth="2"
                                fill="none"
                                initial={{ pathLength: 0, opacity: 0 }}
                                animate={{ pathLength: 1, opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.5 }}
                            />
                        ))}

                        {/* Nodes */}
                        {nodes.map((node, i) => (
                            <motion.g
                                key={`node-${node.data.name}-${i}`}
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ x: node.x, y: node.y, scale: 1, opacity: 1 }}
                                transition={{ duration: 0.5 }}
                            >
                                <circle
                                    r="20"
                                    fill="var(--bg-secondary)"
                                    stroke="var(--color-primary-500)"
                                    strokeWidth="2"
                                />
                                <text
                                    dy=".35em"
                                    textAnchor="middle"
                                    fill="var(--text-primary)"
                                    fontSize="12px"
                                    fontWeight="bold"
                                >
                                    {node.data.name}
                                </text>
                            </motion.g>
                        ))}
                    </AnimatePresence>
                </svg>
            </div>
        </div>
    );
};

export default TreeVisualizer;
