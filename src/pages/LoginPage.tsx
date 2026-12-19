import React from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { useAuth } from '@/src/context/AuthContext';

interface LoginPageProps {
  onNavigate: (path: string) => void;
}

export function LoginPage({ onNavigate }: LoginPageProps) {
  const { signIn, loading, error, firebaseSignedIn, registered } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-15 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="font-['Plus_Jakarta_Sans'] text-lg font-bold tracking-tight text-slate-900 cursor-pointer whitespace-nowrap"
          >
            PlacePrep AI
          </button>
          <Button type="button" variant="ghost" size="sm" onClick={() => onNavigate('/')} className="shrink-0 whitespace-nowrap">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center px-3 py-6 sm:px-6 sm:py-8">
        <div className="w-full max-w-md space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Sign in to PlacePrep AI</CardTitle>
              <CardDescription>
                Authenticate with your institutional or personal Google account via Firebase
                Authentication.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              {firebaseSignedIn && !registered && (
                <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-3 text-sm text-indigo-900">
                  Your Google identity is verified. Complete your college & role registration to
                  enter your workspace.
                  <div className="mt-3">
                    <Button type="button" size="sm" onClick={() => onNavigate('/register')}>
                      Complete Registration
                    </Button>
                  </div>
                </div>
              )}

              <Button
                type="button"
                variant="navy"
                size="lg"
                className="w-full"
                disabled={loading}
                onClick={() => void signIn()}
              >
                {loading ? 'Verifying session...' : 'Continue with Google'}
              </Button>

              <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                <span>
                  Tokens are verified cryptographically on the PlacePrep server. Cross-college
                  access and unauthorized role escalation are blocked automatically.
                </span>
              </div>

              <div className="border-t border-slate-200 pt-4 text-center text-sm text-slate-600">
                New to PlacePrep AI?{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('/register')}
                  className="font-medium text-indigo-600 hover:text-indigo-700 hover:underline cursor-pointer"
                >
                  Register your campus profile
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
