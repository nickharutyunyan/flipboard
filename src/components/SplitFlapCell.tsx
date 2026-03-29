'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import styles from './SplitFlapCell.module.css';

const CHARS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?-:';

interface SplitFlapCellProps {
  char: string;
  delay?: number;
}

export default function SplitFlapCell({ char, delay = 0 }: SplitFlapCellProps) {
  const cellRef = useRef<HTMLDivElement>(null);
  const currentCharRef = useRef(' ');
  const targetCharRef = useRef(' ');
  const isAnimatingRef = useRef(false);
  const delayTimerRef = useRef<NodeJS.Timeout | null>(null);

  const sanitize = (c: string): string => {
    const upper = (c || ' ').toUpperCase();
    return CHARS.includes(upper) ? upper : ' ';
  };

  const updateStaticLayers = useCallback((topChar: string, bottomChar: string) => {
    const el = cellRef.current;
    if (!el) return;
    const topEl = el.querySelector('[data-role="static-top"]') as HTMLElement;
    const bottomEl = el.querySelector('[data-role="static-bottom"]') as HTMLElement;
    if (topEl) topEl.textContent = topChar;
    if (bottomEl) bottomEl.textContent = bottomChar;
  }, []);

  const doSingleFlip = useCallback((fromChar: string, toChar: string): Promise<void> => {
    return new Promise((resolve) => {
      const el = cellRef.current;
      if (!el) { resolve(); return; }

      // Static background: top = new char (will be revealed), bottom = old char
      updateStaticLayers(toChar, fromChar);

      // Create animated flipper elements
      const flipperTop = document.createElement('div');
      flipperTop.className = [styles.flap, styles.top, styles.flipperTop].join(' ');
      flipperTop.textContent = fromChar;

      const flipperBottom = document.createElement('div');
      flipperBottom.className = [styles.flap, styles.bottom, styles.flipperBottom].join(' ');
      flipperBottom.textContent = toChar;

      el.appendChild(flipperTop);
      el.appendChild(flipperBottom);

      // Force reflow before adding animation classes
      void flipperTop.offsetWidth;
      flipperTop.classList.add(styles.animateFlipTop);
      flipperBottom.classList.add(styles.animateFlipBottom);

      let resolved = false;
      const onDone = () => {
        if (resolved) return;
        resolved = true;
        updateStaticLayers(toChar, toChar);
        flipperTop.remove();
        flipperBottom.remove();
        resolve();
      };

      flipperTop.addEventListener('animationend', onDone, { once: true });
      // Safety fallback
      setTimeout(onDone, 150);
    });
  }, [updateStaticLayers]);

  const runFlipSequence = useCallback(async () => {
    if (isAnimatingRef.current) return;
    isAnimatingRef.current = true;

    const target = targetCharRef.current;
    let cur = currentCharRef.current;

    while (cur !== target) {
      let idx = CHARS.indexOf(cur);
      if (idx === -1) idx = 0;
      const nextIdx = (idx + 1) % CHARS.length;
      const nextChar = CHARS[nextIdx];

      await doSingleFlip(cur, nextChar);
      cur = nextChar;
      currentCharRef.current = cur;

      // If target changed mid-cycle, retarget
      if (targetCharRef.current !== target) break;
    }

    isAnimatingRef.current = false;

    // Re-run if target changed while animating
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

  // Initial render
  useEffect(() => {
    updateStaticLayers(currentCharRef.current, currentCharRef.current);
  }, [updateStaticLayers]);

  return (
    <div ref={cellRef} className={styles.cell}>
      <div className={`${styles.flap} ${styles.top} ${styles.staticTop}`} data-role="static-top">
        {' '}
      </div>
      <div className={`${styles.flap} ${styles.bottom} ${styles.staticBottom}`} data-role="static-bottom">
        {' '}
      </div>
    </div>
  );
}
