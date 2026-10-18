'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type Theme = 'obsidian' | 'luminous';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
  applyToRoot?: boolean;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  defaultTheme = 'obsidian',
  storageKey = 'rd-theme',
  applyToRoot = true,
}) => {
  // Initialize with defaultTheme so server and initial client render match identically
  const [theme, setThemeState] = useState<Theme>(defaultTheme);

  // Sync with localStorage only after client-side hydration completes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(storageKey);
      if (saved === 'obsidian' || saved === 'luminous') {
        setThemeState(saved);
      }
    }
  }, [storageKey]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    if (typeof window !== 'undefined') {
      localStorage.setItem(storageKey, newTheme);
    }
  };

  const toggleTheme = () => {
    setTheme(theme === 'obsidian' ? 'luminous' : 'obsidian');
  };

  useEffect(() => {
    if (applyToRoot && typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
    }
  }, [theme, applyToRoot]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      <div data-theme={theme} style={{ display: 'contents' }} suppressHydrationWarning>
        {children}
      </div>
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    // Return resilient default during SSR / static prerender
    return {
      theme: 'obsidian',
      setTheme: () => {},
      toggleTheme: () => {},
    };
  }
  return context;
};
