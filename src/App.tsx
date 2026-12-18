import React, { useCallback, useEffect, useState } from 'react';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from '@/src/context/AuthContext';
import { LandingPage } from '@/src/pages/LandingPage';
import { LoginPage } from '@/src/pages/LoginPage';
import { RegisterPage } from '@/src/pages/RegisterPage';
import { StudentDashboard } from '@/src/pages/dashboards/StudentDashboard';
import { TrainerDashboard } from '@/src/pages/dashboards/TrainerDashboard';
import { PlacementDashboard } from '@/src/pages/dashboards/PlacementDashboard';
import { AdminDashboard } from '@/src/pages/dashboards/AdminDashboard';
import type { UserRole } from '@/src/types/placeprep';

function roleToPath(role: UserRole): string {
  switch (role) {
    case 'STUDENT':
      return '/student';
    case 'TRAINER':
      return '/trainer';
    case 'PLACEMENT_OFFICER':
      return '/placement';
    case 'SUPER_ADMIN':
      return '/admin';
  }
}

function AppRouter() {
  const { loading, firebaseSignedIn, registered, user } = useAuth();
  const [pathname, setPathname] = useState<string>(() => window.location.pathname || '/');

  const navigate = useCallback((nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setPathname(nextPath);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname || '/');
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Automatic role-based route protection
  useEffect(() => {
    if (loading) return;

    const isProtectedPath =
      pathname === '/dashboard' ||
      pathname === '/student' ||
      pathname === '/trainer' ||
      pathname === '/placement' ||
      pathname === '/admin';

    if (isProtectedPath) {
      if (!firebaseSignedIn) {
        navigate('/login');
        return;
      }
      if (!registered || !user) {
        navigate('/register');
        return;
      }
      const authorizedPath = roleToPath(user.role);
      if (pathname === '/dashboard' || pathname !== authorizedPath) {
        navigate(authorizedPath);
      }
      return;
    }

    if ((pathname === '/login' || pathname === '/register') && firebaseSignedIn && registered && user) {
      navigate(roleToPath(user.role));
    }
  }, [loading, firebaseSignedIn, registered, user, pathname, navigate]);

  if (loading && pathname !== '/') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="space-y-2 text-center">
          <p className="font-['Plus_Jakarta_Sans'] text-lg font-bold text-slate-900">PlacePrep AI</p>
          <p className="text-sm text-slate-500">Verifying workspace session...</p>
        </div>
      </div>
    );
  }

  if (pathname === '/login') {
    return <LoginPage onNavigate={navigate} />;
  }

  if (pathname === '/register') {
    return <RegisterPage onNavigate={navigate} />;
  }

  if (pathname === '/student' && user?.role === 'STUDENT') {
    return <StudentDashboard />;
  }

  if (pathname === '/trainer' && user?.role === 'TRAINER') {
    return <TrainerDashboard />;
  }

  if (pathname === '/placement' && user?.role === 'PLACEMENT_OFFICER') {
    return <PlacementDashboard />;
  }

  if (pathname === '/admin' && user?.role === 'SUPER_ADMIN') {
    return <AdminDashboard />;
  }

  return (
    <LandingPage
      onNavigate={navigate}
      isSignedIn={Boolean(firebaseSignedIn && registered && user)}
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" richColors />
      <AppRouter />
    </AuthProvider>
  );
}
