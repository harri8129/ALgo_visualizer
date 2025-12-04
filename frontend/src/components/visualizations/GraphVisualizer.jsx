/**
 * GraphVisualizer - Universal graph visualization
 * Uses D3 force-directed layout for positioning
 */
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as d3 from 'd3';

const GraphVisualizer = ({ frame }) => {
    if (!frame || !frame.local_vars) {
        return null;
    }

    // Find graph variables
    const graphs = Object.entries(frame.variable_types || {})
        .filter(([name, type]) => type === 'graph')
        .map(([name]) => ({
            name,
            data: frame.local_vars[name]
        }));

    if (graphs.length === 0) {
        return null;
    }

    return (
        <div className="space-y-8">
            {graphs.map((graph) => (
                <GraphRenderer key={graph.name} name={graph.name} data={graph.data} />
            ))}
        </div>
    );
};

const GraphRenderer = ({ name, data }) => {
    const svgRef = useRef(null);
    const [simulationData, setSimulationData] = useState({ nodes: [], links: [] });

    // Parse graph data into nodes and links
    useEffect(() => {
        if (!data) return;

        let nodes = [];
        let links = [];
        const nodeSet = new Set();

        // Handle Adjacency List (Dict)
        if (typeof data === 'object' && !Array.isArray(data)) {
            Object.entries(data).forEach(([source, targets]) => {
                nodeSet.add(String(source));
                if (Array.isArray(targets)) {
                    targets.forEach(target => {
                        nodeSet.add(String(target));
                        links.push({ source: String(source), target: String(target) });
                    });
                }
            });
        }
        // Handle Adjacency Matrix (2D Array)
        else if (Array.isArray(data) && data.length > 0 && Array.isArray(data[0])) {
            data.forEach((row, i) => {
                nodeSet.add(String(i));
                row.forEach((val, j) => {
                    nodeSet.add(String(j));
                    if (val !== 0 && val !== Infinity) {
                        links.push({ source: String(i), target: String(j), weight: val });
                    }
                });
            });
        }

        nodes = Array.from(nodeSet).map(id => ({ id }));

        // Initialize simulation
        const simulation = d3.forceSimulation(nodes)
            .force("link", d3.forceLink(links).id(d => d.id).distance(100))
            .force("charge", d3.forceManyBody().strength(-300))
            .force("center", d3.forceCenter(300, 200)) // Center in 600x400 svg
            .stop();

        // Run simulation for some ticks to stabilize
        for (let i = 0; i < 300; ++i) simulation.tick();

        setSimulationData({ nodes, links });

    }, [data]);

    if (!data) return null;

    return (
        <div className="card overflow-auto">
            <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                {name}
            </h3>
            <div className="flex justify-center bg-white/5 rounded-lg">
                <svg width="600" height="400" viewBox="0 0 600 400">
                    <defs>
                        <marker
                            id="arrowhead"
                            markerWidth="10"
                            markerHeight="7"
                            refX="28" // Offset to not overlap with node circle (r=20)
                            refY="3.5"
                            orient="auto"
                        >
                            <polygon points="0 0, 10 3.5, 0 7" fill="var(--text-secondary)" />
                        </marker>
                    </defs>

                    <AnimatePresence>
                        {/* Links */}
                        {simulationData.links.map((link, i) => (
                            <motion.line
                                key={`link-${link.source.id}-${link.target.id}`}
                                x1={link.source.x}
                                y1={link.source.y}
                                x2={link.target.x}
                                y2={link.target.y}
                                stroke="var(--text-secondary)"
                                strokeWidth="2"
                                markerEnd="url(#arrowhead)"
                                initial={{ opacity: 0 }}
                                animate={{
                                    x1: link.source.x,
                                    y1: link.source.y,
                                    x2: link.target.x,
                                    y2: link.target.y,
                                    opacity: 1
                                }}
                                transition={{ duration: 0.5 }}
                            />
                        ))}

                        {/* Nodes */}
                        {simulationData.nodes.map((node, i) => (
                            <motion.g
                                key={`node-${node.id}`}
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
                                    {node.id}
                                </text>
                            </motion.g>
                        ))}
                    </AnimatePresence>
                </svg>
            </div>
        </div>
    );
};

export default GraphVisualizer;
