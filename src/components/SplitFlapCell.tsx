'use client';

import React, { useEffect, useState, useRef } from 'react';
import styles from './SplitFlapCell.module.css';

interface SplitFlapCellProps {
  char: string;
}

export default function SplitFlapCell({ char }: SplitFlapCellProps) {
  const [current, setCurrent] = useState(char);
  const [next, setNext] = useState(char);
  const [isFlipping, setIsFlipping] = useState(false);
  
  useEffect(() => {
    // Only trigger flip if target char changes and we aren't currently flipping.
    // In a fast-typing scenario, intermediate states might be skipped naturally,
    // which gives a fast, snappy UX.
    if (char !== current && !isFlipping) {
      setNext(char);
      setIsFlipping(true);
      
      // Match the CSS animation duration entirely
      const timer = setTimeout(() => {
        setCurrent(char);
        setIsFlipping(false);
      }, 150);
      
      return () => clearTimeout(timer);
    }
  }, [char, current, isFlipping]);

  return (
    <div className={`${styles.cell} ${isFlipping ? styles.flipping : ''}`}>
      {/* The static back layer: Top shows the NEXT character, Bottom shows the CURRENT character */}
      <div className={`${styles.flap} ${styles.top} ${styles.staticTop}`}>
        {next}
      </div>
      <div className={`${styles.flap} ${styles.bottom} ${styles.staticBottom}`}>
        {current}
      </div>
      
      {/* The rotating card layer: 
          It hinges at the middle. 
          Front face (flipperTop) shows CURRENT char and flips -180deg down.
          Back face (flipperBottom) shows NEXT char and starts at 180deg, flipping to 0deg (revealing itself).
      */}
      {isFlipping && (
        <>
          <div className={`${styles.flap} ${styles.top} ${styles.flipperTop}`}>
            {current}
          </div>
          <div className={`${styles.flap} ${styles.bottom} ${styles.flipperBottom}`}>
            {next}
          </div>
        </>
      )}
    </div>
  );
}
