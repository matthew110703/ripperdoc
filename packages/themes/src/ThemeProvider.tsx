'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from 'react';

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

function detectSystemTheme(): Theme | null {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return null;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'obsidian'
    : 'luminous';
}

function readStoredTheme(storageKey: string): Theme | null {
  if (typeof window === 'undefined') return null;
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved === 'obsidian' || saved === 'luminous') {
      return saved;
    }
    const systemTheme = detectSystemTheme();
    if (systemTheme) {
      window.localStorage.setItem(storageKey, systemTheme);
      return systemTheme;
    }
    return null;
  } catch {
    return detectSystemTheme();
  }
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  defaultTheme = 'obsidian',
  storageKey = 'rd-theme',
  applyToRoot = true,
}) => {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (typeof window === 'undefined') return () => {};
      const customEventName = `rd-theme-change:${storageKey}`;
      const handleStorage = (e: StorageEvent) => {
        if (!e.key || e.key === storageKey) onStoreChange();
      };
      const handleCustom = () => onStoreChange();
      window.addEventListener('storage', handleStorage);
      window.addEventListener(customEventName, handleCustom);
      return () => {
        window.removeEventListener('storage', handleStorage);
        window.removeEventListener(customEventName, handleCustom);
      };
    },
    [storageKey]
  );

  const getSnapshot = useCallback(
    () => readStoredTheme(storageKey) ?? defaultTheme,
    [storageKey, defaultTheme]
  );

  const getServerSnapshot = useCallback(() => defaultTheme, [defaultTheme]);

  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setTheme = useCallback(
    (newTheme: Theme) => {
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(storageKey, newTheme);
        } catch {
          // Ignore storage errors in sandboxed/private environments
        }
        window.dispatchEvent(new CustomEvent(`rd-theme-change:${storageKey}`));
      }
    },
    [storageKey]
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'obsidian' ? 'luminous' : 'obsidian');
  }, [theme, setTheme]);

  useEffect(() => {
    if (applyToRoot && typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
    }
  }, [theme, applyToRoot]);

  const contextValue = useMemo(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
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
