'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Key,
  Users,
  Clock,
  AlertTriangle,
  Plus,
  Search,
  Filter,
  Download,
  Trash2,
  Ban,
  MoreHorizontal,
  Copy,
  Check,
  Package,
  Calendar,
  Settings,
} from 'lucide-react';
import { StatCard } from '@/components/ui/StatCard';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Drawer } from '@/components/ui/Drawer';
import { Loading } from '@/components/ui/Loading';
import { Empty } from '@/components/ui/Empty';
import { mockLicenses, mockPlans, License, Plan } from '@/lib/mockData';
import { formatDate, formatRelativeTime, generateLicenseKey, downloadAsCSV } from '@/lib/utils';
import { LicenseStatus, PlanType, ExpiryStrategy } from '@prisma/client';
import dayjs from 'dayjs';

const statusMap: Record<LicenseStatus, { label: string; variant: 'success' | 'warning' | 'danger' | 'info' | 'default' }> = {
  [LicenseStatus.ACTIVE]: { label: '活跃', variant: 'success' },
  [LicenseStatus.UNUSED]: { label: '未使用', variant: 'info' },
  [LicenseStatus.EXPIRED]: { label: '已过期', variant: 'danger' },
  [LicenseStatus.REVOKED]: { label: '已吊销', variant: 'warning' },
};

const expiryStrategyMap: Record<ExpiryStrategy, string> = {
  [ExpiryStrategy.FROM_ACTIVATION]: '激活时开始',
  [ExpiryStrategy.FROM_FIRST_USE]: '首次使用开始',
  [ExpiryStrategy.FROM_GENERATION]: '生成时开始',
};

const planTypeMap: Record<PlanType, string> = {
  [PlanType.FREE]: '免费版',
  [PlanType.BASIC]: '基础版',
  [PlanType.PRO]: '专业版',
  [PlanType.ENTERPRISE]: '企业版',
};

export default function LicenseManagementPage() {
  const [loading, setLoading] = useState(true);
  const [licenses, setLicenses] = useState<License[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [planFilter, setPlanFilter] = useState('all');
  const [selectedLicenses, setSelectedLicenses] = useState<License[]>([]);
  const [selectedLicense, setSelectedLicense] = useState<License | null>(null);
  const [showGenerator, setShowGenerator] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLicenses(mockLicenses);
      setPlans(mockPlans);
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const stats = useMemo(() => {
    return {
      total: licenses.length,
      active: licenses.filter((l) => l.status === LicenseStatus.ACTIVE).length,
      unused: licenses.filter((l) => l.status === LicenseStatus.UNUSED).length,
      expiringSoon: licenses.filter((l) => {
        if (l.status !== LicenseStatus.ACTIVE || !l.expiresAt) return false;
        const daysUntilExpiry = dayjs(l.expiresAt).diff(dayjs(), 'day');
        return daysUntilExpiry <= 7 && daysUntilExpiry >= 0;
      }).length,
    };
  }, [licenses]);

  const filteredLicenses = useMemo(() => {
    return licenses.filter((license) => {
      const matchesSearch = searchQuery === '' || 
        license.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
        license.note?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        license.batchId?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || license.status === statusFilter;
      const matchesPlan = planFilter === 'all' || license.planId === planFilter;

      return matchesSearch && matchesStatus && matchesPlan;
    });
  }, [licenses, searchQuery, statusFilter, planFilter]);

  const handleCopyKey = async (key: string) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch (err) {
      console.error('复制失败:', err);
    }
  };

  const handleExport = () => {
    const exportData = filteredLicenses.map((license) => ({
      激活码: license.key,
      套餐: license.plan?.name || '-',
      状态: statusMap[license.status].label,
      设备使用: `${license.usedDevices}/${license.maxDevices}`,
      到期策略: expiryStrategyMap[license.expiryStrategy],
      有效期: `${license.validityDays}天`,
      激活时间: license.activatedAt ? formatDate(license.activatedAt) : '-',
      到期时间: license.expiresAt ? formatDate(license.expiresAt) : '-',
      生成时间: formatDate(license.createdAt),
      备注: license.note || '-',
      批次: license.batchId || '-',
    }));
    downloadAsCSV(exportData, `激活码导出_${dayjs().format('YYYYMMDD')}.csv`);
  };

  const handleRevokeLicense = (license: License) => {
    if (confirm('确定要吊销此激活码吗？用户将无法继续使用。')) {
      setLicenses((prev) =>
        prev.map((l) =>
          l.id === license.id
            ? {
                ...l,
                status: LicenseStatus.REVOKED,
                revokedAt: new Date().toISOString(),
                revokedReason: '管理员操作',
              }
            : l
        )
      );
    }
  };

  const handleBatchRevoke = () => {
    if (selectedLicenses.length === 0) return;
    if (confirm(`确定要吊销选中的 ${selectedLicenses.length} 个激活码吗？`)) {
      const ids = selectedLicenses.map((l) => l.id);
      setLicenses((prev) =>
        prev.map((l) =>
          ids.includes(l.id)
            ? {
                ...l,
                status: LicenseStatus.REVOKED,
                revokedAt: new Date().toISOString(),
                revokedReason: '管理员批量操作',
              }
            : l
        )
      );
      setSelectedLicenses([]);
    }
  };

  const columns = [
    {
      key: 'key',
      title: '激活码',
      width: '20%',
      sortable: true,
      render: (row: License) => (
        <div className="flex items-center gap-2">
          <code className="font-mono text-sm bg-gray-100 px-2 py-1 rounded text-gray-700">
            {row.key}
          </code>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleCopyKey(row.key);
            }}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            {copiedKey === row.key ? (
              <Check className="w-4 h-4 text-green-500" />
            ) : (
              <Copy className="w-4 h-4 text-gray-400" />
            )}
          </button>
        </div>
      ),
    },
    {
      key: 'plan',
      title: '套餐',
      width: '12%',
      render: (row: License) => (
        <div className="flex items-center gap-1">
          <Package className="w-4 h-4 text-blue-500" />
          <span className="text-sm">{row.plan?.name || '-'}</span>
        </div>
      ),
    },
    {
      key: 'status',
      title: '状态',
      width: '10%',
      render: (row: License) => (
        <Badge variant={statusMap[row.status].variant}>
          {statusMap[row.status].label}
        </Badge>
      ),
    },
    {
      key: 'devices',
      title: '设备',
      width: '10%',
      sortable: true,
      render: (row: License) => (
        <div className="flex items-center gap-1">
          <Users className="w-4 h-4 text-gray-400" />
          <span className={row.usedDevices >= row.maxDevices ? 'text-red-600 font-medium' : ''}>
            {row.usedDevices}/{row.maxDevices}
          </span>
        </div>
      ),
    },
    {
      key: 'expiresAt',
      title: '到期时间',
      width: '15%',
      sortable: true,
      render: (row: License) => {
        if (!row.expiresAt) {
          return (
            <div className="flex items-center gap-1 text-gray-400">
              <Calendar className="w-4 h-4" />
              <span>待激活</span>
            </div>
          );
        }
        const isExpiringSoon = dayjs(row.expiresAt).diff(dayjs(), 'day') <= 7 && 
                               dayjs(row.expiresAt).diff(dayjs(), 'day') >= 0;
        return (
          <div className={isExpiringSoon ? 'text-orange-600' : ''}>
            <div className="font-medium">{formatDate(row.expiresAt, 'YYYY-MM-DD')}</div>
            <div className="text-xs text-gray-500">{formatRelativeTime(row.expiresAt)}</div>
          </div>
        );
      },
    },
    {
      key: 'batchId',
      title: '批次',
      width: '12%',
      render: (row: License) => (
        row.batchId ? (
          <code className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
            {row.batchId}
          </code>
        ) : (
          <span className="text-gray-400 text-sm">-</span>
        )
      ),
    },
    {
      key: 'actions',
      title: '操作',
      width: '10%',
      render: (row: License) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setSelectedLicense(row)}
            className="p-1.5 hover:bg-blue-50 text-blue-600 rounded transition-colors"
            title="查看详情"
          >
            <Settings className="w-4 h-4" />
          </button>
          {row.status === LicenseStatus.ACTIVE && (
            <button
              onClick={() => handleRevokeLicense(row)}
              className="p-1.5 hover:bg-red-50 text-red-600 rounded transition-colors"
              title="吊销"
            >
              <Ban className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-24 mb-4"></div>
              <div className="h-8 bg-gray-200 rounded w-16"></div>
            </div>
          ))}
        </div>
        <Loading text="加载激活码数据中..." fullPage />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="总激活码"
          value={stats.total}
          icon={<Key className="w-6 h-6" />}
          color="blue"
        />
        <StatCard
          title="活跃授权"
          value={stats.active}
          icon={<Users className="w-6 h-6" />}
          color="green"
          trend={{ value: 12, isPositive: true }}
        />
        <StatCard
          title="未使用"
          value={stats.unused}
          icon={<Clock className="w-6 h-6" />}
          color="orange"
        />
        <StatCard
          title="即将过期"
          value={stats.expiringSoon}
          icon={<AlertTriangle className="w-6 h-6" />}
          color="red"
        />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <Button
                variant="primary"
                icon={<Plus className="w-4 h-4" />}
                onClick={() => setShowGenerator(true)}
              >
                批量生成
              </Button>
              
              {selectedLicenses.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">
                    已选择 {selectedLicenses.length} 项
                  </span>
                  <Button
                    variant="danger"
                    size="sm"
                    icon={<Ban className="w-4 h-4" />}
                    onClick={handleBatchRevoke}
                  >
                    批量吊销
                  </Button>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索激活码、备注..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white pr-8"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                  backgroundPosition: 'right 0.5rem center',
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: '1.5em 1.5em',
                }}
              >
                <option value="all">全部状态</option>
                <option value={LicenseStatus.ACTIVE}>活跃</option>
                <option value={LicenseStatus.UNUSED}>未使用</option>
                <option value={LicenseStatus.EXPIRED}>已过期</option>
                <option value={LicenseStatus.REVOKED}>已吊销</option>
              </select>

              <select
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value)}
                className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white pr-8"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                  backgroundPosition: 'right 0.5rem center',
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: '1.5em 1.5em',
                }}
              >
                <option value="all">全部套餐</option>
                {plans.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.name}
                  </option>
                ))}
              </select>

              <Button
                variant="secondary"
                icon={<Download className="w-4 h-4" />}
                onClick={handleExport}
              >
                导出
              </Button>
            </div>
          </div>
        </div>

        {filteredLicenses.length === 0 ? (
          <div className="p-12">
            <Empty
              icon="search"
              title="未找到匹配的激活码"
              description="尝试调整搜索条件或筛选器"
            />
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={filteredLicenses}
            rowKey="id"
            selectable
            selectedRows={selectedLicenses}
            onSelectionChange={setSelectedLicenses}
            onRowClick={(row) => setSelectedLicense(row)}
          />
        )}
      </div>

      <Drawer
        isOpen={!!selectedLicense}
        onClose={() => setSelectedLicense(null)}
        title="激活码详情"
        size="lg"
      >
        {selectedLicense && (
          <div className="space-y-6">
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-sm text-blue-600 mb-1">激活码</p>
              <div className="flex items-center gap-2">
                <code className="font-mono text-lg font-bold text-blue-900">
                  {selectedLicense.key}
                </code>
                <button
                  onClick={() => handleCopyKey(selectedLicense.key)}
                  className="p-1.5 hover:bg-blue-100 rounded transition-colors"
                >
                  {copiedKey === selectedLicense.key ? (
                    <Check className="w-4 h-4 text-green-600" />
                  ) : (
                    <Copy className="w-4 h-4 text-blue-600" />
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 mb-1">套餐类型</p>
                <p className="font-medium text-gray-900">{selectedLicense.plan?.name || '-'}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 mb-1">当前状态</p>
                <Badge variant={statusMap[selectedLicense.status].variant}>
                  {statusMap[selectedLicense.status].label}
                </Badge>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 mb-1">设备限制</p>
                <p className="font-medium text-gray-900">
                  {selectedLicense.usedDevices} / {selectedLicense.maxDevices} 台
                </p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 mb-1">到期策略</p>
                <p className="font-medium text-gray-900">
                  {expiryStrategyMap[selectedLicense.expiryStrategy]}
                </p>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <h3 className="font-medium text-gray-900 mb-4">时间线</h3>
              <div className="space-y-4">
                {[
                  { label: '生成时间', value: selectedLicense.createdAt, color: 'text-gray-500' },
                  { label: '激活时间', value: selectedLicense.activatedAt, color: 'text-blue-600' },
                  { label: '到期时间', value: selectedLicense.expiresAt, color: 'text-orange-600' },
                  { label: '吊销时间', value: selectedLicense.revokedAt, color: 'text-red-600' },
                ]
                  .filter((item) => item.value)
                  .map((item, index) => (
                    <div key={index} className="flex items-center gap-4">
                      <div className={`w-2 h-2 rounded-full ${item.color.includes('red') ? 'bg-red-500' : item.color.includes('blue') ? 'bg-blue-500' : item.color.includes('orange') ? 'bg-orange-500' : 'bg-gray-400'}`}></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{item.label}</p>
                        <p className={`text-sm ${item.color}`}>
                          {formatDate(item.value!)}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {selectedLicense.note && (
              <div className="border-t border-gray-200 pt-6">
                <h3 className="font-medium text-gray-900 mb-2">备注</h3>
                <p className="text-sm text-gray-600 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  {selectedLicense.note}
                </p>
              </div>
            )}

            {selectedLicense.revokedReason && (
              <div className="border-t border-gray-200 pt-6">
                <h3 className="font-medium text-red-600 mb-2">吊销原因</h3>
                <p className="text-sm text-gray-600 bg-red-50 border border-red-200 rounded-lg p-3">
                  {selectedLicense.revokedReason}
                </p>
              </div>
            )}
          </div>
        )}
      </Drawer>

      <Drawer
        isOpen={showGenerator}
        onClose={() => setShowGenerator(false)}
        title="批量生成激活码"
        size="md"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowGenerator(false)}>
              取消
            </Button>
            <Button variant="primary">生成激活码</Button>
          </div>
        }
      >
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              选择套餐
            </label>
            <select
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {plans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.name} - {plan.maxDevices}台设备 / {plan.validityDays}天
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              生成数量
            </label>
            <input
              type="number"
              min="1"
              max="500"
              defaultValue="10"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">单次最多生成 500 个激活码</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              到期策略
            </label>
            <select
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value={ExpiryStrategy.FROM_ACTIVATION}>激活时开始计算</option>
              <option value={ExpiryStrategy.FROM_FIRST_USE}>首次使用开始计算</option>
              <option value={ExpiryStrategy.FROM_GENERATION}>生成时立即开始</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">选择激活码的有效期开始时间</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              备注 (可选)
            </label>
            <textarea
              rows={3}
              placeholder="例如：2026年春节促销活动、大客户专属码..."
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            ></textarea>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">生成预览</h4>
            <div className="space-y-2">
              <p className="text-sm text-blue-800">
                <span className="font-medium">格式:</span> XXXXX-XXXXX-XXXXX-XXXXX
              </p>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3].map((i) => (
                  <code key={i} className="font-mono text-xs bg-white px-2 py-1 rounded text-blue-700">
                    {generateLicenseKey()}
                  </code>
                ))}
                <span className="text-xs text-blue-500">...</span>
              </div>
            </div>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
