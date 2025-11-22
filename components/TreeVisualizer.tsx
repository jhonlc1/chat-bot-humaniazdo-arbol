import React, { useEffect, useRef } from 'react';
import { TreeNode } from '../types';

interface TreeVisualizerProps {
  root: TreeNode;
  activeNodeId: string;
  pathHistory: string[]; // IDs of visited nodes
}

// Helper to calculate tree dimensions
const calculateNodePositions = (
  node: TreeNode, 
  level: number, 
  leftBound: number, 
  rightBound: number, 
  positions: Map<string, { x: number; y: number }>
) => {
  const x = (leftBound + rightBound) / 2;
  const y = level * 80 + 40; // 80px per level
  
  positions.set(node.id, { x, y });

  if (node.left) {
    calculateNodePositions(node.left, level + 1, leftBound, x, positions);
  }
  if (node.right) {
    calculateNodePositions(node.right, level + 1, x, rightBound, positions);
  }
};

const TreeVisualizer: React.FC<TreeVisualizerProps> = ({ root, activeNodeId, pathHistory }) => {
  const positions = useRef(new Map<string, { x: number; y: number }>());
  const canvasWidth = 800;
  const canvasHeight = 600; // Adjust based on depth

  // Recalculate positions on render
  positions.current.clear();
  calculateNodePositions(root, 0, 0, canvasWidth, positions.current);

  // Fix: Use React.ReactElement instead of JSX.Element to avoid namespace errors
  const renderLinks = (node: TreeNode): React.ReactElement[] => {
    // Fix: Use React.ReactElement instead of JSX.Element
    const links: React.ReactElement[] = [];
    const currentPos = positions.current.get(node.id);

    if (!currentPos) return [];

    const drawLink = (child: TreeNode) => {
      const childPos = positions.current.get(child.id);
      if (childPos) {
        const isPathActive = pathHistory.includes(node.id) && pathHistory.includes(child.id);
        // Check if this specific link was actually traversed (child is next in history after node)
        const nodeIndex = pathHistory.indexOf(node.id);
        const childIndex = pathHistory.indexOf(child.id);
        const isTraversed = nodeIndex !== -1 && childIndex === nodeIndex + 1;

        links.push(
          <line
            key={`${node.id}-${child.id}`}
            x1={currentPos.x}
            y1={currentPos.y}
            x2={childPos.x}
            y2={childPos.y}
            stroke={isTraversed ? "#3b82f6" : "#334155"}
            strokeWidth={isTraversed ? 3 : 1}
            className="transition-all duration-500"
          />
        );
        links.push(...renderLinks(child));
      }
    };

    if (node.left) drawLink(node.left);
    if (node.right) drawLink(node.right);

    return links;
  };

  // Fix: Use React.ReactElement instead of JSX.Element
  const renderNodes = (node: TreeNode): React.ReactElement[] => {
    // Fix: Use React.ReactElement instead of JSX.Element
    const elements: React.ReactElement[] = [];
    const pos = positions.current.get(node.id);

    if (pos) {
      const isActive = node.id === activeNodeId;
      const isVisited = pathHistory.includes(node.id);
      
      elements.push(
        <g key={node.id} className="transition-all duration-500">
          <circle
            cx={pos.x}
            cy={pos.y}
            r={isActive ? 20 : 14}
            fill={isActive ? "#3b82f6" : (isVisited ? "#1e293b" : "#0f172a")}
            stroke={isActive ? "#60a5fa" : (isVisited ? "#3b82f6" : "#475569")}
            strokeWidth={isActive ? 3 : 2}
            className="transition-all duration-300"
          />
          <text
            x={pos.x}
            y={pos.y + (isActive ? 35 : 30)}
            textAnchor="middle"
            fill={isActive ? "#ffffff" : "#94a3b8"}
            fontSize={isActive ? "12" : "10"}
            fontWeight={isActive ? "bold" : "normal"}
            className="pointer-events-none select-none"
          >
            {node.shortLabel}
          </text>
        </g>
      );

      if (node.left) elements.push(...renderNodes(node.left));
      if (node.right) elements.push(...renderNodes(node.right));
    }
    return elements;
  };

  return (
    <div className="w-full h-full overflow-auto bg-slate-900 border border-slate-700 rounded-xl relative shadow-inner">
      <div className="absolute top-4 right-4 z-10 bg-slate-800/80 px-3 py-1 rounded-full text-xs text-slate-400 backdrop-blur-sm border border-slate-700">
        Estructura de Datos: Árbol Binario
      </div>
      <svg width={canvasWidth} height={canvasHeight} className="min-w-full min-h-full">
        {renderLinks(root)}
        {renderNodes(root)}
      </svg>
    </div>
  );
};

export default TreeVisualizer;