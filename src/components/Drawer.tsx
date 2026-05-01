'use client';

import { X } from 'lucide-react';
import { useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  position?: 'right' | 'left' | 'bottom';
}

export default function Drawer({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  position = 'right',
}: DrawerProps) {
  const sizeClasses = {
    right: {
      sm: 'w-80',
      md: 'w-96',
      lg: 'w-[32rem]',
      xl: 'w-[48rem]',
      full: 'w-full',
    },
    left: {
      sm: 'w-80',
      md: 'w-96',
      lg: 'w-[32rem]',
      xl: 'w-[48rem]',
      full: 'w-full',
    },
    bottom: {
      sm: 'h-64',
      md: 'h-80',
      lg: 'h-[32rem]',
      xl: 'h-[48rem]',
      full: 'h-full',
    },
  };

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  const isHorizontal = position === 'right' || position === 'left';
  const isRight = position === 'right';
  const isLeft = position === 'left';
  const isBottom = position === 'bottom';

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity duration-300"
        onClick={onClose}
      />
      <div
        className={cn(
          'fixed bg-white shadow-xl transition-transform duration-300 ease-out',
          sizeClasses[position][size],
          {
            'right-0 top-0 bottom-0 animate-slide-in-right': isRight,
            'left-0 top-0 bottom-0': isLeft,
            'bottom-0 left-0 right-0': isBottom,
          }
        )}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          {title && (
            <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
          )}
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
            aria-label="关闭"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <div className="overflow-y-auto" style={{ height: 'calc(100% - 65px)' }}>
          {children}
        </div>
      </div>
    </div>
  );
}
