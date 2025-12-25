import { useEffect, useState, useRef, useCallback } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { motion, AnimatePresence } from 'framer-motion';
import './CodeEditorModal.css';

interface CodeEditorModalProps {
  onSubmit: (code: string) => void;
  isVisible: boolean;
}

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

export function CodeEditorModal({ onSubmit, isVisible }: CodeEditorModalProps) {
  const [code, setCode] = useState(defaultCode);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  const handleSubmit = useCallback(() => {
    if (code.trim()) {
      setIsSubmitting(true);
      setTimeout(() => {
        onSubmit(code);
      }, 800);
    }
  }, [code, onSubmit]);

  // Reset isSubmitting when modal becomes visible again
  useEffect(() => {
    if (isVisible) {
      setIsSubmitting(false);
    }
  }, [isVisible]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        handleSubmit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSubmit]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            ref={modalRef}
            className={`editor-modal ${isSubmitting ? 'morphing' : ''}`}
            initial={{ scale: 0.8, opacity: 0, y: 50 }}
            animate={
              isSubmitting
                ? {
                    scale: 0,
                    opacity: 0,
                    y: -window.innerHeight / 2,
                    borderRadius: '50%',
                  }
                : { scale: 1, opacity: 1, y: 0 }
            }
            transition={{
              type: 'spring',
              damping: 20,
              stiffness: 100,
              duration: isSubmitting ? 0.8 : 0.5,
            }}
          >
            <div className="modal-header">
              <div className="ornament ornament-1" />
              <h2>Write Your TSX Code</h2>
              <div className="ornament ornament-2" />
            </div>
            
            <p className="modal-subtitle">
              Enter some TSX code to grow your Abstract Syntax Christmas Tree
            </p>

            <div className="editor-container">
              <div className="editor-glow" />
              <CodeMirror
                value={code}
                height="300px"
                extensions={[javascript({ jsx: true, typescript: true })]}
                onChange={(value) => setCode(value)}
                theme="dark"
                className="code-editor"
              />
            </div>

            <div className="modal-footer">
              <motion.button
                type="button"
                className="submit-button"
                onClick={handleSubmit}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                disabled={isSubmitting}
              >
                <span className="button-icon">🎄</span>
                <span>Grow My Christmas Tree</span>
                <span className="button-icon">⭐</span>
              </motion.button>
              <p className="hint">Press ⌘ + Enter to submit</p>
            </div>

            <div className="decorative-lights">
              {Array.from({ length: 20 }, (_, i) => `light-${i}`).map((id, i) => (
                <div
                  key={id}
                  className="light"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
