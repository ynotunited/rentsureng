'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { useAuth } from '@/lib/auth';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectTrigger, SelectContent, SelectValue, SelectItem } from '@/components/ui/select';
import { useState } from 'react';
import { UserRole } from '@/types';

export default function SignupPage() {
  const { signup } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('RENTER');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const result = await signup({
      email,
      password,
      name,
      role,
      phone,
    });
    
    if (!result.success) {
      setError(result.error || 'Signup failed');
      return;
    }
    
    // Redirect based on role
    if (role === 'LANDLORD') {
      window.location.href = '/app/dashboard/landlord';
    } else if (role === 'AGENT') {
      window.location.href = '/app/dashboard/agent';
    } else {
      window.location.href = '/app/dashboard/renter';
    }
  };

  return (
    <MainLayout title="Sign Up" showSidebar={false}>
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rentsure-blue-deep to-slate-950 p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 px-6">
          <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">Create Account</h2>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-100 text-rose-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-5">
            <Input
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            
            <Input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            
            <div className="space-y-2">
              <p className="text-slate-500 text-sm">Who are you?</p>
              <Select value={role} onValueChange={(value) => setRole(value as UserRole)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="RENTER">I'm a Renter</SelectItem>
                  <SelectItem value="LANDLORD">I'm a Landlord</SelectItem>
                  <SelectItem value="AGENT">I'm an Agent/Broker</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Input
              type="tel"
              placeholder="Phone number (optional)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            
            <Button type="submit">Create Account</Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-slate-500 text-sm">
              Already have an account?
              <a href="/login" className="text-rentsure-blue font-medium hover:underline">
                Log In
              </a>
            </p>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}