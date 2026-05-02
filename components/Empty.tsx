import { Package, Search, ClipboardList, Plus, Inbox } from 'lucide-react';
import Link from 'next/link';

interface EmptyProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
  type?: 'tickets' | 'inspections' | 'search' | 'data';
}

const iconMap = {
  tickets: <Package className="w-16 h-16 text-gray-300" />,
  inspections: <ClipboardList className="w-16 h-16 text-gray-300" />,
  search: <Search className="w-16 h-16 text-gray-300" />,
  data: <Inbox className="w-16 h-16 text-gray-300" />,
};

export default function Empty({ 
  title = '暂无数据',
  description = '当前没有任何数据记录',
  icon,
  action,
  type = 'data'
}: EmptyProps) {
  const displayIcon = icon || iconMap[type];

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 bg-white rounded-xl border border-gray-100">
      <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
        {displayIcon}
      </div>
      
      <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
      <p className="text-gray-500 text-center max-w-sm mb-6">{description}</p>
      
      {action && (
        action.href ? (
          <Link
            href={action.href}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            {action.label}
          </Link>
        ) : (
          <button
            onClick={action.onClick}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            {action.label}
          </button>
        )
      )}
    </div>
  );
}

export function EmptyTickets({ onCreateClick }: { onCreateClick?: () => void }) {
  return (
    <Empty
      type="tickets"
      title="暂无退货工单"
      description="目前系统中没有任何退货工单记录。创建您的第一个工单开始处理退货流程。"
      action={{
        label: '创建工单',
        onClick: onCreateClick,
      }}
    />
  );
}

export function EmptyInspections() {
  return (
    <Empty
      type="inspections"
      title="暂无质检记录"
      description="目前系统中没有任何质检记录。等待退货商品到达仓库后进行质检。"
    />
  );
}

export function EmptySearchResults({ query }: { query: string }) {
  return (
    <Empty
      type="search"
      title="未找到匹配结果"
      description={`没有找到与 "${query}" 相关的记录。请尝试使用其他关键词搜索。`}
    />
  );
}

export function EmptyDashboardData() {
  return (
    <Empty
      type="data"
      title="暂无看板数据"
      description="系统中暂无足够的数据来生成看板统计。开始创建工单并进行质检以查看数据统计。"
    />
  );
}
