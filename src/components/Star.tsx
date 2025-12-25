import { motion } from 'framer-motion';
import './Star.css';

interface StarProps {
  isVisible: boolean;
  isAtTop: boolean;
}

export function Star({ isVisible, isAtTop }: StarProps) {
  return (
    <motion.div
      className={`star-container ${isAtTop ? 'at-top' : ''}`}
      initial={{ opacity: 0, scale: 0, y: '50vh' }}
      animate={
        isVisible
          ? {
              opacity: 1,
              scale: isAtTop ? 1 : 1.5,
              y: isAtTop ? 0 : '30vh',
            }
          : { opacity: 0, scale: 0, y: '50vh' }
      }
      transition={{
        type: 'spring',
        damping: 15,
        stiffness: 100,
        duration: 1,
      }}
    >
      <div className="star">
        <div className="star-body">
          <svg viewBox="0 0 100 100" className="star-svg" role="img" aria-labelledby="starTitle">
            <title id="starTitle">Christmas Star</title>
            <defs>
              <linearGradient id="starGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fff7b2" />
                <stop offset="50%" stopColor="#ffd700" />
                <stop offset="100%" stopColor="#ffb700" />
              </linearGradient>
              <filter id="starGlow">
                <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <polygon
              points="50,0 61,35 98,35 68,57 79,91 50,70 21,91 32,57 2,35 39,35"
              fill="url(#starGradient)"
              filter="url(#starGlow)"
            />
          </svg>
        </div>
        <div className="star-rays">
          {Array.from({ length: 8 }, (_, i) => `ray-${i}`).map((id, i) => (
            <div
              key={id}
              className="ray"
              style={{ transform: `rotate(${i * 45}deg)` }}
            />
          ))}
        </div>
        <div className="star-sparkles">
          {Array.from({ length: 12 }, (_, i) => `sparkle-${i}`).map((id, i) => (
            <div
              key={id}
              className="sparkle"
              style={{
                left: `${50 + Math.cos((i * Math.PI * 2) / 12) * 60}%`,
                top: `${50 + Math.sin((i * Math.PI * 2) / 12) * 60}%`,
                animationDelay: `${i * 0.1}s`,
              }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
