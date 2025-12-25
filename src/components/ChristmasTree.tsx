import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { ASTNode } from '../utils/treeSitter';
import './ChristmasTree.css';

interface ChristmasTreeProps {
  ast: ASTNode | null;
  isVisible: boolean;
}

interface TreeNodePosition {
  node: ASTNode;
  x: number;
  y: number;
  level: number;
  parentX?: number;
  parentY?: number;
}

// Color palette for different node types - ornament colors
const nodeColors: Record<string, string> = {
  program: '#ffd700',
  function_declaration: '#ff6b6b',
  arrow_function: '#ff6b6b',
  function: '#ff6b6b',
  lexical_declaration: '#4ecdc4',
  variable_declaration: '#4ecdc4',
  variable_declarator: '#45b7d1',
  call_expression: '#96ceb4',
  jsx_element: '#ff69b4',
  jsx_self_closing_element: '#ff69b4',
  jsx_opening_element: '#ff1493',
  jsx_closing_element: '#ff1493',
  jsx_attribute: '#dda0dd',
  jsx_expression: '#ffeaa7',
  jsx_text: '#98d8c8',
  identifier: '#74b9ff',
  string: '#a29bfe',
  string_fragment: '#a29bfe',
  number: '#fd79a8',
  template_string: '#e17055',
  property_identifier: '#00cec9',
  member_expression: '#6c5ce7',
  binary_expression: '#fdcb6e',
  return_statement: '#e84393',
  if_statement: '#00b894',
  block: '#636e72',
  statement_block: '#636e72',
  object: '#fab1a0',
  array: '#81ecec',
  type_annotation: '#b2bec3',
  formal_parameters: '#dfe6e9',
  required_parameter: '#c7ecee',
  default: '#95afc0',
};

function getNodeColor(type: string): string {
  return nodeColors[type] || nodeColors.default;
}

function getOrnamentShape(level: number, index: number): string {
  const shapes = ['circle', 'diamond', 'star', 'square'];
  return shapes[(level + index) % shapes.length];
}

function getOrnamentSize(level: number): number {
  return Math.max(14, 24 - level * 2);
}

function calculateTreeLayout(node: ASTNode, startY = 50): TreeNodePosition[] {
  const positions: TreeNodePosition[] = [];
  const maxDepth = 6; // Limit depth - levels 0-6 = 7 levels total
  const nodeWidth = 80; // Reduced horizontal space per node (was 140)
  const lastLayerNodeWidth = 40; // Even closer for the last layer
  const levelHeight = 90; // Vertical space between levels
  const maxWidth = Math.min(window.innerWidth - 40, 800); // Narrower max width (was 1200)
  const centerX = maxWidth / 2;
  
  // First pass: count nodes at each level to calculate widths
  function countNodesPerLevel(n: ASTNode, level: number, counts: number[]): void {
    if (level > maxDepth) return;
    counts[level] = (counts[level] || 0) + 1;
    for (const child of n.children) {
      countNodesPerLevel(child, level + 1, counts);
    }
  }
  
  const levelCounts: number[] = [];
  countNodesPerLevel(node, 0, levelCounts);
  
  // Second pass: assign positions with proper spacing
  const levelIndices: number[] = new Array(maxDepth + 1).fill(0);
  
  function traverse(
    n: ASTNode,
    level: number,
    parentX?: number,
    parentY?: number
  ) {
    if (level > maxDepth) return;
    
    const nodesAtLevel = levelCounts[level] || 1;
    const currentIndex = levelIndices[level]++;
    
    // Use tighter spacing for the last layer
    const currentNodeWidth = level === maxDepth ? lastLayerNodeWidth : nodeWidth;
    
    // Calculate x position to spread nodes evenly
    const totalWidth = Math.min(nodesAtLevel * currentNodeWidth, maxWidth - 40);
    const spacing = nodesAtLevel > 1 ? totalWidth / (nodesAtLevel - 1) : 0;
    const startX = centerX - totalWidth / 2;
    const x = nodesAtLevel === 1 ? centerX : startX + currentIndex * spacing;
    const y = startY + level * levelHeight;
    
    positions.push({ node: n, x, y, level, parentX, parentY });
    
    for (const child of n.children) {
      traverse(child, level + 1, x, y);
    }
  }
  
  traverse(node, 0);
  
  return positions;
}

interface OrnamentProps {
  position: TreeNodePosition;
  index: number;
  totalNodes: number;
}

// Format node type for display (e.g., "jsx_element" -> "jsx_element")
function formatNodeType(type: string): string {
  return type;
}

// Animation timing constants
const STAR_DURATION = 0.2; // How long star animation takes
const LEVEL_DELAY = 0.18; // Time between each level starting
const EDGE_DURATION = 0.12; // How long edge animation takes
const NODE_APPEAR_DELAY = 0.06; // Delay after edge starts before node appears

// Calculate delay for edges at a given level
// Level 1 edges start after star appears
function getEdgeDelay(level: number): number {
  if (level <= 0) return 0;
  // Level 1 edges start after star, each subsequent level adds LEVEL_DELAY
  return STAR_DURATION + (level - 1) * LEVEL_DELAY;
}

// Calculate delay for nodes at a given level
function getNodeDelay(level: number): number {
  if (level === 0) return 0; // Star appears first
  // Nodes appear shortly after their incoming edges start
  return getEdgeDelay(level) + NODE_APPEAR_DELAY;
}

// Top star component for the root node
function TopStar({ x, y, delay = 0 }: { x: number; y: number; delay?: number }) {
  const starSize = 20;
  const color = '#ffd700';
  
  // Create a proper 5-pointed star
  const createStarPoints = (cx: number, cy: number, outerR: number, innerR: number, points: number) => {
    const angle = Math.PI / points;
    const starPoints: string[] = [];
    for (let i = 0; i < 2 * points; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const currAngle = i * angle - Math.PI / 2;
      starPoints.push(`${cx + r * Math.cos(currAngle)},${cy + r * Math.sin(currAngle)}`);
    }
    return starPoints.join(' ');
  };
  
  return (
    <motion.g
      initial={{ scale: 0, opacity: 0, rotate: -180 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={{ 
        delay,
        duration: 0.8,
        type: 'spring',
        stiffness: 150,
        damping: 12
      }}
      style={{ transformOrigin: `${x}px ${y}px` }}
    >
      {/* Outer glow */}
      <circle
        cx={x}
        cy={y}
        r={starSize + 10}
        fill={color}
        opacity={0.3}
        style={{ filter: 'blur(10px)' }}
      />
      
      {/* Star shape */}
      <polygon
        points={createStarPoints(x, y, starSize, starSize * 0.4, 5)}
        fill={color}
        stroke="#fff8dc"
        strokeWidth={1.5}
        style={{
          filter: `drop-shadow(0 0 15px ${color}) drop-shadow(0 0 30px ${color})`,
        }}
      />
      
      {/* Inner highlight */}
      <circle
        cx={x - 3}
        cy={y - 3}
        r={4}
        fill="rgba(255,255,255,0.6)"
      />
      
      {/* Label */}
      <text
        x={x}
        y={y + starSize + 15}
        textAnchor="middle"
        fill={color}
        fontSize={9}
        fontFamily="'Fira Code', 'SF Mono', Monaco, monospace"
        fontWeight="600"
        style={{ textShadow: `0 0 8px ${color}` }}
      >
        program
      </text>
    </motion.g>
  );
}

function Ornament({ position, index }: OrnamentProps) {
  const { node, x, y, level } = position;
  const color = getNodeColor(node.type);
  const shape = getOrnamentShape(level, index);
  const size = Math.max(14, 24 - level * 2); // Smaller ornaments
  const delay = getNodeDelay(level);
  const fontSize = Math.max(8, 10 - level);
  const isLastLayer = level === 6; // Hide labels on last layer
  
  // Truncate long node types
  const displayType = formatNodeType(node.type);
  const truncatedType = displayType.length > 16 
    ? `${displayType.slice(0, 14)}…` 
    : displayType;
  
  // Root node is rendered as TopStar separately
  if (level === 0) {
    return null;
  }
  
  return (
    <>
      {/* Ornament */}
      <motion.g
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ 
          delay,
          type: 'spring',
          stiffness: 200,
          damping: 15 
        }}
      >
        {/* Glow effect */}
        <circle
          cx={x}
          cy={y}
          r={size + 10}
          fill={color}
          opacity={0.25}
          style={{ filter: 'blur(10px)' }}
        />
        
        {/* Ornament shape */}
        {shape === 'circle' && (
          <circle
            cx={x}
            cy={y}
            r={size/2}
            fill={color}
            stroke={color}
            strokeWidth={2}
            style={{ filter: `drop-shadow(0 0 10px ${color})` }}
          />
        )}
        {shape === 'diamond' && (
          <rect
            x={x - size/2.2}
            y={y - size/2.2}
            width={size/1.1}
            height={size/1.1}
            fill={color}
            stroke={color}
            strokeWidth={2}
            transform={`rotate(45 ${x} ${y})`}
            style={{ filter: `drop-shadow(0 0 10px ${color})` }}
          />
        )}
        {shape === 'star' && (
          <polygon
            points={`${x},${y-size/2} ${x+size/6},${y-size/6} ${x+size/2},${y-size/6} ${x+size/4},${y+size/6} ${x+size/3},${y+size/2} ${x},${y+size/4} ${x-size/3},${y+size/2} ${x-size/4},${y+size/6} ${x-size/2},${y-size/6} ${x-size/6},${y-size/6}`}
            fill={color}
            stroke={color}
            strokeWidth={1.5}
            style={{ filter: `drop-shadow(0 0 10px ${color})` }}
          />
        )}
        {shape === 'square' && (
          <rect
            x={x - size/2.5}
            y={y - size/2.5}
            width={size/1.25}
            height={size/1.25}
            rx={4}
            fill={color}
            stroke={color}
            strokeWidth={2}
            style={{ filter: `drop-shadow(0 0 10px ${color})` }}
          />
        )}
        
        {/* Highlight/shine effect */}
        <circle
          cx={x - size/5}
          cy={y - size/5}
          r={size/5}
          fill="rgba(255,255,255,0.5)"
        />
        
        {/* Node type label - hidden on last layer */}
        {!isLastLayer && (
          <g>
            {/* Label background */}
            <rect
              x={x - truncatedType.length * (fontSize * 0.32)}
              y={y + size/2 + 4}
              width={truncatedType.length * (fontSize * 0.64)}
              height={fontSize + 6}
              rx={4}
              fill="rgba(0,0,0,0.75)"
              stroke={color}
              strokeWidth={1}
            />
            {/* Label text */}
            <text
              x={x}
              y={y + size/2 + fontSize + 6}
              textAnchor="middle"
              fill={color}
              fontSize={fontSize}
              fontFamily="'Fira Code', 'SF Mono', Monaco, monospace"
              fontWeight="500"
              style={{ textShadow: `0 0 8px ${color}` }}
            >
              {truncatedType}
            </text>
          </g>
        )}
      </motion.g>
    </>
  );
}

export function ChristmasTree({ ast, isVisible }: ChristmasTreeProps) {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => setMounted(true), 500);
      return () => clearTimeout(timer);
    }
  }, [isVisible]);
  
  const positions = useMemo(() => {
    if (!ast) return [];
    return calculateTreeLayout(ast);
  }, [ast]);
  
  if (!ast || !isVisible) return null;
  
  // Calculate height based on max depth (7 levels: 0-6) + trunk + padding
  const maxLevels = 7;
  const levelHeight = 90;
  const startY = 50;
  const treeBottomY = startY + (maxLevels - 1) * levelHeight;
  const trunkHeight = 80;
  const svgHeight = treeBottomY + trunkHeight + 60; // tree + trunk + padding
  const svgWidth = Math.min(window.innerWidth, 800); // Narrower width (was 1200)
  const centerX = svgWidth / 2;
  
  return (
    <motion.div
      className="christmas-tree-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: mounted ? 1 : 0 }}
      transition={{ duration: 0.5 }}
    >
      <svg
        width="100%"
        height={svgHeight}
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="christmas-tree-svg"
        role="img"
        aria-labelledby="treeTitle"
      >
        <title id="treeTitle">Abstract Syntax Christmas Tree</title>
        <defs>
          {/* Branch gradient */}
          <linearGradient id="branchGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#228b22" />
            <stop offset="50%" stopColor="#2e8b2e" />
            <stop offset="100%" stopColor="#1a5f1a" />
          </linearGradient>
          
          {/* Ornament gradients */}
          {[0, 1, 2, 3, 4].map(i => (
            <radialGradient key={i} id={`ornamentGradient-${i}`} cx="30%" cy="30%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.8)" />
              <stop offset="50%" stopColor="rgba(255,255,255,0.2)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.1)" />
            </radialGradient>
          ))}
          
          {/* Tree leaves gradient */}
          <linearGradient id="leavesGradient" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#2d5a27" />
            <stop offset="50%" stopColor="#1e4620" />
            <stop offset="100%" stopColor="#0d3d0d" />
          </linearGradient>
          
          {/* Tree trunk gradient */}
          <linearGradient id="trunkGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4a3728" />
            <stop offset="50%" stopColor="#6b4423" />
            <stop offset="100%" stopColor="#4a3728" />
          </linearGradient>
        </defs>
        
        {/* Tree leaves background - subtle triangular shape */}
        <motion.polygon
          points={`${centerX},${startY - 30} ${centerX - 250},${treeBottomY + 30} ${centerX + 250},${treeBottomY + 30}`}
          fill="url(#leavesGradient)"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.5, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
          style={{ transformOrigin: 'center top' }}
        />
        
        {/* Tree trunk */}
        <motion.rect
          x={centerX - 25}
          y={treeBottomY + 25}
          width={50}
          height={trunkHeight}
          rx={5}
          fill="url(#trunkGradient)"
          initial={{ opacity: 0, scaleY: 0 }}
          animate={{ opacity: 1, scaleY: 1 }}
          transition={{ duration: 0.5, delay: getNodeDelay(6) + 0.3 }}
          style={{ transformOrigin: 'center top' }}
        />
        
        {/* Render edges first (behind ornaments) */}
        {positions.map((position) => {
          const { x, y, level, parentX, parentY } = position;
          if (parentX === undefined || parentY === undefined) return null;
          
          const childSize = getOrnamentSize(level);
          // Parent at level 0 is the star (size 20), otherwise use ornament size
          const parentSize = level === 1 ? 20 : getOrnamentSize(level - 1);
          const delay = getEdgeDelay(level);
          
          return (
            <motion.line
              key={`edge-${position.node.id}`}
              x1={parentX}
              y1={parentY + parentSize / 2 + (level === 1 ? 18 : 18)}
              x2={x}
              y2={y - childSize / 2 - 2}
              stroke="#228b22"
              strokeWidth={Math.max(2, 4 - level * 0.5)}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.8 }}
              transition={{ delay, duration: EDGE_DURATION, ease: 'easeOut' }}
              style={{
                filter: 'drop-shadow(0 0 3px rgba(34, 139, 34, 0.5))',
              }}
            />
          );
        })}
        
        {/* Render top star for root node */}
        {positions.length > 0 && (
          <TopStar x={positions[0].x} y={positions[0].y} delay={getNodeDelay(0)} />
        )}
        
        {/* Render ornaments */}
        {positions.map((position, index) => (
          <Ornament
            key={position.node.id}
            position={position}
            index={index}
            totalNodes={positions.length}
          />
        ))}
        
        {/* Twinkling lights along branches */}
        {positions.slice(0, 30).map((pos, i) => (
          <motion.circle
            key={`light-${pos.node.id}`}
            cx={pos.x + (Math.random() - 0.5) * 30}
            cy={pos.y + (Math.random() - 0.5) * 20}
            r={2}
            fill={['#ff0000', '#00ff00', '#ffd700', '#00bfff', '#ff69b4'][i % 5]}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{
              delay: getNodeDelay(pos.level) + 0.2,
              duration: 1 + Math.random(),
              repeat: Number.POSITIVE_INFINITY,
              repeatType: 'reverse',
            }}
            style={{
              filter: 'blur(1px)',
            }}
          />
        ))}
      </svg>
    </motion.div>
  );
}
