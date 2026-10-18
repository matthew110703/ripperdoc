'use client';

import React, { forwardRef } from 'react';
import { motion } from 'motion/react';
import { cn } from '@ripperdoc-chrome77/utils';

export interface ChamferedButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'tactical' | 'white';
  size?: 'sm' | 'md' | 'lg';
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  loading?: boolean;
}

export const ChamferedButton = forwardRef<HTMLButtonElement, ChamferedButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      leadingIcon,
      trailingIcon,
      loading = false,
      disabled = false,
      className,
      style,
      children,
      ...props
    },
    ref
  ) => {
    const sizeClasses = {
      sm: 'h-8 px-3 text-xs',
      md: 'h-10 px-4 text-sm',
      lg: 'h-12 px-6 text-base',
    };

    const variantClasses = {
      primary:
        'bg-[var(--rd-color-primary)] text-[var(--rd-color-on-primary)] font-semibold hover:opacity-90 border border-transparent shadow-sm',
      white:
        'bg-white text-black font-bold hover:bg-zinc-100 border border-transparent shadow-sm',
      secondary:
        'bg-[var(--rd-color-surface-container-high)] text-[var(--rd-color-on-surface)] border border-[var(--rd-color-outline-variant)]/40 hover:border-[var(--rd-color-outline-variant)] hover:bg-[var(--rd-color-surface-container-highest)] shadow-sm',
      tactical:
        'bg-[var(--rd-color-surface-container-high)]/80 backdrop-blur-md text-[var(--rd-color-on-surface)] border border-[var(--rd-color-outline-variant)]/40 hover:bg-[var(--rd-color-surface-container-highest)] shadow-sm',
      outline:
        'bg-transparent text-[var(--rd-color-on-surface)] border border-[var(--rd-color-outline-variant)] hover:border-[var(--rd-color-primary)] hover:text-[var(--rd-color-primary)] hover:bg-[var(--rd-color-surface-container-low)]',
      ghost:
        'bg-transparent text-[var(--rd-color-on-surface-variant)] hover:text-[var(--rd-color-on-surface)] hover:bg-[var(--rd-color-surface-container-high)] border border-transparent',
    };

    return (
      <motion.button
        ref={ref}
        disabled={disabled || loading}
        whileHover={disabled || loading ? undefined : { scale: 1.02 }}
        whileTap={disabled || loading ? undefined : { scale: 0.98 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
        className={cn(
          'inline-flex items-center justify-center font-medium rounded-lg select-none cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rd-color-primary)] disabled:pointer-events-none disabled:opacity-50 gap-2',
          sizeClasses[size],
          variantClasses[variant] || variantClasses.primary,
          className
        )}
        style={style}
        {...(props as any)}
      >
        {loading ? (
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : (
          leadingIcon
        )}
        <span>{children}</span>
        {!loading && trailingIcon}
      </motion.button>
    );
  }
);

ChamferedButton.displayName = 'ChamferedButton';
