import React from 'react';
import { Flower2, Plus, Search } from 'lucide-react';

interface EmptyProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
  type?: 'default' | 'search' | 'add';
}

export const Empty: React.FC<EmptyProps> = ({
  title = '暂无数据',
  description = '这里还没有任何内容',
  icon,
  action,
  type = 'default',
}) => {
  const defaultIcons = {
    default: <Flower2 className="w-16 h-16 text-gray-300" />,
    search: <Search className="w-16 h-16 text-gray-300" />,
    add: <Plus className="w-16 h-16 text-gray-300" />,
  };

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      <div className="mb-4">{icon || defaultIcons[type]}</div>
      <h3 className="text-lg font-medium text-gray-700 mb-2">{title}</h3>
      <p className="text-gray-500 text-sm mb-6 max-w-xs">{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          {action.label}
        </button>
      )}
    </div>
  );
};

export default Empty;
