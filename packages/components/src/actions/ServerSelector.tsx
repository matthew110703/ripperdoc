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
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <div className="flex items-center gap-2 mr-1 text-xs font-medium text-[var(--rd-color-on-surface-variant,#c2c6d7)]">
        <span className="w-2 h-2 rounded-full bg-[var(--rd-color-primary,#b0c6ff)] animate-pulse" />
        <span>Server Stream:</span>
      </div>
      {servers.map((server) => {
        const isActive = server.id === activeServerId;
        return (
          <button
            key={server.id}
            type="button"
            onClick={() => onSelectServer(server.id)}
            className={cn(
              'px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer border flex items-center gap-1.5',
              isActive
                ? 'bg-[var(--rd-color-primary-container,#558dff)] text-white border-transparent shadow-sm'
                : 'bg-[var(--rd-color-surface-container-high,#2a2a2a)] text-[var(--rd-color-on-surface,#e5e2e1)] border-white/5 hover:border-white/20 hover:bg-[var(--rd-color-surface-container-highest,#353534)]'
            )}
          >
            <span>{server.name}</span>
            {server.quality && (
              <span className="text-[10px] px-1 py-0.2 bg-black/20 rounded font-semibold">
                {server.quality}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
