'use client';

import { UserRole } from '@prisma/client';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: ReactNode;
  fallback?: ReactNode;
}

export function RoleGuard({ allowedRoles, children, fallback = null }: RoleGuardProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (!user) {
    return <>{fallback}</>;
  }

  if (!allowedRoles.includes(user.role)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

interface TeacherOnlyProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function TeacherOnly({ children, fallback = null }: TeacherOnlyProps) {
  return (
    <RoleGuard allowedRoles={[UserRole.TEACHER]} fallback={fallback}>
      {children}
    </RoleGuard>
  );
}

interface ParentOnlyProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function ParentOnly({ children, fallback = null }: ParentOnlyProps) {
  return (
    <RoleGuard allowedRoles={[UserRole.PARENT]} fallback={fallback}>
      {children}
    </RoleGuard>
  );
}

interface RoleSwitcherProps {
  className?: string;
}

export function RoleSwitcher({ className }: RoleSwitcherProps) {
  const { isTeacher, isParent, switchRole, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className={cn('flex gap-2', className)}>
        <div className="w-24 h-9 bg-gray-200 rounded-lg animate-pulse" />
        <div className="w-24 h-9 bg-gray-200 rounded-lg animate-pulse" />
      </div>
    );
  }

  return (
    <div className={cn('flex gap-1 bg-gray-100 p-1 rounded-lg', className)}>
      <button
        onClick={() => switchRole(UserRole.TEACHER)}
        className={cn(
          'px-4 py-2 text-sm font-medium rounded-md transition-all duration-200',
          isTeacher
            ? 'bg-white text-primary-700 shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
        )}
      >
        老师端
      </button>
      <button
        onClick={() => switchRole(UserRole.PARENT)}
        className={cn(
          'px-4 py-2 text-sm font-medium rounded-md transition-all duration-200',
          isParent
            ? 'bg-white text-primary-700 shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
        )}
      >
        家长端
      </button>
    </div>
  );
}
