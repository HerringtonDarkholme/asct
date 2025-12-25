import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { CodeEditorModal } from './components/CodeEditorModal';
import { ChristmasTree } from './components/ChristmasTree';
import { parseCode, type ASTNode } from './utils/treeSitter';
import './App.css';

// Snow particle type
interface Snowflake {
  id: string;
  x: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  wobble: number;
}

// Generate snowflakes
function generateSnowflakes(count: number): Snowflake[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `snow-${i}`,
    x: Math.random() * 100,
    size: Math.random() * 4 + 2,
    duration: Math.random() * 10 + 10,
    delay: Math.random() * -20,
    opacity: Math.random() * 0.6 + 0.4,
    wobble: Math.random() * 30 - 15,
  }));
}

function App() {
  const [stage, setStage] = useState<'editor' | 'morphing' | 'tree'>('morphing');
  const [ast, setAst] = useState<ASTNode | null>(null);
  const [sourceCode, setSourceCode] = useState<string>('');
  const snowflakesRef = useRef<Snowflake[]>(generateSnowflakes(80));

  // Default code to show on initial load
  const defaultCode = `function ChristmasGreeting({ name }: { name: string }) {
  const [count, setCount] = useState(0);
  
  return (
    <div className="greeting">
      <h1>Merry Christmas, {name}!</h1>
      <p>You clicked {count} times</p>
      <button onClick={() => setCount(c => c + 1)}>
        Open Gift
      </button>
    </div>
  );
}`;

  // Parse default code on initial load
  useEffect(() => {
    const initTree = async () => {
      try {
        const parsedAst = await parseCode(defaultCode);
        setAst(parsedAst);
        setSourceCode(defaultCode);
        setTimeout(() => {
          setStage('tree');
        }, 500);
      } catch (error) {
        console.error('Failed to parse default code:', error);
      }
    };
    initTree();
  }, []);

  const handleCodeSubmit = useCallback(async (code: string) => {
    setSourceCode(code);
    
    try {
      const parsedAst = await parseCode(code);
      setAst(parsedAst);
      
      // Brief delay before showing tree to create "growing" effect
      setStage('morphing');
      setTimeout(() => {
        setStage('tree');
      }, 500);
    } catch (error) {
      console.error('Failed to parse code:', error);
      setStage('editor');
    }
  }, []);

  const handleNewTree = useCallback(() => {
    setStage('editor');
  }, []);

  return (
    <div className="app">
      {/* Animated background gradient */}
      <div className="background-gradient" />
      
      {/* Aurora effect */}
      <div className="aurora">
        <div className="aurora-band aurora-band-1" />
        <div className="aurora-band aurora-band-2" />
        <div className="aurora-band aurora-band-3" />
      </div>
      
      {/* Snow effect */}
      <div className="snow-container">
        {snowflakesRef.current.map((flake) => (
          <div
            key={flake.id}
            className="snowflake"
            style={{
              left: `${flake.x}%`,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              opacity: flake.opacity,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
              ['--wobble' as string]: `${flake.wobble}px`,
            }}
          />
        ))}
      </div>
      
      {/* Floating sparkles */}
      <div className="sparkles-container">
        {Array.from({ length: 20 }, (_, i) => `sparkle-bg-${i}`).map((id, i) => (
          <div
            key={id}
            className="floating-sparkle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.3}s`,
              animationDuration: `${2 + Math.random() * 2}s`,
            }}
          />
        ))}
      </div>
      
      {/* Header */}
      <header className="header">
        <motion.h1
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
        >
          Abstract Syntax Christmas Tree
        </motion.h1>
        <motion.p
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Transform your TSX code into a festive tree
        </motion.p>
      </header>
      
      {/* Code Editor Modal */}
      <CodeEditorModal 
        onSubmit={handleCodeSubmit}
        isVisible={stage === 'editor'}
      />
      
      {/* Christmas Tree */}
      <ChristmasTree
        ast={ast}
        isVisible={stage === 'morphing' || stage === 'tree'}
      />
      
      {/* Source code panel - shown after tree grows */}
      <AnimatePresence>
        {stage === 'tree' && sourceCode && (
          <motion.div
            className="source-code-panel"
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ delay: 1, type: 'spring', damping: 20 }}
          >
            <div className="source-code-header">
              <span className="source-code-icon">📄</span>
              <span>Source Code</span>
            </div>
            <div className="source-code-content">
              <CodeMirror
                value={sourceCode}
                height="auto"
                maxHeight="200px"
                extensions={[javascript({ jsx: true, typescript: true })]}
                theme="dark"
                editable={false}
                basicSetup={{
                  lineNumbers: true,
                  foldGutter: false,
                  highlightActiveLine: false,
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Bottom right controls: New Tree button + Promotion link */}
      <div className="bottom-right-controls">
        {stage === 'tree' && (
          <>
            <motion.button
              type="button"
              className="reset-button"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={handleNewTree}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              🎄 New Tree
            </motion.button>
            <motion.div 
              className="promo-link-fixed"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
            >
              <span className="promo-sparkle">✨</span>
              <a 
                href="https://ast-grep.github.io/" 
                target="_blank" 
                rel="noreferrer"
              >
                Wanna know more about AST? Try ast-grep
              </a>
            </motion.div>
          </>
        )}
      </div>
      
      {/* Footer */}
      <footer className="footer">
        <p>Made with ❄️ and React + Tree-sitter</p>
      </footer>
    </div>
  );
}

export default App;
