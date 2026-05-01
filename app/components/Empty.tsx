export function EmptyState({
  title = "暂无数据",
  description = "还没有任何数据，请稍后再试",
  action,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
        <svg
          className="w-12 h-12 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 text-center max-w-sm mb-6">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
}

export function EmptyComments() {
  return (
    <EmptyState
      title="暂无评论"
      description="当前筛选条件下没有找到评论，请尝试调整筛选条件"
    />
  );
}

export function EmptyRiskWords() {
  return (
    <EmptyState
      title="暂无风险词"
      description="请添加风险词来开始监控评论内容"
    />
  );
}

export function EmptyAlerts() {
  return (
    <EmptyState
      title="暂无告警"
      description="系统还没有检测到任何风险内容"
    />
  );
}
