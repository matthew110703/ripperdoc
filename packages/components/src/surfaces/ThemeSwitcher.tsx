'use client';

import React from 'react';
import { useTheme } from '@ripperdoc-chrome77/themes';
import { cn } from '@ripperdoc-chrome77/utils';

export interface ThemeSwitcherProps {
  className?: string;
  showLabel?: boolean;
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
  className,
  showLabel = false,
}) => {
  const { theme, toggleTheme } = useTheme();
  const isObsidian = theme === 'obsidian';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isObsidian ? 'Luminous' : 'Obsidian'} theme`}
      aria-pressed={isObsidian}
      title={`Current: ${theme.toUpperCase()}. Switch to ${isObsidian ? 'Luminous' : 'Obsidian'}`}
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full transition-all cursor-pointer border backdrop-blur-md bg-[var(--rd-color-surface-container-high)] border-[var(--rd-color-outline-variant)]/60 text-[var(--rd-color-on-surface)] hover:bg-[var(--rd-color-surface-container-highest)] hover:border-[var(--rd-color-outline)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rd-color-focus)] focus-visible:ring-offset-1',
        className
      )}
    >
      <span aria-hidden="true" className="text-sm">{isObsidian ? '🌙' : '☀️'}</span>
      {showLabel && <span>{isObsidian ? 'Obsidian' : 'Luminous'}</span>}
    </button>
  );
};
