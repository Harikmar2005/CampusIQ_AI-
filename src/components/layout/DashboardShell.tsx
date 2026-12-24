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

function BrandMark() {
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#398BFF] to-[#35D5F2] shadow-[0_0_16px_rgba(57,139,255,0.38)]">
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 text-[#070D1B]" fill="none" aria-hidden="true">
        <path
          d="M4.5 9.5L12 5L19.5 9.5L12 14L4.5 9.5Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M7.5 11.4V16.1C7.5 16.9 9.5 18.5 12 18.5C14.5 18.5 16.5 16.9 16.5 16.1V11.4"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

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
      return window.localStorage.getItem(THEME_STORAGE_KEY) !== 'light';
    } catch {
      return true;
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
    <div className="flex h-full flex-col justify-between bg-[#0A1020] text-[#F5F7FF] overflow-hidden">
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Brand Row + Collapse Toggle */}
        <div
          className={cn(
            'flex h-[var(--header-height)] shrink-0 items-center border-b border-[rgba(154,170,196,0.14)]',
            isDesktopCollapsed ? 'justify-center px-2' : 'justify-between px-4',
          )}
        >
          {isDesktopCollapsed ? (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-[#111C32] transition-colors cursor-pointer"
            >
              <BrandMark />
            </button>
          ) : (
            <div className="flex min-w-0 items-center gap-2.5">
              <BrandMark />
              <div className="min-w-0">
                <span className="block font-['Plus_Jakarta_Sans'] text-[15px] font-bold tracking-tight text-[#F5F7FF] whitespace-nowrap">
                  CampusIQ <span className="text-[#35D5F2]">AI</span>
                </span>
              </div>
            </div>
          )}

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg p-2 text-[#94A3B8] hover:bg-[#151E35] hover:text-[#F8FAFC] cursor-pointer"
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
                className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#151E35] hover:text-[#F8FAFC] transition-colors cursor-pointer shrink-0"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Workspace / Tenant Context */}
        {!isDesktopCollapsed && (
          <div className="shrink-0 border-b border-[rgba(148,163,184,0.12)] px-4 py-3">
            <p className="truncate text-[11px] font-medium text-[#35C8F4]">{roleLabel}</p>
            <p className="mt-0.5 truncate text-xs font-semibold text-[#F8FAFC]">
              {college ? college.name : 'Platform Administration'}
            </p>
            {college && (
              <p className="mt-0.5 truncate text-[11px] text-[#94A3B8] tabular-nums">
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
                  'relative flex w-full items-center rounded-xl text-sm font-medium transition-all duration-150 whitespace-nowrap cursor-pointer min-h-[40px]',
                  isMobileDrawer && 'min-h-[44px]',
                  isDesktopCollapsed ? 'justify-center px-0' : 'gap-2.5 px-3 text-left',
                  active
                    ? 'bg-gradient-to-r from-[#398BFF]/22 to-[#35D5F2]/8 text-[#F5F7FF] border border-[#398BFF]/35 dash-glow-nav'
                    : 'border border-transparent text-[#9AAAC4] hover:bg-[#111C32] hover:text-[#F5F7FF]',
                )}
              >
                {active && !isDesktopCollapsed && (
                  <span
                    className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-gradient-to-b from-[#35D5F2] to-[#398BFF] shadow-[0_0_10px_rgba(53,213,242,0.65)]"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0 transition-colors',
                    active ? 'text-[#35D5F2]' : 'text-[#9AAAC4]',
                  )}
                />
                {!isDesktopCollapsed && <span className="truncate text-[13px]">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer: Expand Toggle (collapsed) + Theme Toggle + Account + Sign Out */}
      <div
        className={cn(
          'shrink-0 border-t border-[rgba(148,163,184,0.12)] space-y-2',
          isDesktopCollapsed ? 'p-2' : 'p-3',
        )}
      >
        {isDesktopCollapsed && !isMobileDrawer && (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="flex w-full items-center justify-center rounded-lg p-2 text-[#94A3B8] hover:bg-[#151E35] hover:text-[#F8FAFC] transition-colors cursor-pointer min-h-[38px]"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        )}

        <button
          type="button"
          onClick={() => setDarkMode((d) => !d)}
          title={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
          aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
          className={cn(
            'flex w-full items-center rounded-lg border border-[rgba(148,163,184,0.14)] bg-[#10182B] text-xs font-medium text-[#94A3B8] transition-colors hover:border-[#438BFF]/35 hover:text-[#F8FAFC] cursor-pointer min-h-[36px]',
            isDesktopCollapsed ? 'justify-center px-0' : 'justify-between px-3',
          )}
        >
          {isDesktopCollapsed ? (
            darkMode ? (
              <Sun className="h-4 w-4 text-[#F5B85C]" />
            ) : (
              <Moon className="h-4 w-4 text-[#438BFF]" />
            )
          ) : (
            <>
              <span className="flex items-center gap-2">
                {darkMode ? (
                  <Sun className="h-3.5 w-3.5 text-[#F5B85C]" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-[#438BFF]" />
                )}
                <span>{darkMode ? 'Light mode' : 'Dark mode'}</span>
              </span>
              <span className="text-[11px] text-[#94A3B8]/80">{darkMode ? 'On' : 'Off'}</span>
            </>
          )}
        </button>

        {!isDesktopCollapsed && (
          <div className="flex items-center gap-2.5 rounded-xl border border-[rgba(148,163,184,0.12)] bg-[#10182B] p-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#438BFF] to-[#7857FF] text-[11px] font-semibold text-white">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#F8FAFC]">{user?.fullName}</p>
              <p className="truncate text-[11px] text-[#94A3B8]">{user?.email}</p>
            </div>
          </div>
        )}

        <button
          type="button"
          title={isDesktopCollapsed ? 'Sign out' : undefined}
          aria-label="Sign out"
          onClick={() => void signOut()}
          className={cn(
            'flex w-full items-center rounded-lg border border-[rgba(148,163,184,0.16)] text-xs font-medium text-[#94A3B8] transition-colors hover:bg-[#151E35] hover:text-[#F8FAFC] cursor-pointer min-h-[36px]',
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
    <div className="flex min-h-screen w-full bg-slate-50 text-slate-900 dark:bg-[#070D1B] dark:text-[#F5F7FF] overflow-x-clip">
      {/* Desktop Collapsible Sticky Sidebar */}
      <aside
        className="hidden shrink-0 border-r border-slate-200 dark:border-[rgba(154,170,196,0.14)] transition-[width] duration-200 lg:block"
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
            className="fixed inset-0 bg-[#070D1B]/75 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[264px] max-w-[85vw] border-r border-[rgba(154,170,196,0.14)]">
            {renderSidebarContent(false, true)}
          </div>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[var(--header-height)] items-center justify-between gap-3 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-[rgba(154,170,196,0.14)] dark:bg-[#0A1020]/90 px-3 sm:px-5 lg:px-6">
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
              <span className="hidden truncate text-slate-500 dark:text-[#94A3B8] sm:inline">
                {roleLabel}
              </span>
              <span className="hidden text-slate-300 dark:text-slate-600 sm:inline" aria-hidden="true">
                /
              </span>
              <span className="truncate font-semibold text-slate-900 dark:text-[#F8FAFC]">
                {activeNavLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
              title={darkMode ? 'Light mode' : 'Dark mode'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-[rgba(148,163,184,0.18)] dark:bg-[#10182B] dark:text-[#94A3B8] dark:hover:border-[#438BFF]/40 dark:hover:text-[#F8FAFC] transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="h-4 w-4 text-[#F5B85C]" /> : <Moon className="h-4 w-4" />}
            </button>
            {primaryAction}
            <div
              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 dark:bg-gradient-to-br dark:from-[#438BFF] dark:to-[#7857FF] text-[11px] font-semibold text-white sm:flex"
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
