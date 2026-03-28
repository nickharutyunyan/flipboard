'use client';

import React, { useEffect, useState, useRef } from 'react';
import SplitFlapCell from './SplitFlapCell';
import styles from './FlipBoardGrid.module.css';

interface FlipBoardGridProps {
  targetGridText: string[]; // Strict 192 length string array
  isLocked?: boolean;
}

const ROWS = 8;
const COLS = 24;
const TOTAL_CELLS = Object.freeze(ROWS * COLS);

export default function FlipBoardGrid({ targetGridText, isLocked = false }: FlipBoardGridProps) {
  // We initialize the local display grid to blank spaces
  const [displayGrid, setDisplayGrid] = useState<string[]>(Array(TOTAL_CELLS).fill(' '));
  // Keep track of timeouts so we can clear them nicely
  const staggerTimers = useRef<NodeJS.Timeout[]>([]);

  useEffect(() => {
    // Clear in-flight staggered updates when target changes
    staggerTimers.current.forEach(clearTimeout);
    staggerTimers.current = [];

    // Diff against current state directly and schedule updates
    let delayMultiplier = 0;
    
    targetGridText.forEach((tChar, index) => {
      if (index >= TOTAL_CELLS) return; // Prevent overflow
      
      let char = tChar ? tChar.toUpperCase()[0] : ' ';
      // Fallback for unsupported chars
      if (!char.match(/[A-Z0-9.,!?-]/i) && char !== ' ') {
        char = ' ';
      }
      
      if (char !== displayGrid[index]) {
        const row = Math.floor(index / COLS);
        const col = index % COLS;
        // Physical stagger logic: left to right, top to bottom
        const delay = (row * 30) + (col * 15) + (Math.random() * 10);
        
        const timer = setTimeout(() => {
          setDisplayGrid(prev => {
            const next = [...prev];
            next[index] = char;
            return next;
          });
        }, delay);
        
        staggerTimers.current.push(timer);
      }
    });

    return () => {
      staggerTimers.current.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetGridText]); // Only depend on targetGridText to avoid re-triggering loop

  // =============== 3D Camera Controls ===============
  const boardRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [rotation, setRotation] = useState({ x: 0, y: 0 }); // X/Y axis rotations in CSS degrees
  const startPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (isLocked) {
      // Smoothly animate back to flat when locked
      setRotation({ x: 0, y: 0 });
    }
  }, [isLocked]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (isLocked) return;
    setIsDragging(true);
    startPos.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || isLocked) return;
    const deltaX = e.clientX - startPos.current.x;
    const deltaY = e.clientY - startPos.current.y;
    
    setRotation(prev => {
      // Negative deltaY on rotateX tilts it backwards/forwards intuitively
      let nextX = prev.x - deltaY * 0.3;
      let nextY = prev.y + deltaX * 0.3;
      
      // Clamp rotation 
      nextX = Math.max(-45, Math.min(45, nextX));
      nextY = Math.max(-60, Math.min(60, nextY));
      
      return { x: nextX, y: nextY };
    });
    
    startPos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isLocked) return;
    setIsDragging(false);
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };

  return (
    <div className={styles.boardContainer}>
      <div 
        ref={boardRef}
        className={styles.board}
        style={{
          '--rotateX': `${rotation.x}deg`,
          '--rotateY': `${rotation.y}deg`,
          '--scale': isDragging ? 0.98 : 1, // slight push-in effect
        } as React.CSSProperties}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {displayGrid.map((char, i) => (
          <SplitFlapCell key={`cell-${i}`} char={char} />
        ))}
      </div>
    </div>
  );
}
