import { Box, Search, FileText, Calendar, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

type EmptyType = 'default' | 'search' | 'exercises' | 'logs' | 'templates';

interface EmptyStateProps {
  type?: EmptyType;
  title?: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

const emptyConfig: Record<EmptyType, { icon: React.ElementType; title: string; description: string }> = {
  default: {
    icon: Box,
    title: '暂无数据',
    description: '这里还没有任何内容，开始添加吧！',
  },
  search: {
    icon: Search,
    title: '未找到结果',
    description: '尝试调整搜索关键词或筛选条件',
  },
  exercises: {
    icon: Box,
    title: '暂无动作',
    description: '开始添加训练动作到您的动作库',
  },
  logs: {
    icon: Calendar,
    title: '暂无训练记录',
    description: '开始记录您的训练，追踪进步历程',
  },
  templates: {
    icon: FileText,
    title: '暂无训练计划',
    description: '创建您的第一个训练计划模板',
  },
};

export function EmptyState({
  type = 'default',
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  const config = emptyConfig[type];
  const Icon = config.icon;

  return (
    <div className={cn(
      'flex flex-col items-center justify-center p-8 text-center',
      className
    )}>
      <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-slate-500" />
      </div>
      <h3 className="text-slate-200 font-medium mb-2">
        {title || config.title}
      </h3>
      <p className="text-slate-500 text-sm mb-4 max-w-xs">
        {description || config.description}
      </p>
      {action && (
        <button
          onClick={action.onClick}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          {action.label}
        </button>
      )}
    </div>
  );
}
