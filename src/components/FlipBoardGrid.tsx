'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import SplitFlapCell from './SplitFlapCell';
import styles from './FlipBoardGrid.module.css';

interface FlipBoardGridProps {
  targetGridText: string[];
  isLocked?: boolean;
}

const ROWS = 8;
const COLS = 24;
const TOTAL_CELLS = ROWS * COLS;

export default function FlipBoardGrid({ targetGridText, isLocked = false }: FlipBoardGridProps) {
  // Pad/truncate input to exactly 192 characters
  const chars = useMemo(() => {
    const padded = [...targetGridText];
    while (padded.length < TOTAL_CELLS) padded.push(' ');
    return padded.slice(0, TOTAL_CELLS);
  }, [targetGridText]);

  // =============== 3D Camera Controls ===============
  const boardRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const startPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (isLocked) setRotation({ x: 0, y: 0 });
  }, [isLocked]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (isLocked) return;
    setIsDragging(true);
    startPos.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || isLocked) return;
    const dx = e.clientX - startPos.current.x;
    const dy = e.clientY - startPos.current.y;
    setRotation(prev => ({
      x: Math.max(-45, Math.min(45, prev.x - dy * 0.3)),
      y: Math.max(-60, Math.min(60, prev.y + dx * 0.3)),
    }));
    startPos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isLocked) return;
    setIsDragging(false);
    try { (e.target as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
  };

  return (
    <div className={styles.boardContainer}>
      <div
        ref={boardRef}
        className={styles.board}
        style={{
          '--rotateX': `${rotation.x}deg`,
          '--rotateY': `${rotation.y}deg`,
          '--scale': isDragging ? 0.98 : 1,
          transition: isDragging ? 'none' : 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
        } as React.CSSProperties}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {chars.map((c, i) => {
          const row = Math.floor(i / COLS);
          const col = i % COLS;
          // Stagger delay: cascade left→right, top→bottom
          const delay = row * 40 + col * 20;
          return <SplitFlapCell key={i} char={c} delay={delay} />;
        })}
      </div>
    </div>
  );
}
