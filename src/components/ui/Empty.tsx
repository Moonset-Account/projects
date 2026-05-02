import { Package, Calendar, FileText, Camera, AlertCircle } from 'lucide-react';
import { cn } from '@/utils';

type EmptyType = 'calendar' | 'orders' | 'deliverables' | 'packages' | 'general';

interface EmptyProps {
  type?: EmptyType;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

const emptyConfig: Record<EmptyType, { icon: typeof Calendar; title: string; description: string }> = {
  calendar: {
    icon: Calendar,
    title: '暂无档期',
    description: '该日期还没有安排拍摄任务',
  },
  orders: {
    icon: FileText,
    title: '暂无订单',
    description: '还没有创建任何订单，点击上方按钮开始创建',
  },
  deliverables: {
    icon: Package,
    title: '暂无交付物',
    description: '该订单还没有上传任何交付文件',
  },
  packages: {
    icon: Camera,
    title: '暂无套餐',
    description: '还没有创建任何摄影套餐',
  },
  general: {
    icon: AlertCircle,
    title: '暂无数据',
    description: '这里还没有任何内容',
  },
};

export function Empty({
  type = 'general',
  title,
  description,
  action,
  className,
}: EmptyProps) {
  const config = emptyConfig[type];
  const Icon = config.icon;

  return (
    <div className={cn('flex flex-col items-center justify-center py-12 px-4', className)}>
      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-1">
        {title || config.title}
      </h3>
      <p className="text-sm text-gray-500 text-center max-w-xs mb-4">
        {description || config.description}
      </p>
      {action}
    </div>
  );
}
