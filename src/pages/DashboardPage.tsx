import React, { useState, useMemo } from 'react';
import {
  FileSpreadsheet,
  Printer,
  Truck,
  AlertTriangle,
  TrendingUp,
  Clock,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import { StatCard } from '~/components/ui/StatCard';
import { StatusBadge } from '~/components/ui/StatusBadge';
import { mockCases, mockPrinters, mockPrintJobs, mockLogistics } from '~/data/mockData';
import { LawCase, CaseStatus } from '~/types';
import { formatCurrency, formatDate } from '~/utils';

const RECENT_CASES: LawCase[] = [...mockCases].sort(
  (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
);

const STATUS_DISTRIBUTION: { status: CaseStatus; count: number; label: string }[] = [
  { status: 'PENDING', count: 45, label: '待处理' },
  { status: 'VALIDATED', count: 128, label: '已校验' },
  { status: 'PRINTING', count: 15, label: '打印中' },
  { status: 'PRINTED', count: 89, label: '已打印' },
  { status: 'SHIPPED', count: 56, label: '已发货' },
  { status: 'DELIVERED', count: 234, label: '已送达' },
  { status: 'ERROR', count: 8, label: '错误' },
];

export default function DashboardPage() {
  const [loading] = useState(false);

  const stats = useMemo(() => {
    const totalCases = mockCases.length;
    const totalPrinters = mockPrinters.length;
    const onlinePrinters = mockPrinters.filter(p => p.status === 'ONLINE' || p.status === 'BUSY').length;
    const totalJobs = mockPrintJobs.length;
    const completedJobs = mockPrintJobs.filter(j => j.status === 'COMPLETED').length;
    const totalLogistics = mockLogistics.length;
    const totalAmount = mockCases.reduce((sum, c) => sum + c.loanAmount, 0);
    
    return {
      totalCases,
      totalPrinters,
      onlinePrinters,
      totalJobs,
      completedJobs,
      totalLogistics,
      totalAmount,
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">数据概览</h1>
          <p className="mt-1 text-sm text-gray-500">
            法务函批量打印中心整体运营数据概览
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="案件总数"
          value={stats.totalCases.toLocaleString()}
          trend="up"
          change="+12%"
          icon={<FileSpreadsheet className="h-6 w-6 text-primary-600" />}
          loading={loading}
        />
        <StatCard
          title="在线打印机"
          value={`${stats.onlinePrinters}/${stats.totalPrinters}`}
          icon={<Printer className="h-6 w-6 text-success-600" />}
          loading={loading}
        />
        <StatCard
          title="物流同步中"
          value={stats.totalLogistics}
          trend="up"
          change="+3"
          icon={<Truck className="h-6 w-6 text-info-600" />}
          loading={loading}
        />
        <StatCard
          title="涉及金额"
          value={formatCurrency(stats.totalAmount)}
          icon={<TrendingUp className="h-6 w-6 text-warning-600" />}
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="card">
            <div className="card-header flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-gray-900">案件状态分布</h3>
                <p className="mt-1 text-sm text-gray-500">当前各状态案件数量统计</p>
              </div>
            </div>
            <div className="card-body">
              <div className="space-y-4">
                {STATUS_DISTRIBUTION.map((item) => (
                  <StatusProgressBar key={item.status} {...item} />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-medium text-gray-900">快速操作</h3>
            </div>
            <div className="card-body space-y-2">
              <QuickActionCard
                title="导入新案件"
                description="从 Excel 文件批量导入案件数据"
                icon={<FileSpreadsheet className="h-5 w-5 text-primary-600" />}
                to="/import"
              />
              <QuickActionCard
                title="查看打印任务"
                description="监控当前打印任务状态"
                icon={<Printer className="h-5 w-5 text-success-600" />}
                to="/monitor"
              />
              <QuickActionCard
                title="物流同步"
                description="查看快递物流轨迹"
                icon={<Truck className="h-5 w-5 text-info-600" />}
                to="/monitor"
              />
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-medium text-gray-900">系统状态</h3>
            </div>
            <div className="card-body space-y-3">
              <SystemStatusItem
                label="数据库连接"
                status="normal"
              />
              <SystemStatusItem
                label="打印机服务"
                status="warning"
                message="1 台打印机异常"
              />
              <SystemStatusItem
                label="物流 API"
                status="normal"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-gray-900">最近案件</h3>
            <p className="mt-1 text-sm text-gray-500">最近导入的案件列表</p>
          </div>
          <button
            onClick={() => window.location.hash = '#/import'}
            className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
          >
            查看全部
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  案件编号
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  债务人
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  贷款金额
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  逾期天数
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  状态
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  创建时间
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {RECENT_CASES.slice(0, 5).map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-6 py-4 font-mono text-sm font-medium text-gray-900">
                    {item.caseNumber}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                    {item.debtorName}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                    {formatCurrency(item.loanAmount)}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                    {item.overdueDays} 天
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <StatusBadge status={item.caseStatus} />
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                    {formatDate(item.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

interface StatusProgressBarProps {
  status: CaseStatus;
  count: number;
  label: string;
}

function StatusProgressBar({ status, count, label }: StatusProgressBarProps) {
  const total = STATUS_DISTRIBUTION.reduce((sum, s) => sum + s.count, 0);
  const percentage = Math.round((count / total) * 100);

  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <StatusBadge status={status} />
          <span className="text-sm text-gray-600">{label}</span>
        </div>
        <span className="text-sm font-medium text-gray-900">
          {count} ({percentage}%)
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-primary-500 transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

interface QuickActionCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  to: string;
}

function QuickActionCard({ title, description, icon, to }: QuickActionCardProps) {
  return (
    <button
      onClick={() => (window.location.hash = `#${to}`)}
      className="w-full flex items-center gap-3 rounded-lg border border-gray-200 p-3 text-left hover:bg-gray-50 transition-colors"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-50">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900">{title}</p>
        <p className="text-xs text-gray-500 truncate">{description}</p>
      </div>
      <ChevronRight className="h-4 w-4 text-gray-400" />
    </button>
  );
}

interface SystemStatusItemProps {
  label: string;
  status: 'normal' | 'warning' | 'error';
  message?: string;
}

function SystemStatusItem({ label, status, message }: SystemStatusItemProps) {
  const statusConfig = {
    normal: { color: 'bg-success-500', label: '正常' },
    warning: { color: 'bg-warning-500', label: '警告' },
    error: { color: 'bg-error-500', label: '异常' },
  };

  const config = statusConfig[status];

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className={cn('h-2 w-2 rounded-full', config.color)} />
        <span className="text-sm text-gray-700">{label}</span>
      </div>
      <span className={cn(
        'text-xs font-medium',
        status === 'normal' ? 'text-success-600' : status === 'warning' ? 'text-warning-600' : 'text-error-600'
      )}>
        {message || config.label}
      </span>
    </div>
  );
}
