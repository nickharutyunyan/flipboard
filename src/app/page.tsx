'use client';

import React, { useState, useEffect } from 'react';
import FlipBoardGrid from '@/components/FlipBoardGrid';
import styles from './page.module.css';

// 8 rows x 24 columns
const ROWS = 8;
const COLS = 24;

// Mocked Flights Data generator
const generateFlightsBoard = () => {
  const header = "TIME FLIGHT DEST       GAT STAT ";
  const flights = [
    "1000 LH452  NEW YORK   A12 BORD ",
    "1015 UA901  LONDON     C04 BORD ",
    "1030 BA117  PARIS      B18 DELAY",
    "1045 AF330  BERLIN     A02 ONTIM",
    "1100 JL005  TOKYO      D22 ONTIM",
    "1115 EK404  DUBAI      B06 ONTIM",
    "1140 DL87  CHICAGO     --  CANC ",
  ];
  return [header, ...flights].map(row => row.padEnd(COLS, ' ').substring(0, COLS)).join('').split('');
};

export default function Home() {
  const [template, setTemplate] = useState<'CUSTOM' | 'FLIGHTS'>('CUSTOM');
  const [isLocked, setIsLocked] = useState(false);
  
  // Custom inputs: Array of 8 strings (one per row)
  const [customRows, setCustomRows] = useState<string[]>(Array(ROWS).fill(''));
  
  // The actual 192 character array passed to the grid
  const [boardData, setBoardData] = useState<string[]>(Array(ROWS * COLS).fill(' '));

  // Update board when template or data changes
  useEffect(() => {
    if (template === 'FLIGHTS') {
      setBoardData(generateFlightsBoard());
      
      // Bonus: simulate live updates every 15 seconds to show off the physical flip animation naturally
      const interval = setInterval(() => {
        setBoardData(prev => {
           let newArray = generateFlightsBoard();
           // Randomly toggle a status for live feel
           const isBoarding = Math.random() > 0.5;
           newArray.splice(1 * COLS + COLS - 5, 5, ...(isBoarding ? 'BORD ' : 'GATE ').split(''));
           return newArray;
        });
      }, 15000);
      return () => clearInterval(interval);
    } 
    else if (template === 'CUSTOM') {
      // Create a flat array of 192 characters from the 8 input rows
      const flattened = customRows.flatMap(row => {
        const padded = row.padEnd(COLS, ' ').substring(0, COLS);
        return padded.toUpperCase().split('');
      });
      setBoardData(flattened);
    }
  }, [template, customRows]);

  const handleRowChange = (index: number, value: string) => {
    setCustomRows(prev => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  return (
    <main className={styles.main}>
      {/* GLASMORHPISM SIDEBAR */}
      <aside className={styles.sidebar}>
        
        <div className={styles.brand}>
          <h1 className={styles.title}>Flip<span>Board</span></h1>
          <p className={styles.subtitle}>Physical. Actuated. Digital.</p>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Templates</h2>
          <div className={styles.templateGrid}>
            <button 
              className={`${styles.btn} ${template === 'CUSTOM' ? styles.btnActive : ''}`}
              onClick={() => setTemplate('CUSTOM')}
            >
              Custom
            </button>
            <button 
              className={`${styles.btn} ${template === 'FLIGHTS' ? styles.btnActive : ''}`}
              onClick={() => setTemplate('FLIGHTS')}
            >
              Flights
            </button>
          </div>
        </div>

        {template === 'CUSTOM' && (
          <div className={`${styles.section} ${styles.inputGroup}`}>
            <h2 className={styles.sectionTitle}>Edit Board</h2>
            {customRows.map((row, i) => (
              <div key={i} className={styles.inputRow}>
                <span className={styles.inputLabel}>{i + 1}</span>
                <input 
                  type="text"
                  maxLength={COLS}
                  value={row}
                  onChange={(e) => handleRowChange(i, e.target.value)}
                  className={styles.input}
                  placeholder={`ROW ${i + 1}`}
                />
              </div>
            ))}
          </div>
        )}

        {/* BOTTOM CONTROLS */}
        <div className={styles.controls}>
           <div className={styles.toggleRow}>
              <span>Lock 3D Camera</span>
              <label className={styles.switch}>
                <input 
                  type="checkbox" 
                  checked={isLocked}
                  onChange={(e) => setIsLocked(e.target.checked)}
                />
                <span className={styles.slider}></span>
              </label>
           </div>
        </div>

      </aside>

      {/* 3D BOARD CANVAS */}
      <section className={styles.content}>
        <FlipBoardGrid targetGridText={boardData} isLocked={isLocked} />
      </section>

    </main>
  );
}
