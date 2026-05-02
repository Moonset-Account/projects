import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Printer,
  RefreshCw,
  Play,
  Pause,
  XCircle,
  TrendingUp,
  Package,
  Truck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Eye,
  ChevronDown,
  ChevronUp,
  MapPin,
  Send,
  RotateCcw
} from 'lucide-react';
import { StatCard } from '~/components/ui/StatCard';
import { StatusBadge } from '~/components/ui/StatusBadge';
import { LoadingState } from '~/components/ui/LoadingState';
import { EmptyState, EmptyDataTable } from '~/components/ui/EmptyState';
import { ErrorState, Alert } from '~/components/ui/ErrorState';
import { Printer as PrinterType, PrintJob, Logistics, PrintJobStatus } from '~/types';
import { mockPrinters, mockPrintJobs, mockLogistics } from '~/data/mockData';
import { cn, formatCurrency, formatDateTime } from '~/utils';

type TabType = 'printers' | 'jobs' | 'logistics';

export default function MonitorPage() {
  const [activeTab, setActiveTab] = useState<TabType>('printers');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [printers, setPrinters] = useState<PrinterType[]>(mockPrinters);
  const [printJobs, setPrintJobs] = useState<PrintJob[]>(mockPrintJobs);
  const [logistics, setLogistics] = useState<Logistics[]>(mockLogistics);
  const [expandedJob, setExpandedJob] = useState<string | null>(null);
  const [expandedLogistics, setExpandedLogistics] = useState<string | null>(null);

  const handleRetryJob = useCallback((jobId: string) => {
    setPrintJobs(prev =>
      prev.map(job =>
        job.id === jobId
          ? { ...job, status: 'RETRYING' as PrintJobStatus, retryCount: job.retryCount + 1 }
          : job
      )
    );
    
    setTimeout(() => {
      setPrintJobs(prev =>
        prev.map(job =>
          job.id === jobId
            ? { ...job, status: 'PRINTING' as PrintJobStatus, printedPages: 30 }
            : job
        )
      );
    }, 2000);
  }, []);

  const handleRefresh = useCallback(() => {
    setLoading(true);
    setError(null);
    
    setTimeout(() => {
      setPrinters(prev =>
        prev.map(p => {
          if (p.status === 'ERROR') return p;
          if (p.status === 'BUSY' && Math.random() > 0.5) {
            return { ...p, status: 'ONLINE' as const, paperRemaining: Math.max(0, (p.paperRemaining || 500) - 50) };
          }
          return p;
        })
      );
      setLoading(false);
    }, 1000);
  }, []);

  const stats = useMemo(() => {
    const totalPrinters = printers.length;
    const onlinePrinters = printers.filter(p => p.status === 'ONLINE').length;
    const busyPrinters = printers.filter(p => p.status === 'BUSY').length;
    const errorPrinters = printers.filter(p => p.status === 'ERROR').length;
    
    const totalJobs = printJobs.length;
    const completedJobs = printJobs.filter(j => j.status === 'COMPLETED').length;
    const pendingJobs = printJobs.filter(j => j.status === 'PENDING').length;
    const failedJobs = printJobs.filter(j => j.status === 'FAILED').length;
    
    const totalPages = printJobs.reduce((sum, j) => sum + j.totalPages, 0);
    const printedPages = printJobs.reduce((sum, j) => sum + j.printedPages, 0);
    
    const totalLogistics = logistics.length;
    const deliveredLogistics = logistics.filter(l => l.status === '已签收').length;
    
    return {
      totalPrinters,
      onlinePrinters,
      busyPrinters,
      errorPrinters,
      totalJobs,
      completedJobs,
      pendingJobs,
      failedJobs,
      totalPages,
      printedPages,
      totalLogistics,
      deliveredLogistics,
    };
  }, [printers, printJobs, logistics]);

  const tabs = [
    { key: 'printers' as TabType, label: '打印机状态', badge: stats.busyPrinters },
    { key: 'jobs' as TabType, label: '打印任务', badge: stats.pendingJobs + (stats.failedJobs > 0 ? stats.failedJobs : 0) },
    { key: 'logistics' as TabType, label: '物流同步', badge: 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">打印监控看板</h1>
          <p className="mt-1 text-sm text-gray-500">
            监控打印机状态、打印任务队列和物流信息同步
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="btn-secondary flex items-center gap-2"
        >
          <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
          刷新状态
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="在线打印机"
          value={`${stats.onlinePrinters}/${stats.totalPrinters}`}
          trend="up"
          change="+2"
          icon={<Printer className="h-6 w-6 text-primary-600" />}
          loading={loading}
        />
        <StatCard
          title="待打印任务"
          value={stats.pendingJobs}
          icon={<Clock className="h-6 w-6 text-warning-600" />}
          loading={loading}
        />
        <StatCard
          title="今日已打印"
          value={stats.printedPages.toLocaleString()}
          trend="up"
          change="+15%"
          icon={<CheckCircle2 className="h-6 w-6 text-success-600" />}
          loading={loading}
        />
        <StatCard
          title="物流同步中"
          value={stats.totalLogistics - stats.deliveredLogistics}
          icon={<Truck className="h-6 w-6 text-info-600" />}
          loading={loading}
        />
      </div>

      {error && (
        <Alert
          type="error"
          title="加载失败"
          message={error}
          dismissible
          onDismiss={() => setError(null)}
        />
      )}

      <div className="card">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'flex items-center gap-2 border-b-2 py-4 text-sm font-medium transition-colors',
                  activeTab === tab.key
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                )}
              >
                {tab.label}
                {tab.badge > 0 && (
                  <span className="inline-flex items-center justify-center rounded-full bg-error-500 px-2 py-0.5 text-xs font-medium text-white">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {loading && <LoadingState message="加载中..." />}
          
          {!loading && activeTab === 'printers' && (
            <PrintersTab printers={printers} onRefresh={handleRefresh} />
          )}
          
          {!loading && activeTab === 'jobs' && (
            <PrintJobsTab
              jobs={printJobs}
              expandedJob={expandedJob}
              onToggleExpand={setExpandedJob}
              onRetry={handleRetryJob}
            />
          )}
          
          {!loading && activeTab === 'logistics' && (
            <LogisticsTab
              logistics={logistics}
              expandedId={expandedLogistics}
              onToggleExpand={setExpandedLogistics}
            />
          )}
        </div>
      </div>
    </div>
  );
}

interface PrintersTabProps {
  printers: PrinterType[];
  onRefresh: () => void;
}

function PrintersTab({ printers, onRefresh }: PrintersTabProps) {
  if (printers.length === 0) {
    return (
      <EmptyState
        title="暂无打印机"
        description="请先添加打印机设备"
        icon={<Printer className="h-12 w-12 text-gray-400" />}
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {printers.map(printer => (
        <PrinterCard key={printer.id} printer={printer} />
      ))}
    </div>
  );
}

interface PrinterCardProps {
  printer: PrinterType;
}

function PrinterCard({ printer }: PrinterCardProps) {
  const statusConfig = {
    ONLINE: { color: 'text-success-600', bg: 'bg-success-50', dot: 'bg-success-500' },
    BUSY: { color: 'text-warning-600', bg: 'bg-warning-50', dot: 'bg-warning-500' },
    OFFLINE: { color: 'text-gray-500', bg: 'bg-gray-50', dot: 'bg-gray-400' },
    ERROR: { color: 'text-error-600', bg: 'bg-error-50', dot: 'bg-error-500' },
  };

  const config = statusConfig[printer.status];
  const paperPercentage = printer.paperRemaining && printer.paperCapacity
    ? Math.round((printer.paperRemaining / printer.paperCapacity) * 100)
    : 0;

  return (
    <div className={cn('rounded-lg border p-4', config.bg)}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={cn('rounded-lg p-2', config.bg)}>
            <Printer className={cn('h-6 w-6', config.color)} />
          </div>
          <div>
            <h3 className="font-medium text-gray-900">{printer.name}</h3>
            {printer.model && (
              <p className="text-xs text-gray-500">{printer.model}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn('h-2 w-2 rounded-full', config.dot)} />
          <StatusBadge status={printer.status} />
        </div>
      </div>

      {printer.errorMessage && (
        <div className="mt-3 rounded-md bg-error-100 p-2">
          <p className="flex items-center gap-2 text-xs text-error-700">
            <AlertTriangle className="h-4 w-4" />
            {printer.errorMessage}
          </p>
        </div>
      )}

      <div className="mt-4 space-y-3">
        {printer.ipAddress && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">IP 地址</span>
            <span className="font-mono text-gray-700">{printer.ipAddress}</span>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">纸张剩余</span>
            <span className="text-gray-700">
              {printer.paperRemaining} / {printer.paperCapacity} 张
              <span className="ml-2 text-gray-500">({paperPercentage}%)</span>
            </span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-gray-200">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-500',
                paperPercentage > 30 ? 'bg-success-500' : paperPercentage > 10 ? 'bg-warning-500' : 'bg-error-500'
              )}
              style={{ width: `${paperPercentage}%` }}
            />
          </div>
        </div>

        {printer.lastPrintTime && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">最后打印</span>
            <span className="text-gray-700">{formatDateTime(printer.lastPrintTime)}</span>
          </div>
        )}
      </div>
    </div>
  );
}

interface PrintJobsTabProps {
  jobs: PrintJob[];
  expandedJob: string | null;
  onToggleExpand: (id: string | null) => void;
  onRetry: (id: string) => void;
}

function PrintJobsTab({ jobs, expandedJob, onToggleExpand, onRetry }: PrintJobsTabProps) {
  if (jobs.length === 0) {
    return (
      <EmptyDataTable message="暂无打印任务，去导入页面添加任务" />
    );
  }

  const sortedJobs = [...jobs].sort((a, b) => {
    const priority = { PENDING: 0, PRINTING: 1, RETRYING: 2, FAILED: 3, COMPLETED: 4 };
    return priority[a.status] - priority[b.status];
  });

  return (
    <div className="space-y-4">
      {sortedJobs.map(job => (
        <PrintJobCard
          key={job.id}
          job={job}
          isExpanded={expandedJob === job.id}
          onToggleExpand={() => onToggleExpand(expandedJob === job.id ? null : job.id)}
          onRetry={() => onRetry(job.id)}
        />
      ))}
    </div>
  );
}

interface PrintJobCardProps {
  job: PrintJob;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onRetry: () => void;
}

function PrintJobCard({ job, isExpanded, onToggleExpand, onRetry }: PrintJobCardProps) {
  const progress = job.totalPages > 0 ? (job.printedPages / job.totalPages) * 100 : 0;
  
  const statusConfig = {
    PENDING: { icon: Clock, color: 'text-gray-500', label: '等待中' },
    PRINTING: { icon: Printer, color: 'text-primary-600', label: '打印中' },
    COMPLETED: { icon: CheckCircle2, color: 'text-success-600', label: '已完成' },
    FAILED: { icon: XCircle, color: 'text-error-600', label: '失败' },
    RETRYING: { icon: RotateCcw, color: 'text-warning-600', label: '重试中' },
  };

  const config = statusConfig[job.status];
  const StatusIcon = config.icon;

  return (
    <div className="rounded-lg border border-gray-200 bg-white">
      <div
        className="flex cursor-pointer items-center justify-between p-4"
        onClick={onToggleExpand}
      >
        <div className="flex items-center gap-4">
          <div className={cn('rounded-lg p-2 bg-gray-50', config.color)}>
            <StatusIcon className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-medium text-gray-900">
              {job.batchName || `打印任务 ${job.id.slice(-6)}`}
            </h4>
            <div className="mt-1 flex items-center gap-4 text-xs text-gray-500">
              <span>创建时间: {formatDateTime(job.createdAt)}</span>
              {job.retryCount > 0 && (
                <span className="text-warning-600">重试次数: {job.retryCount}</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="flex items-center gap-2">
              <StatusBadge status={job.status} />
            </div>
            <p className="mt-1 text-xs text-gray-500">
              {job.printedPages} / {job.totalPages} 页 ({Math.round(progress)}%)
            </p>
          </div>
          {isExpanded ? (
            <ChevronUp className="h-5 w-5 text-gray-400" />
          ) : (
            <ChevronDown className="h-5 w-5 text-gray-400" />
          )}
        </div>
      </div>

      {(job.status === 'PRINTING' || job.status === 'PENDING') && (
        <div className="px-4 pb-4">
          <div className="h-2 overflow-hidden rounded-full bg-gray-100">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-500',
                job.status === 'PRINTING' ? 'animate-pulse bg-primary-500' : 'bg-gray-300'
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {job.errorMessage && (
        <div className="mx-4 mb-4 rounded-md bg-error-50 p-3">
          <p className="flex items-center gap-2 text-sm text-error-700">
            <AlertTriangle className="h-4 w-4" />
            错误: {job.errorMessage}
          </p>
        </div>
      )}

      {isExpanded && (
        <div className="border-t border-gray-100 bg-gray-50 p-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-gray-500">总页数</p>
              <p className="mt-1 text-lg font-semibold text-gray-900">{job.totalPages}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500">已打印</p>
              <p className="mt-1 text-lg font-semibold text-gray-900">{job.printedPages}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500">最后更新</p>
              <p className="mt-1 text-sm text-gray-900">{formatDateTime(job.updatedAt)}</p>
            </div>
          </div>

          <div className="mt-4 flex gap-3">
            {job.status === 'FAILED' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRetry();
                }}
                className="btn-primary flex items-center gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                重试打印
              </button>
            )}
            {job.status === 'PRINTING' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                }}
                className="btn-secondary flex items-center gap-2"
              >
                <Pause className="h-4 w-4" />
                暂停
              </button>
            )}
            {job.status === 'PENDING' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                }}
                className="btn-primary flex items-center gap-2"
              >
                <Play className="h-4 w-4" />
                立即开始
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

interface LogisticsTabProps {
  logistics: Logistics[];
  expandedId: string | null;
  onToggleExpand: (id: string | null) => void;
}

function LogisticsTab({ logistics, expandedId, onToggleExpand }: LogisticsTabProps) {
  if (logistics.length === 0) {
    return (
      <EmptyState
        title="暂无物流信息"
        description="打印完成后将自动同步物流信息"
        icon={<Package className="h-12 w-12 text-gray-400" />}
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              快递单号
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              快递公司
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              当前状态
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              当前位置
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              发货时间
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              详情
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white">
          {logistics.map(item => (
            <React.Fragment key={item.id}>
              <tr
                className="cursor-pointer hover:bg-gray-50"
                onClick={() => onToggleExpand(expandedId === item.id ? null : item.id)}
              >
                <td className="whitespace-nowrap px-6 py-4">
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-gray-400" />
                    <span className="font-mono text-sm font-medium text-gray-900">
                      {item.trackingNumber}
                    </span>
                  </div>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                  {item.courier}
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  <span className={cn(
                    'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                    item.status === '已签收'
                      ? 'bg-success-100 text-success-700'
                      : item.status === '派送中'
                      ? 'bg-primary-100 text-primary-700'
                      : 'bg-gray-100 text-gray-700'
                  )}>
                    {item.status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                  {item.currentLocation || '-'}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                  {item.shippedAt ? formatDateTime(item.shippedAt) : '-'}
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  <button className="text-primary-600 hover:text-primary-700">
                    {expandedId === item.id ? (
                      <ChevronUp className="h-5 w-5" />
                    ) : (
                      <ChevronDown className="h-5 w-5" />
                    )}
                  </button>
                </td>
              </tr>
              {expandedId === item.id && (
                <tr>
                  <td colSpan={6} className="bg-gray-50 px-6 py-4">
                    <LogisticsDetail item={item} />
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface LogisticsDetailProps {
  item: Logistics;
}

function LogisticsDetail({ item }: LogisticsDetailProps) {
  if (!item.statusHistory || item.statusHistory.length === 0) {
    return <p className="text-sm text-gray-500">暂无物流轨迹</p>;
  }

  return (
    <div>
      <h5 className="mb-3 font-medium text-gray-900">物流轨迹</h5>
      <div className="relative">
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />
        <div className="space-y-4">
          {item.statusHistory.slice().reverse().map((event, index) => {
            const isFirst = index === 0;
            return (
              <div key={index} className="relative flex gap-4">
                <div
                  className={cn(
                    'relative z-10 flex h-8 w-8 items-center justify-center rounded-full',
                    isFirst ? 'bg-success-500' : 'bg-gray-300'
                  )}
                >
                  {isFirst ? (
                    <CheckCircle2 className="h-4 w-4 text-white" />
                  ) : (
                    <MapPin className="h-4 w-4 text-white" />
                  )}
                </div>
                <div className="flex-1 pb-4">
                  <div className="flex items-center justify-between">
                    <p className={cn(
                      'text-sm font-medium',
                      isFirst ? 'text-success-700' : 'text-gray-700'
                    )}>
                      {event.status}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatDateTime(event.timestamp)}
                    </p>
                  </div>
                  {event.description && (
                    <p className="mt-1 text-sm text-gray-600">{event.description}</p>
                  )}
                  {event.location && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                      <MapPin className="h-3 w-3" />
                      {event.location}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
