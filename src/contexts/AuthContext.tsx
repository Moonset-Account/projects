'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserRole } from '@prisma/client';
import type { User } from '@/types';
import { mockUsers } from '@/lib/mockData';

interface AuthContextType {
  user: User | null;
  userRole: UserRole;
  isAuthenticated: boolean;
  isManager: boolean;
  isAdmin: boolean;
  login: (role: UserRole) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
  defaultRole?: UserRole;
}

export function AuthProvider({ children, defaultRole = UserRole.USER }: AuthProviderProps) {
  const [userRole, setUserRole] = useState<UserRole>(defaultRole);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const foundUser = mockUsers.find(u => u.role === userRole) || null;
    setUser(foundUser);
  }, [userRole]);

  const login = (role: UserRole) => {
    setUserRole(role);
  };

  const logout = () => {
    setUser(null);
    setUserRole(UserRole.USER);
  };

  const value: AuthContextType = {
    user,
    userRole,
    isAuthenticated: !!user,
    isManager: userRole === UserRole.MANAGER || userRole === UserRole.ADMIN,
    isAdmin: userRole === UserRole.ADMIN,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
  fallback?: React.ReactNode;
}

export function RoleGuard({ children, allowedRoles, fallback = null }: RoleGuardProps) {
  const { userRole } = useAuth();

  if (!allowedRoles.includes(userRole)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
