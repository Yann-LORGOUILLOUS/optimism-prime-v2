'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type BackgroundContextType = {
  backgroundIndex: number;
  setBackgroundIndex: (index: number) => void;
};

const BackgroundContext = createContext<BackgroundContextType | undefined>(undefined);

export function BackgroundProvider({ children }: { children: ReactNode }) {
  const [backgroundIndex, setBackgroundIndexState] = useState<number>(0);

  // 🔹 Lecture non bloquante du localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('backgroundIndex');
      if (saved !== null) {
        const parsed = Number(saved);
        if (!Number.isNaN(parsed)) {
          setBackgroundIndexState(parsed);
        }
      }
    } catch {
      // localStorage indisponible (private mode, SSR edge case)
    }
  }, []);

  // 🔹 Setter avec persistance
  const setBackgroundIndex = (index: number) => {
    setBackgroundIndexState(index);
    try {
      localStorage.setItem('backgroundIndex', String(index));
    } catch {
      // ignore write errors
    }
  };

  return (
    <BackgroundContext.Provider value={{ backgroundIndex, setBackgroundIndex }}>
      {children}
    </BackgroundContext.Provider>
  );
}

export function useBackground() {
  const context = useContext(BackgroundContext);
  if (!context) {
    throw new Error('useBackground must be used within a BackgroundProvider');
  }
  return context;
}
