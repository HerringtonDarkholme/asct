import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CodeEditorModal } from './components/CodeEditorModal';
import { Star } from './components/Star';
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
  const [stage, setStage] = useState<'editor' | 'morphing' | 'tree'>('editor');
  const [ast, setAst] = useState<ASTNode | null>(null);
  const [showPromo, setShowPromo] = useState(false);
  const snowflakesRef = useRef<Snowflake[]>(generateSnowflakes(80));

  const handleCodeSubmit = useCallback(async (code: string) => {
    setStage('morphing');
    
    try {
      const parsedAst = await parseCode(code);
      setAst(parsedAst);
      
      // Show star rising, then tree growing
      setTimeout(() => {
        setStage('tree');
        // Show promo after tree is visible
        setTimeout(() => setShowPromo(true), 2000);
      }, 1500);
    } catch (error) {
      console.error('Failed to parse code:', error);
      setStage('editor');
    }
  }, []);

  const handleReset = useCallback(() => {
    setStage('editor');
    setAst(null);
    setShowPromo(false);
  }, []);

  useEffect(() => {
    // Preload tree-sitter
    parseCode('const x = 1;').catch(console.error);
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
      
      {/* Star */}
      <Star
        isVisible={stage === 'morphing' || stage === 'tree'}
        isAtTop={stage === 'tree'}
      />
      
      {/* Christmas Tree */}
      <ChristmasTree
        ast={ast}
        isVisible={stage === 'tree'}
      />
      
      {/* Reset button */}
      <AnimatePresence>
        {stage === 'tree' && (
          <motion.button
            type="button"
            className="reset-button"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ delay: 1 }}
            onClick={handleReset}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="reset-icon">🎄</span>
            Grow Another Tree
          </motion.button>
        )}
      </AnimatePresence>
      
      {/* Promotion banner */}
      <AnimatePresence>
        {showPromo && (
          <motion.div
            className="promo-banner"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ type: 'spring', damping: 20 }}
          >
            <div className="promo-content">
              <span className="promo-icon">🎁</span>
              <p>
                Want to know more about syntax tools?
                <a 
                  href="https://ast-grep.github.io/" 
                  target="_blank" 
                  rel="noreferrer"
                  className="promo-link"
                >
                  Check out ast-grep!
                </a>
              </p>
              <button
                type="button"
                className="promo-close"
                onClick={() => setShowPromo(false)}
                aria-label="Close promotion"
              >
                ×
              </button>
            </div>
            <div className="promo-decoration">
              <span>🎄</span>
              <span>⭐</span>
              <span>❄️</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Footer */}
      <footer className="footer">
        <p>Made with ❄️ and React + Tree-sitter</p>
      </footer>
    </div>
  );
}

export default App;
