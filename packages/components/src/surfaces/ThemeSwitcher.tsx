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
      title={`Current: ${theme.toUpperCase()}. Switch to ${isObsidian ? 'Luminous' : 'Obsidian'}`}
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full transition-all cursor-pointer border backdrop-blur-md',
        isObsidian
          ? 'bg-white/10 border-white/10 text-[var(--rd-color-on-surface,#e5e2e1)] hover:bg-white/15 hover:border-white/20'
          : 'bg-black/5 border-black/10 text-[var(--rd-color-on-surface,#0b1c30)] hover:bg-black/10 hover:border-black/20',
        className
      )}
    >
      <span className="text-sm">{isObsidian ? '🌙' : '☀️'}</span>
      {showLabel && <span>{isObsidian ? 'Obsidian' : 'Luminous'}</span>}
    </button>
  );
};
