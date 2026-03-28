'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import styles from './SplitFlapCell.module.css';

const CHARS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?-:';

interface SplitFlapCellProps {
  char: string;
  delay?: number; // stagger delay in ms
}

export default function SplitFlapCell({ char, delay = 0 }: SplitFlapCellProps) {
  const cellRef = useRef<HTMLDivElement>(null);
  const currentCharRef = useRef(' ');
  const targetCharRef = useRef(' ');
  const isAnimatingRef = useRef(false);
  const delayTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Sanitize the incoming target character
  const sanitize = (c: string): string => {
    const upper = (c || ' ').toUpperCase();
    return CHARS.includes(upper) ? upper : ' ';
  };

  const renderChar = useCallback((topChar: string, bottomChar: string) => {
    const el = cellRef.current;
    if (!el) return;
    const topStatic = el.querySelector('[data-role="static-top"]') as HTMLElement;
    const bottomStatic = el.querySelector('[data-role="static-bottom"]') as HTMLElement;
    if (topStatic) topStatic.textContent = topChar;
    if (bottomStatic) bottomStatic.textContent = bottomChar;
  }, []);

  const doSingleFlip = useCallback((fromChar: string, toChar: string): Promise<void> => {
    return new Promise((resolve) => {
      const el = cellRef.current;
      if (!el) { resolve(); return; }

      // Set up the static background: top shows the NEW char, bottom shows the OLD char
      renderChar(toChar, fromChar);

      // Create the animated flap elements
      const flipperTop = document.createElement('div');
      flipperTop.className = [styles.flap, styles.top, styles.flipperTop].join(' ');
      flipperTop.innerHTML = `<span>${fromChar}</span>`;

      const flipperBottom = document.createElement('div');
      flipperBottom.className = [styles.flap, styles.bottom, styles.flipperBottom].join(' ');
      flipperBottom.innerHTML = `<span>${toChar}</span>`;

      el.appendChild(flipperTop);
      el.appendChild(flipperBottom);

      // Trigger the animation
      void flipperTop.offsetHeight; // force reflow
      flipperTop.classList.add(styles.animateFlipTop);
      flipperBottom.classList.add(styles.animateFlipBottom);

      const onDone = () => {
        // Clean up: update static layers to both show the new char, remove flippers
        renderChar(toChar, toChar);
        flipperTop.remove();
        flipperBottom.remove();
        resolve();
      };

      flipperTop.addEventListener('animationend', onDone, { once: true });
      
      // Safety fallback in case animationend doesn't fire
      setTimeout(onDone, 120);
    });
  }, [renderChar]);

  const runFlipSequence = useCallback(async () => {
    if (isAnimatingRef.current) return;
    isAnimatingRef.current = true;

    const target = targetCharRef.current;
    let cur = currentCharRef.current;

    // Cycle through intermediate characters to reach the target
    while (cur !== target) {
      let idx = CHARS.indexOf(cur);
      if (idx === -1) idx = 0;
      const nextIdx = (idx + 1) % CHARS.length;
      const nextChar = CHARS[nextIdx];

      await doSingleFlip(cur, nextChar);
      cur = nextChar;
      currentCharRef.current = cur;

      // Check if target changed mid-cycle (user typed something new)
      if (targetCharRef.current !== target) {
        // Retarget — keep cycling towards new target
        break;
      }
    }

    isAnimatingRef.current = false;

    // If target changed while we were flipping, re-run
    if (currentCharRef.current !== targetCharRef.current) {
      runFlipSequence();
    }
  }, [doSingleFlip]);

  useEffect(() => {
    const sanitized = sanitize(char);
    targetCharRef.current = sanitized;

    if (delayTimerRef.current) clearTimeout(delayTimerRef.current);

    if (sanitized !== currentCharRef.current) {
      delayTimerRef.current = setTimeout(() => {
        runFlipSequence();
      }, delay);
    }
  }, [char, delay, runFlipSequence]);

  // Initial render: set both halves to current char
  useEffect(() => {
    renderChar(currentCharRef.current, currentCharRef.current);
  }, [renderChar]);

  return (
    <div ref={cellRef} className={styles.cell}>
      <div className={`${styles.flap} ${styles.top} ${styles.staticTop}`} data-role="static-top">
        <span>{' '}</span>
      </div>
      <div className={`${styles.flap} ${styles.bottom} ${styles.staticBottom}`} data-role="static-bottom">
        <span>{' '}</span>
      </div>
    </div>
  );
}
