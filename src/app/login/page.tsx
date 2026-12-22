'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { useAuth } from '@/lib/auth';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

export default function LoginPage() {
  const { login, hasRole } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const result = await login(email, password);
    if (!result.success) {
      setError(result.error || 'Login failed');
      setIsLoading(false);
      return;
    }

    // Redirect based on role
    if (hasRole('ADMIN')) {
      window.location.href = '/app/dashboard/admin';
    } else if (hasRole('LANDLORD')) {
      window.location.href = '/app/dashboard/landlord';
    } else if (hasRole('AGENT')) {
      window.location.href = '/app/dashboard/agent';
    } else {
      window.location.href = '/app/dashboard/renter';
    }
  };

  return (
    <MainLayout title="Login" showSidebar={false}>
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rentsure-blue-deep to-slate-950 p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 px-6">
          <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">Welcome Back</h2>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-100 text-rose-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Button type="submit" isLoading={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-slate-500 text-sm">
              Don't have an account?
              <a href="/signup" className="text-rentsure-blue font-medium hover:underline">
                Sign Up
              </a>
            </p>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}