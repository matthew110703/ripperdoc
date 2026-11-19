'use client';

import React, { useState, useRef, useEffect, useId, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '@ripperdoc-chrome77/utils';
import type { SelectProps } from './Select.types';

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'min-h-[34px] px-3 py-1.5 text-xs gap-2',
  md: 'min-h-[40px] px-3.5 py-2 text-sm gap-2.5',
  lg: 'min-h-[46px] px-4 py-2.5 text-base gap-3',
};

export function Select<T extends string = string>({
  id,
  value,
  options,
  onChange,
  placeholder = 'Select an option',
  ariaLabel,
  ariaLabelledBy,
  disabled = false,
  size = 'md',
  align = 'start',
  fullWidth = false,
  className,
  menuClassName,
}: SelectProps<T>) {
  const generatedId = useId();
  const triggerId = id || `rd-select-${generatedId}`;
  const listboxId = `${triggerId}-listbox`;

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectedIndex = options.findIndex((opt) => opt.value === value);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  const findNextEnabledIndex = useCallback(
    (startIndex: number, step: 1 | -1): number => {
      if (options.length === 0) return -1;
      for (let offset = 0; offset < options.length; offset++) {
        const idx = (startIndex + step * offset + options.length) % options.length;
        if (!options[idx]?.disabled) return idx;
      }
      return -1;
    },
    [options]
  );

  const openMenu = useCallback(() => {
    if (disabled || options.length === 0) return;
    const initial =
      selectedIndex >= 0 && !options[selectedIndex]?.disabled
        ? selectedIndex
        : findNextEnabledIndex(0, 1);
    setActiveIndex(initial);
    setOpen(true);
  }, [disabled, options, selectedIndex, findNextEnabledIndex]);

  const closeMenu = useCallback((restoreFocus = false) => {
    setOpen(false);
    setActiveIndex(-1);
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const commitSelection = useCallback(
    (index: number) => {
      const option = options[index];
      if (!option || option.disabled) return;
      onChange(option.value);
      closeMenu(true);
    },
    [options, onChange, closeMenu]
  );

  useEffect(() => {
    if (!open) return;

    const handleOutside = (event: MouseEvent | TouchEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        closeMenu(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [open, closeMenu]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    optionRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (disabled) return;

    switch (e.key) {
      case 'ArrowDown': {
        e.preventDefault();
        if (!open) {
          openMenu();
        } else {
          const base = activeIndex >= 0 ? activeIndex + 1 : 0;
          setActiveIndex(findNextEnabledIndex(base, 1));
        }
        break;
      }
      case 'ArrowUp': {
        e.preventDefault();
        if (!open) {
          openMenu();
        } else {
          const base = activeIndex >= 0 ? activeIndex - 1 : options.length - 1;
          setActiveIndex(findNextEnabledIndex(base, -1));
        }
        break;
      }
      case 'Home': {
        if (!open) return;
        e.preventDefault();
        setActiveIndex(findNextEnabledIndex(0, 1));
        break;
      }
      case 'End': {
        if (!open) return;
        e.preventDefault();
        setActiveIndex(findNextEnabledIndex(options.length - 1, -1));
        break;
      }
      case 'Enter':
      case ' ': {
        e.preventDefault();
        if (!open) {
          openMenu();
        } else if (activeIndex >= 0) {
          commitSelection(activeIndex);
        } else {
          closeMenu(true);
        }
        break;
      }
      case 'Escape': {
        if (!open) return;
        e.preventDefault();
        closeMenu(true);
        break;
      }
      case 'Tab': {
        if (open) {
          closeMenu(false);
        }
        break;
      }
    }
  };

  const activeDescendantId =
    open && activeIndex >= 0 ? `${triggerId}-option-${activeIndex}` : undefined;

  return (
    <div
      ref={rootRef}
      className={cn('relative inline-block text-left', fullWidth && 'w-full block')}
    >
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={activeDescendantId}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        disabled={disabled}
        onClick={() => (open ? closeMenu(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={cn(
          'inline-flex items-center justify-between bg-[var(--rd-color-surface-container-high)] hover:bg-[var(--rd-color-surface-container-highest)] text-[var(--rd-color-on-surface)] border border-[var(--rd-color-outline-variant)]/50 rounded-xl font-semibold transition-all cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rd-color-focus)] disabled:opacity-50 disabled:pointer-events-none',
          SIZE_CLASSES[size],
          fullWidth && 'w-full',
          open && 'border-[var(--rd-color-primary)] ring-2 ring-[var(--rd-color-primary)]/20',
          className
        )}
      >
        <span className={cn('truncate', !selectedOption && 'text-[var(--rd-color-on-surface-variant)]')}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            'w-4 h-4 shrink-0 text-[var(--rd-color-on-surface-variant)] transition-transform duration-150',
            open && 'rotate-180 text-[var(--rd-color-primary)]'
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            tabIndex={-1}
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            style={{ originY: 0 }}
            onKeyDown={handleKeyDown}
            className={cn(
              'absolute top-full mt-1.5 min-w-full w-max max-w-[280px] z-50 rounded-xl p-1.5 bg-[var(--rd-color-surface-container-lowest)] text-[var(--rd-color-on-surface)] border border-[var(--rd-color-outline-variant)]/50 shadow-xl max-h-64 overflow-y-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden',
              align === 'end' ? 'right-0' : 'left-0',
              menuClassName
            )}
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isHighlighted = idx === activeIndex;

              return (
                <button
                  key={opt.value}
                  ref={(el) => {
                    optionRefs.current[idx] = el;
                  }}
                  id={`${triggerId}-option-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={opt.disabled}
                  onMouseEnter={() => {
                    if (!opt.disabled) setActiveIndex(idx);
                  }}
                  onClick={() => commitSelection(idx)}
                  className={cn(
                    'w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg text-left text-xs sm:text-sm transition-colors cursor-pointer disabled:opacity-45 disabled:pointer-events-none',
                    isSelected
                      ? 'bg-[var(--rd-color-primary)]/12 text-[var(--rd-color-primary)] font-semibold'
                      : 'text-[var(--rd-color-on-surface)]',
                    !isSelected &&
                      isHighlighted &&
                      'bg-[var(--rd-color-surface-container-high)]',
                    isSelected &&
                      isHighlighted &&
                      'bg-[var(--rd-color-primary)]/18'
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate">{opt.label}</div>
                    {opt.description && (
                      <div className="text-[11px] font-normal text-[var(--rd-color-on-surface-variant)] truncate">
                        {opt.description}
                      </div>
                    )}
                  </div>
                  {isSelected && (
                    <Check
                      aria-hidden="true"
                      className="w-3.5 h-3.5 shrink-0 text-[var(--rd-color-primary)]"
                    />
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
