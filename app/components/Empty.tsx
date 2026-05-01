import { Link } from '@remix-run/react';

export function Empty({ 
  title = '暂无数据', 
  description = '目前没有相关数据',
  action,
  icon
}: { 
  title?: string; 
  description?: string;
  action?: { label: string; to: string };
  icon?: React.ReactNode;
}) {
  return (
    <div className="text-center py-16 px-4">
      {icon || (
        <div className="mx-auto w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
        </div>
      )}
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 text-sm mb-6">{description}</p>
      {action && (
        <Link 
          to={action.to}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function NoResults({ searchTerm }: { searchTerm?: string }) {
  return (
    <div className="text-center py-12 px-4">
      <div className="mx-auto w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-4">
        <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      <h3 className="text-base font-medium text-gray-900 mb-1">未找到匹配的结果</h3>
      {searchTerm && (
        <p className="text-gray-500 text-sm">
          没有找到与 "{searchTerm}" 相关的内容
        </p>
      )}
    </div>
  );
}
