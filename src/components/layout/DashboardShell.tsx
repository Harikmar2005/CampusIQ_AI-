import React, { useEffect, useState } from 'react';
import { LogOut, Menu, Moon, PanelLeftClose, PanelLeftOpen, Sun, X } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { useAuth } from '@/src/context/AuthContext';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface DashboardShellProps {
  roleLabel: string;
  navItems: NavItem[];
  activeNavId: string;
  onSelectNav: (id: string) => void;
  primaryAction?: React.ReactNode;
  children: React.ReactNode;
}

const SIDEBAR_STORAGE_KEY = 'placeprep_sidebar_collapsed';
const THEME_STORAGE_KEY = 'placeprep_theme';

export function DashboardShell({
  roleLabel,
  navItems,
  activeNavId,
  onSelectNav,
  primaryAction,
  children,
}: DashboardShellProps) {
  const { user, college, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
    } catch {
      // Ignore storage errors inside restricted browsing contexts
    }
  }, [collapsed]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors inside restricted browsing contexts
    }
  }, [darkMode]);

  const activeNavLabel = navItems.find((n) => n.id === activeNavId)?.label ?? 'Overview';

  const initials = (user?.fullName ?? 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const renderSidebarContent = (isDesktopCollapsed: boolean, isMobileDrawer: boolean) => (
    <div className="flex h-full flex-col justify-between bg-slate-900 text-slate-100 overflow-hidden">
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Brand Row + Collapse Toggle */}
        <div
          className={cn(
            'flex h-[var(--header-height)] shrink-0 items-center border-b border-slate-800',
            isDesktopCollapsed ? 'justify-center px-2' : 'justify-between px-4',
          )}
        >
          {isDesktopCollapsed ? (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              PP
            </button>
          ) : (
            <span className="font-['Plus_Jakarta_Sans'] text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0">
              PlacePrep AI
            </span>
          )}

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            !isDesktopCollapsed && (
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer shrink-0"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Workspace / Tenant Context */}
        {!isDesktopCollapsed && (
          <div className="shrink-0 border-b border-slate-800 px-4 py-3">
            <p className="truncate text-[11px] font-medium text-indigo-300">{roleLabel}</p>
            <p className="mt-0.5 truncate text-xs font-semibold text-white">
              {college ? college.name : 'Platform Administration'}
            </p>
            {college && (
              <p className="mt-0.5 truncate text-[11px] text-slate-400 tabular-nums">
                {college.code} · {college.city}
              </p>
            )}
          </div>
        )}

        {/* Primary Navigation */}
        <nav
          className={cn(
            'flex-1 overflow-y-auto overflow-x-hidden space-y-1',
            isDesktopCollapsed ? 'p-2' : 'p-2.5',
          )}
          aria-label="Workspace navigation"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeNavId;
            return (
              <button
                key={item.id}
                type="button"
                title={isDesktopCollapsed ? item.label : undefined}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  onSelectNav(item.id);
                  setMobileMenuOpen(false);
                }}
                className={cn(
                  'flex w-full items-center rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer min-h-[40px]',
                  isMobileDrawer && 'min-h-[44px]',
                  isDesktopCollapsed ? 'justify-center px-0' : 'gap-2.5 px-3 text-left',
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!isDesktopCollapsed && <span className="truncate text-[13px]">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer: Expand Toggle (when collapsed) + Account + Sign Out */}
      <div className={cn('shrink-0 border-t border-slate-800', isDesktopCollapsed ? 'p-2' : 'p-3')}>
        {isDesktopCollapsed && !isMobileDrawer && (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="mb-2 flex w-full items-center justify-center rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer min-h-[38px]"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        )}

        {!isDesktopCollapsed && (
          <div className="mb-2.5 flex items-center gap-2.5 px-1">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-indigo-600/90 text-[11px] font-semibold text-white">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-white">{user?.fullName}</p>
              <p className="truncate text-[11px] text-slate-400">{user?.email}</p>
            </div>
          </div>
        )}

        <button
          type="button"
          title={isDesktopCollapsed ? 'Sign out' : undefined}
          aria-label="Sign out"
          onClick={() => void signOut()}
          className={cn(
            'flex w-full items-center rounded-lg border border-slate-700 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer min-h-[36px]',
            isDesktopCollapsed ? 'justify-center px-0' : 'gap-2 px-3',
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!isDesktopCollapsed && <span>Sign out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 overflow-x-clip">
      {/* Desktop Collapsible Sticky Sidebar */}
      <aside
        className="hidden shrink-0 border-r border-slate-200 dark:border-slate-800 transition-[width] duration-200 lg:block"
        style={{
          width: collapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)',
        }}
      >
        <div className="sticky top-0 h-screen">{renderSidebarContent(collapsed, false)}</div>
      </aside>

      {/* Mobile & Tablet Responsive Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[264px] max-w-[85vw]">
            {renderSidebarContent(false, true)}
          </div>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[var(--header-height)] items-center justify-between gap-3 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 px-3 sm:px-5 lg:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setMobileMenuOpen(true)}
              className="h-9 w-9 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </Button>

            <div className="flex min-w-0 items-center gap-1.5 text-sm">
              <span className="hidden truncate text-slate-500 dark:text-slate-400 sm:inline">{roleLabel}</span>
              <span className="hidden text-slate-300 dark:text-slate-600 sm:inline" aria-hidden="true">
                /
              </span>
              <span className="truncate font-semibold text-slate-900 dark:text-slate-100">{activeNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
              title={darkMode ? 'Light mode' : 'Dark mode'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {primaryAction}
            <div
              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-900 dark:bg-indigo-600 text-[11px] font-semibold text-white sm:flex"
              title={user?.fullName || 'Account'}
            >
              {initials}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] min-w-0 flex-1 p-3 sm:p-5 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
