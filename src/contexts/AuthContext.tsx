'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserRole } from '@prisma/client';
import { User, AuthContextType } from '@/types';

const MOCK_TEACHER: User = {
  id: 'mock-teacher-id',
  name: '李老师',
  email: 'teacher@music.com',
  role: UserRole.TEACHER,
  phone: '13800138000',
  avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=teacher',
  createdAt: new Date(),
};

const MOCK_PARENT: User = {
  id: 'mock-parent-id',
  name: '王妈妈',
  email: 'parent@music.com',
  role: UserRole.PARENT,
  phone: '13900139000',
  avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=parent',
  createdAt: new Date(),
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      const savedRole = localStorage.getItem('userRole') as UserRole | null;
      if (savedRole === UserRole.TEACHER) {
        setUser(MOCK_TEACHER);
      } else if (savedRole === UserRole.PARENT) {
        setUser(MOCK_PARENT);
      } else {
        setUser(MOCK_TEACHER);
        localStorage.setItem('userRole', UserRole.TEACHER);
      }
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const switchRole = (role: UserRole) => {
    setIsLoading(true);
    setTimeout(() => {
      if (role === UserRole.TEACHER) {
        setUser(MOCK_TEACHER);
        localStorage.setItem('userRole', UserRole.TEACHER);
      } else {
        setUser(MOCK_PARENT);
        localStorage.setItem('userRole', UserRole.PARENT);
      }
      setIsLoading(false);
    }, 300);
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isTeacher: user?.role === UserRole.TEACHER,
    isParent: user?.role === UserRole.PARENT,
    switchRole,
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
