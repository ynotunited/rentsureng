'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/avatar';

interface MainLayoutProps {
  children: React.ReactNode;
  title?: string;
  showSidebar?: boolean;
  user?: {
    name: string;
    avatar?: string;
    role: string;
  };
  onLogout?: () => void;
}

export const MainLayout = ({
  children,
  title,
  showSidebar = true,
  user,
}: MainLayoutProps) => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-background py-3 px-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo/Title */}
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-slate-900">
              {title || 'RentSure'}
            </h1>
          </div>

          {/* Auth area */}
          {showSidebar ? (
            <>
              {user ? (
                <div className="flex items-center gap-3">
                  <Avatar
                    src={user.avatar}
                    alt={user.name}
                    size="sm"
                    className="hidden sm:block"
                  />
                  <span className="text-sm text-slate-500">{user.name}</span>
                  <ChevronDownIcon className="h-4 w-4 text-slate-400" />
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <a href="/login" className="text-sm text-slate-600 hover:text-rentsure-blue transition-colors">
                    Login
                  </a>
                  <a href="/signup" className="text-sm text-rentsure-blue hover:underline">
                    Sign Up
                  </a>
                </div>
              )}
            </>
          ) : null}
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto p-4 md:p-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-4 px-4 text-xs text-slate-500 bg-white/50">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-2">
            <span>2026 RentSure. All rights reserved.</span>
            <div className="flex gap-4">
              <a href="/policies" className="hover:text-slate-300 transition-colors">Terms</a>
              <a href="/policies" className="hover:text-slate-300 transition-colors">Privacy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

const ChevronDownIcon = React.forwardRef<SVGSVGElement, React.SVGProps<SVGSVGElement>>(
  ({ className, ...props }, ref) => (
    <svg
      ref={ref}
      className={cn('h-4 w-4', className)}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      {...props}
    >
      <path
        className="stroke-current stroke-width-2"
        d="M6 9l6 6 6-6"
      />
    </svg>
  )
);
ChevronDownIcon.displayName = 'ChevronDownIcon';