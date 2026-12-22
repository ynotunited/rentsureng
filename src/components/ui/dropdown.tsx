'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { ChevronDownIcon, ChevronUpIcon } from '@/components/ui/icons';

interface DropdownProps {
  trigger: React.ReactNode;
  content: React.ReactNode;
  align?: 'left' | 'right';
  side?: 'top' | 'bottom';
  sideOffset?: number;
}

export function Dropdown({
  trigger,
  content,
  align = 'right',
  side = 'bottom',
  sideOffset = 4,
}: DropdownProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node) &&
        contentRef.current &&
        !contentRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  React.useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen]);

  return (
    <div className="relative inline-block">
      <div ref={triggerRef}>{trigger}</div>
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div
            ref={contentRef}
            className={cn(
              'fixed z-50 min-w-[180px] max-w-[320px] rounded-xl border border-slate-200 bg-white p-1 shadow-lg',
              'animate-in fade-in-0 zoom-in-95 duration-150',
              'data-[side=bottom]:slide-in-from-top-2',
              'data-[side=top]:slide-in-from-bottom-2',
              align === 'right' ? 'right-0' : 'left-0',
              side === 'bottom' ? 'top-full' : 'bottom-full',
              `mt-${sideOffset}`
            )}
            role="menu"
            data-side={side}
          >
            {content}
          </div>
        </>
      )}
    </div>
  );
}

interface DropdownMenuProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
}

export const DropdownMenu = React.forwardRef<HTMLDivElement, DropdownMenuProps>(
  ({ className, label, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('rounded-lg', className)}
      role="menu"
      aria-label={label}
      {...props}
    >
      {children}
    </div>
  )
);
DropdownMenu.displayName = 'DropdownMenu';

interface DropdownItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode;
  shortcut?: string;
  destructive?: boolean;
  disabled?: boolean;
}

export const DropdownItem = React.forwardRef<HTMLButtonElement, DropdownItemProps>(
  ({ className, icon, shortcut, destructive, disabled, children, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors',
        'hover:bg-slate-100 focus:outline-none focus:bg-slate-100',
        'disabled:pointer-events-none disabled:opacity-50',
        destructive ? 'text-rose-600 hover:bg-rose-50' : 'text-slate-700',
        className
      )}
      disabled={disabled}
      role="menuitem"
      {...props}
    >
      {icon && <span className="flex h-4 w-4 shrink-0">{icon}</span>}
      <span className="flex-1 truncate">{children}</span>
      {shortcut && (
        <span className="text-xs text-slate-400 font-mono">{shortcut}</span>
      )}
    </button>
  )
);
DropdownItem.displayName = 'DropdownItem';

export const DropdownSeparator = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('h-px bg-slate-200 my-1', className)}
      role="separator"
      {...props}
    />
  )
);
DropdownSeparator.displayName = 'DropdownSeparator';

export const DropdownLabel = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider', className)}
      {...props}
    />
  )
);
DropdownLabel.displayName = 'DropdownLabel';

interface DropdownTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export function DropdownTrigger({ children, className, ...props }: DropdownTriggerProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <button
      type="button"
      className={cn(
        'inline-flex items-center gap-1.5',
        className
      )}
      onClick={() => setIsOpen(!isOpen)}
      aria-expanded={isOpen}
      aria-haspopup="menu"
      {...props}
    >
      {children}
      {isOpen ? <ChevronUpIcon className="h-4 w-4" /> : <ChevronDownIcon className="h-4 w-4" />}
    </button>
  );
}