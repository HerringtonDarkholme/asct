import { useEffect, useState, useMemo } from 'react';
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

function calculateTreeLayout(node: ASTNode, startY = 140): TreeNodePosition[] {
  const positions: TreeNodePosition[] = [];
  const levelWidth = 800;
  const levelHeight = 85;
  const maxWidth = Math.min(window.innerWidth - 100, 1200);
  
  function traverse(
    n: ASTNode,
    level: number,
    leftBound: number,
    rightBound: number,
    parentX?: number,
    parentY?: number
  ) {
    const width = rightBound - leftBound;
    const x = leftBound + width / 2;
    const y = startY + level * levelHeight;
    
    positions.push({ node: n, x, y, level, parentX, parentY });
    
    const childCount = n.children.length;
    if (childCount > 0 && level < 8) {
      // Create tree shape - narrower at top, wider at bottom
      const spreadFactor = Math.min(1, 0.3 + level * 0.15);
      const childWidth = (width * spreadFactor) / childCount;
      const startX = x - (childCount - 1) * childWidth / 2;
      
      n.children.forEach((child, i) => {
        const childX = startX + i * childWidth;
        const childLeft = Math.max(50, childX - childWidth / 2);
        const childRight = Math.min(maxWidth, childX + childWidth / 2);
        traverse(child, level + 1, childLeft, childRight, x, y);
      });
    }
  }
  
  const centerX = Math.min(window.innerWidth, maxWidth) / 2;
  traverse(node, 0, centerX - levelWidth/2, centerX + levelWidth/2);
  
  return positions;
}

interface OrnamentProps {
  position: TreeNodePosition;
  index: number;
  totalNodes: number;
}

function Ornament({ position, index }: OrnamentProps) {
  const { node, x, y, level, parentX, parentY } = position;
  const color = getNodeColor(node.type);
  const shape = getOrnamentShape(level, index);
  const size = Math.max(16, 32 - level * 2);
  const delay = level * 0.1 + index * 0.02;
  
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <>
      {/* Branch line to parent */}
      {parentX !== undefined && parentY !== undefined && (
        <motion.line
          x1={parentX}
          y1={parentY + 15}
          x2={x}
          y2={y - size/2}
          stroke="url(#branchGradient)"
          strokeWidth={Math.max(1, 3 - level * 0.3)}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ delay: delay - 0.05, duration: 0.3 }}
        />
      )}
      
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
        style={{ cursor: 'pointer' }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Glow effect */}
        <circle
          cx={x}
          cy={y}
          r={size + 8}
          fill={color}
          opacity={isHovered ? 0.4 : 0.2}
          style={{
            filter: 'blur(8px)',
            transition: 'opacity 0.3s',
          }}
        />
        
        {/* Ornament shape */}
        {shape === 'circle' && (
          <circle
            cx={x}
            cy={y}
            r={size/2}
            fill={`url(#ornamentGradient-${index % 5})`}
            stroke={color}
            strokeWidth={2}
            style={{
              filter: `drop-shadow(0 0 ${isHovered ? 15 : 8}px ${color})`,
              transition: 'filter 0.3s',
            }}
          />
        )}
        {shape === 'diamond' && (
          <rect
            x={x - size/2}
            y={y - size/2}
            width={size}
            height={size}
            fill={`url(#ornamentGradient-${index % 5})`}
            stroke={color}
            strokeWidth={2}
            transform={`rotate(45 ${x} ${y})`}
            style={{
              filter: `drop-shadow(0 0 ${isHovered ? 15 : 8}px ${color})`,
              transition: 'filter 0.3s',
            }}
          />
        )}
        {shape === 'star' && (
          <polygon
            points={`${x},${y-size/2} ${x+size/6},${y-size/6} ${x+size/2},${y-size/6} ${x+size/4},${y+size/6} ${x+size/3},${y+size/2} ${x},${y+size/4} ${x-size/3},${y+size/2} ${x-size/4},${y+size/6} ${x-size/2},${y-size/6} ${x-size/6},${y-size/6}`}
            fill={`url(#ornamentGradient-${index % 5})`}
            stroke={color}
            strokeWidth={1.5}
            style={{
              filter: `drop-shadow(0 0 ${isHovered ? 15 : 8}px ${color})`,
              transition: 'filter 0.3s',
            }}
          />
        )}
        {shape === 'square' && (
          <rect
            x={x - size/2.5}
            y={y - size/2.5}
            width={size/1.25}
            height={size/1.25}
            rx={3}
            fill={`url(#ornamentGradient-${index % 5})`}
            stroke={color}
            strokeWidth={2}
            style={{
              filter: `drop-shadow(0 0 ${isHovered ? 15 : 8}px ${color})`,
              transition: 'filter 0.3s',
            }}
          />
        )}
        
        {/* Highlight */}
        <circle
          cx={x - size/6}
          cy={y - size/6}
          r={size/6}
          fill="rgba(255,255,255,0.4)"
        />
        
        {/* Tooltip */}
        {isHovered && (
          <g>
            <rect
              x={x - 75}
              y={y - size - 45}
              width={150}
              height={35}
              rx={8}
              fill="rgba(0,0,0,0.9)"
              stroke={color}
              strokeWidth={1}
            />
            <text
              x={x}
              y={y - size - 22}
              textAnchor="middle"
              fill="#fff"
              fontSize={12}
              fontFamily="monospace"
            >
              {node.type}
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
  
  const svgHeight = Math.max(800, positions.length * 10 + 200);
  const svgWidth = Math.min(window.innerWidth, 1400);
  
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
        </defs>
        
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
              delay: i * 0.1,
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
      
      {/* Tree trunk */}
      <div className="tree-trunk" style={{ top: `${svgHeight - 50}px` }}>
        <div className="trunk-body" />
        <div className="trunk-base" />
      </div>
    </motion.div>
  );
}
