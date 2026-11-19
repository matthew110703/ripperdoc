'use client';

import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { cn } from '@ripperdoc-chrome77/utils';

interface PlayerErrorOverlayProps {
  message: string;
  onRetry: () => void;
  className?: string;
}

export const PlayerErrorOverlay: React.FC<PlayerErrorOverlayProps> = ({
  message,
  onRetry,
  className,
}) => (
  <div
    className={cn(
      'absolute inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-black/85 px-6 text-center',
      className
    )}
    role="alert"
  >
    <AlertCircle className="w-12 h-12 text-amber-400" aria-hidden />
    <div>
      <p className="text-sm font-semibold text-white">Playback error</p>
      <p className="text-xs text-white/70 mt-1 max-w-sm">{message}</p>
    </div>
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onRetry();
      }}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--rd-color-primary,#b0c6ff)] text-[var(--rd-color-on-primary,#002d6e)] text-xs font-bold hover:opacity-90 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rd-color-primary,#b0c6ff)]"
    >
      <RotateCcw className="w-4 h-4" />
      Retry
    </button>
  </div>
);
