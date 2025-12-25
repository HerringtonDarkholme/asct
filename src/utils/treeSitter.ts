import { Parser }  from 'web-tree-sitter';

// Type declarations for web-tree-sitter
interface Point {
  row: number;
  column: number;
}

interface SyntaxNode {
  type: string;
  text: string;
  startPosition: Point;
  endPosition: Point;
  isNamed: boolean;
  namedChildCount: number;
  namedChild(index: number): SyntaxNode | null;
}

interface SyntaxTree {
  rootNode: SyntaxNode;
}

interface Language {
  name: string;
}

interface ParserInstance {
  parse(code: string): SyntaxTree | null;
  setLanguage(language: Language): void;
}

let parser: ParserInstance | null = null;
let isInitializing = false;
let initPromise: Promise<ParserInstance> | null = null;

export interface ASTNode {
  id: string;
  type: string;
  text: string;
  startPosition: { row: number; column: number };
  endPosition: { row: number; column: number };
  children: ASTNode[];
  isNamed: boolean;
}

export async function initParser(): Promise<ParserInstance> {
  if (parser) return parser;

  if (isInitializing && initPromise) {
    return initPromise;
  }

  isInitializing = true;

  initPromise = (async () => {
    // Dynamic import to handle the module structure
    await Parser.init({
      locateFile: (scriptName: string) => `/${scriptName}`,
    });

    parser = new Parser();
    const TSX = await Parser.Language.load('/tree-sitter-tsx.wasm');
    parser.setLanguage(TSX);

    return parser;
  })();

  return initPromise;
}

let nodeCounter = 0;

function convertTree(node: SyntaxNode, depth = 0, maxDepth = 15): ASTNode {
  const children: ASTNode[] = [];

  if (depth < maxDepth) {
    for (let i = 0; i < node.namedChildCount; i++) {
      const child = node.namedChild(i);
      if (child) {
        children.push(convertTree(child, depth + 1, maxDepth));
      }
    }
  }

  return {
    id: `node-${nodeCounter++}`,
    type: node.type,
    text: node.text.slice(0, 50) + (node.text.length > 50 ? '...' : ''),
    startPosition: node.startPosition,
    endPosition: node.endPosition,
    children,
    isNamed: node.isNamed,
  };
}

export async function parseCode(code: string): Promise<ASTNode | null> {
  const p = await initParser();
  nodeCounter = 0;

  const tree = p.parse(code);
  if (!tree?.rootNode) return null;

  return convertTree(tree.rootNode);
}
