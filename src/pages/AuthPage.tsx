import { useState } from 'react';
import type { FormEvent, ChangeEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { login as apiLogin, register as apiRegister } from '../api/auth';
import { useAuth } from '../hooks/useAuth';

interface LocationState {
  from?: string;
}

function extractFieldErrors(err: unknown): Record<string, string> {
  if (!isAxiosError(err)) return {};
  const data = err.response?.data as Record<string, unknown> | undefined;
  if (!data) return {};
  const errors = data.errors ?? data.fieldErrors ?? data.details;
  if (typeof errors === 'object' && errors !== null && !Array.isArray(errors)) {
    const result: Record<string, string> = {};
    for (const [k, v] of Object.entries(errors as Record<string, unknown>)) {
      result[k] = Array.isArray(v) ? String(v[0]) : String(v);
    }
    return result;
  }
  if (typeof data.message === 'string') {
    return { _general: data.message };
  }
  return {};
}

export function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as LocationState | null)?.from ?? '/';

  const loginMutation = useMutation({
    mutationFn: () => apiLogin({ email, password }),
    onSuccess: (token) => {
      login(token);
      navigate(from, { replace: true });
    },
    onError: (err: unknown) => {
      setFieldErrors(extractFieldErrors(err));
    },
  });

  const registerMutation = useMutation({
    mutationFn: () => apiRegister({ email, password, name: name || undefined }),
    onSuccess: async () => {
      // Auto-login after register
      const token = await apiLogin({ email, password });
      login(token);
      navigate(from, { replace: true });
    },
    onError: (err: unknown) => {
      setFieldErrors(extractFieldErrors(err));
    },
  });

  const isPending = loginMutation.isPending || registerMutation.isPending;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    if (mode === 'login') {
      loginMutation.mutate();
    } else {
      registerMutation.mutate();
    }
  };

  const switchMode = (newMode: 'login' | 'register') => {
    setMode(newMode);
    setFieldErrors({});
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8">
          <h1 className="text-2xl font-bold text-white mb-6">
            {mode === 'login' ? 'Welcome back' : 'Create account'}
          </h1>

          <div className="flex mb-6 bg-zinc-800 rounded-lg p-1">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${
                mode === 'login' ? 'bg-zinc-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${
                mode === 'register' ? 'bg-zinc-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Register
            </button>
          </div>

          {fieldErrors._general && (
            <p className="text-red-400 text-sm mb-4 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {fieldErrors._general}
            </p>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === 'register' && (
              <div>
                <label className="block text-sm text-zinc-400 mb-1" htmlFor="name">
                  Name (optional)
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                  placeholder="Your name"
                  autoComplete="name"
                />
                {fieldErrors.name && (
                  <p className="text-red-400 text-xs mt-1">{fieldErrors.name}</p>
                )}
              </div>
            )}

            <div>
              <label className="block text-sm text-zinc-400 mb-1" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                required
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="you@example.com"
                autoComplete="email"
              />
              {fieldErrors.email && (
                <p className="text-red-400 text-xs mt-1">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-1" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                required
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="••••••••"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              {fieldErrors.password && (
                <p className="text-red-400 text-xs mt-1">{fieldErrors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isPending}
              className={`w-full py-2.5 rounded-lg font-semibold text-sm transition-colors mt-2 ${
                isPending
                  ? 'bg-indigo-700 text-indigo-300 cursor-wait'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer'
              }`}
            >
              {isPending
                ? mode === 'login'
                  ? 'Logging in...'
                  : 'Creating account...'
                : mode === 'login'
                  ? 'Login'
                  : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
