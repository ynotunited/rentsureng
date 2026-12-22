'use client';

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { authApi } from './api';
import type { User, AuthState, UserRole } from '@/types';

interface AuthContextType extends AuthState {
  login: (email: string, password: string, rememberMe?: boolean) => Promise<{ success: boolean; error?: string }>;
  signup: (data: { email: string; password: string; name: string; role: UserRole; phone?: string }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  hasRole: (roles: UserRole | UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  });

  const refreshUser = useCallback(async () => {
    try {
      const response = await authApi.me();
      if (response.success && response.data) {
        setState({
          user: response.data.user as User,
          isLoading: false,
          isAuthenticated: true,
        });
      } else {
        setState({ user: null, isLoading: false, isAuthenticated: false });
      }
    } catch {
      setState({ user: null, isLoading: false, isAuthenticated: false });
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string, rememberMe?: boolean) => {
    setState((prev) => ({ ...prev, isLoading: true }));
    try {
      const response = await authApi.login(email, password, rememberMe);
      if (response.success && response.data) {
        setState({
          user: response.data.user as User,
          isLoading: false,
          isAuthenticated: true,
        });
        return { success: true };
      }
      return { success: false, error: response.error || 'Login failed' };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Login failed' };
    }
  };

  const signup = async (data: { email: string; password: string; name: string; role: UserRole; phone?: string }) => {
    setState((prev) => ({ ...prev, isLoading: true }));
    try {
      const response = await authApi.signup(data);
      if (response.success && response.data) {
        setState({
          user: response.data.user as User,
          isLoading: false,
          isAuthenticated: true,
        });
        return { success: true };
      }
      return { success: false, error: response.error || 'Signup failed' };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Signup failed' };
    }
  };

  const logout = async () => {
    setState((prev) => ({ ...prev, isLoading: true }));
    try {
      await authApi.logout();
    } catch {
      // Ignore logout errors
    }
    setState({ user: null, isLoading: false, isAuthenticated: false });
  };

  const hasRole = (roles: UserRole | UserRole[]): boolean => {
    if (!state.user) return false;
    const roleArray = Array.isArray(roles) ? roles : [roles];
    return roleArray.includes(state.user.role);
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        signup,
        logout,
        refreshUser,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function useUser() {
  const { user, isLoading } = useAuth();
  return { user, isLoading };
}

export function useRequireAuth(allowedRoles?: UserRole | UserRole[]) {
  const { user, isLoading, isAuthenticated, hasRole } = useAuth();

  if (isLoading) {
    return { user: null, isLoading: true, isAuthenticated: false, hasAccess: false };
  }

  if (!isAuthenticated || !user) {
    return { user: null, isLoading: false, isAuthenticated: false, hasAccess: false };
  }

  if (allowedRoles && !hasRole(allowedRoles)) {
    return { user, isLoading: false, isAuthenticated: true, hasAccess: false };
  }

  return { user, isLoading: false, isAuthenticated: true, hasAccess: true };
}