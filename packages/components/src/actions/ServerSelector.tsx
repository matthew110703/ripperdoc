'use client';

import React from 'react';
import { cn } from '@ripperdoc-chrome77/utils';

export interface StreamingServerOption {
  id: string;
  name: string;
  quality?: string;
  speed?: string;
  isRecommended?: boolean;
}

export interface ServerSelectorProps {
  servers: StreamingServerOption[];
  activeServerId: string;
  onSelectServer: (id: string) => void;
  className?: string;
}

export const ServerSelector: React.FC<ServerSelectorProps> = ({
  servers,
  activeServerId,
  onSelectServer,
  className,
}) => {
  return (
    <div
      role="radiogroup"
      aria-label="Streaming server selection"
      className={cn('flex flex-wrap items-center gap-2', className)}
    >
      <div className="flex items-center gap-2 mr-1 text-xs font-medium text-[var(--rd-color-on-surface-variant)]">
        <span
          aria-hidden="true"
          className="w-2 h-2 rounded-full bg-[var(--rd-color-primary)] animate-pulse"
        />
        <span>Server Stream:</span>
      </div>
      {servers.map((server) => {
        const isActive = server.id === activeServerId;
        return (
          <button
            key={server.id}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onSelectServer(server.id)}
            className={cn(
              'min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer border flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rd-color-focus)] focus-visible:ring-offset-1',
              isActive
                ? 'bg-[var(--rd-color-primary)] text-[var(--rd-color-on-primary)] border-transparent shadow-sm'
                : 'bg-[var(--rd-color-surface-container-high)] text-[var(--rd-color-on-surface)] border-[var(--rd-color-outline-variant)]/50 hover:border-[var(--rd-color-outline)] hover:bg-[var(--rd-color-surface-container-highest)]'
            )}
          >
            <span>{server.name}</span>
            {server.quality && (
              <span
                className={cn(
                  'text-[10px] px-1.5 py-0.5 rounded font-semibold',
                  isActive
                    ? 'bg-[var(--rd-color-on-primary)]/15 text-[var(--rd-color-on-primary)]'
                    : 'bg-[var(--rd-color-surface-container-lowest)]/80 text-[var(--rd-color-on-surface-variant)]'
                )}
              >
                {server.quality}
              </span>
            )}
            {server.isRecommended && (
              <span
                className={cn(
                  'text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider',
                  isActive
                    ? 'bg-[var(--rd-color-on-primary)]/20 text-[var(--rd-color-on-primary)]'
                    : 'bg-[var(--rd-color-primary)]/15 text-[var(--rd-color-primary)]'
                )}
              >
                Direct
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
