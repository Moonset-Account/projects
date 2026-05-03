import React from 'react';

export type Perspective = 'team' | 'client';

interface PerspectiveToggleProps {
  perspective: Perspective;
  onPerspectiveChange: (perspective: Perspective) => void;
}

export const PerspectiveToggle: React.FC<PerspectiveToggleProps> = ({ 
  perspective, 
  onPerspectiveChange 
}) => {
  return (
    <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
      <button
        onClick={() => onPerspectiveChange('team')}
        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
          perspective === 'team' 
            ? 'bg-white shadow text-rose-600' 
            : 'text-gray-600 hover:text-gray-800'
        }`}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
        团队视角
      </button>
      <button
        onClick={() => onPerspectiveChange('client')}
        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
          perspective === 'client' 
            ? 'bg-white shadow text-rose-600' 
            : 'text-gray-600 hover:text-gray-800'
        }`}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        客户视角
      </button>
    </div>
  );
};
