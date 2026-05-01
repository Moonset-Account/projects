'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Server,
  Users,
  Wifi,
  WifiOff,
  AlertTriangle,
  Monitor,
  Clock,
  Globe,
  LogOut,
  Search,
  Filter,
  History,
  Info,
  Ban,
  RefreshCw,
} from 'lucide-react';
import { StatCard } from '@/components/ui/StatCard';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { Loading } from '@/components/ui/Loading';
import { Empty } from '@/components/ui/Empty';
import { mockDevices, mockLicenses, mockOperationLogs, Device, License, OperationLog } from '@/lib/mockData';
import { formatDate, formatRelativeTime } from '@/lib/utils';
import { DeviceStatus } from '@prisma/client';
import dayjs from 'dayjs';

const statusMap: Record<DeviceStatus, { label: string; variant: 'success' | 'warning' | 'danger' | 'info' | 'default'; icon: React.ReactNode }> = {
  [DeviceStatus.ONLINE]: { label: '在线', variant: 'success', icon: <Wifi className="w-4 h-4" /> },
  [DeviceStatus.OFFLINE]: { label: '离线', variant: 'default', icon: <WifiOff className="w-4 h-4" /> },
  [DeviceStatus.ABNORMAL]: { label: '异常', variant: 'danger', icon: <AlertTriangle className="w-4 h-4" /> },
};

const actionMap: Record<string, { label: string; variant: 'success' | 'warning' | 'danger' | 'info' | 'default' }> = {
  'BIND': { label: '设备绑定', variant: 'info' },
  'FORCE_OFFLINE': { label: '强制下线', variant: 'danger' },
  'GENERATE': { label: '生成激活码', variant: 'success' },
  'REVOKE': { label: '吊销', variant: 'warning' },
  'ACTIVATE': { label: '激活', variant: 'success' },
  'IMPORT': { label: '导入', variant: 'info' },
  'EXTEND': { label: '延期', variant: 'success' },
};

export default function DeviceMonitoringPage() {
  const [loading, setLoading] = useState(true);
  const [devices, setDevices] = useState<Device[]>([]);
  const [licenses, setLicenses] = useState<License[]>([]);
  const [operationLogs, setOperationLogs] = useState<OperationLog[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [selectedDevices, setSelectedDevices] = useState<Device[]>([]);
  const [showLogs, setShowLogs] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDevices(mockDevices);
      setLicenses(mockLicenses);
      setOperationLogs(mockOperationLogs);
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const stats = useMemo(() => {
    return {
      total: devices.length,
      online: devices.filter((d) => d.status === DeviceStatus.ONLINE).length,
      offline: devices.filter((d) => d.status === DeviceStatus.OFFLINE).length,
      abnormal: devices.filter((d) => d.status === DeviceStatus.ABNORMAL || d.isAbnormal).length,
    };
  }, [devices]);

  const filteredDevices = useMemo(() => {
    return devices.filter((device) => {
      const matchesSearch = searchQuery === '' || 
        device.deviceId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        device.deviceName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        device.deviceInfo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        device.ipAddress?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || device.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [devices, searchQuery, statusFilter]);

  const getLicenseByDevice = (device: Device) => {
    return licenses.find((l) => l.id === device.licenseId);
  };

  const handleForceOffline = (device: Device) => {
    if (confirm(`确定要强制下线设备 "${device.deviceName || device.deviceId}" 吗？`)) {
      setDevices((prev) =>
        prev.map((d) =>
          d.id === device.id
            ? {
                ...d,
                status: DeviceStatus.OFFLINE,
                lastHeartbeatAt: new Date().toISOString(),
              }
            : d
        )
      );
      const log: OperationLog = {
        id: Math.random().toString(),
        licenseId: device.licenseId,
        deviceId: device.id,
        action: 'FORCE_OFFLINE',
        operator: '管理员',
        details: `强制下线设备: ${device.deviceName || device.deviceId}`,
        ipAddress: null,
        createdAt: new Date().toISOString(),
      };
      setOperationLogs((prev) => [log, ...prev]);
    }
  };

  const handleBatchForceOffline = () => {
    if (selectedDevices.length === 0) return;
    if (confirm(`确定要强制下线选中的 ${selectedDevices.length} 个设备吗？`)) {
      const ids = selectedDevices.map((d) => d.id);
      setDevices((prev) =>
        prev.map((d) =>
          ids.includes(d.id)
            ? {
                ...d,
                status: DeviceStatus.OFFLINE,
                lastHeartbeatAt: new Date().toISOString(),
              }
            : d
        )
      );
      setSelectedDevices([]);
    }
  };

  const columns = [
    {
      key: 'deviceName',
      title: '设备名称',
      width: '20%',
      sortable: true,
      render: (row: Device) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
            <Monitor className="w-5 h-5 text-gray-500" />
          </div>
          <div>
            <p className="font-medium text-gray-900">
              {row.deviceName || '未知设备'}
            </p>
            <p className="text-xs text-gray-500 font-mono">
              {row.deviceId}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      title: '状态',
      width: '12%',
      render: (row: Device) => (
        <div className="flex flex-col gap-1">
          <Badge variant={statusMap[row.status].variant}>
            <div className="flex items-center gap-1">
              {statusMap[row.status].icon}
              {statusMap[row.status].label}
            </div>
          </Badge>
          {row.isAbnormal && (
            <Badge variant="danger" size="sm">
              <AlertTriangle className="w-3 h-3 mr-1" />
              异常
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: 'license',
      title: '关联激活码',
      width: '18%',
      render: (row: Device) => {
        const license = getLicenseByDevice(row);
        return (
          <div className="flex items-center gap-2">
            {license ? (
              <>
                <code className="font-mono text-xs bg-gray-100 px-2 py-1 rounded text-gray-700">
                  {license.key.substring(0, 12)}...
                </code>
                <Badge variant="info" size="sm">
                  {license.plan?.name}
                </Badge>
              </>
            ) : (
              <span className="text-gray-400">-</span>
            )}
          </div>
        );
      },
    },
    {
      key: 'ipAddress',
      title: 'IP地址',
      width: '12%',
      render: (row: Device) => (
        <div className="flex items-center gap-1">
          <Globe className="w-3.5 h-3.5 text-gray-400" />
          <span className="font-mono text-sm text-gray-700">
            {row.ipAddress || '-'}
          </span>
        </div>
      ),
    },
    {
      key: 'lastHeartbeatAt',
      title: '最后心跳',
      width: '15%',
      sortable: true,
      render: (row: Device) => {
        if (!row.lastHeartbeatAt) {
          return (
            <div className="flex items-center gap-1 text-gray-400">
              <Clock className="w-4 h-4" />
              <span className="text-sm">无记录</span>
            </div>
          );
        }
        const isRecent = dayjs(row.lastHeartbeatAt).diff(dayjs(), 'minute') >= -5;
        return (
          <div className={isRecent ? '' : 'text-gray-500'}>
            <div className="font-medium text-sm">{formatRelativeTime(row.lastHeartbeatAt)}</div>
            <div className="text-xs text-gray-400">{formatDate(row.lastHeartbeatAt, 'MM-DD HH:mm')}</div>
          </div>
        );
      },
    },
    {
      key: 'boundAt',
      title: '绑定时间',
      width: '12%',
      sortable: true,
      render: (row: Device) => (
        <div>
          <div className="font-medium text-sm">{formatDate(row.boundAt, 'YYYY-MM-DD')}</div>
          <div className="text-xs text-gray-400">{formatRelativeTime(row.boundAt)}</div>
        </div>
      ),
    },
    {
      key: 'actions',
      title: '操作',
      width: '11%',
      render: (row: Device) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setSelectedDevice(row)}
            className="p-1.5 hover:bg-blue-50 text-blue-600 rounded transition-colors"
            title="查看详情"
          >
            <Info className="w-4 h-4" />
          </button>
          {row.status === DeviceStatus.ONLINE && (
            <button
              onClick={() => handleForceOffline(row)}
              className="p-1.5 hover:bg-red-50 text-red-600 rounded transition-colors"
              title="强制下线"
            >
              <LogOut className="w-4 h-4" />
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
        <Loading text="加载设备数据中..." fullPage />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="总设备数"
          value={stats.total}
          icon={<Server className="w-6 h-6" />}
          color="blue"
        />
        <StatCard
          title="在线设备"
          value={stats.online}
          icon={<Wifi className="w-6 h-6" />}
          color="green"
        />
        <StatCard
          title="离线设备"
          value={stats.offline}
          icon={<WifiOff className="w-6 h-6" />}
          color="orange"
        />
        <StatCard
          title="异常设备"
          value={stats.abnormal}
          icon={<AlertTriangle className="w-6 h-6" />}
          color="red"
        />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <Button
                variant="secondary"
                icon={<History className="w-4 h-4" />}
                onClick={() => setShowLogs(true)}
              >
                操作日志
              </Button>
              
              {selectedDevices.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">
                    已选择 {selectedDevices.length} 台设备
                  </span>
                  <Button
                    variant="danger"
                    size="sm"
                    icon={<LogOut className="w-4 h-4" />}
                    onClick={handleBatchForceOffline}
                  >
                    批量下线
                  </Button>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索设备名称、ID、IP..."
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
                <option value={DeviceStatus.ONLINE}>在线</option>
                <option value={DeviceStatus.OFFLINE}>离线</option>
                <option value={DeviceStatus.ABNORMAL}>异常</option>
              </select>
            </div>
          </div>
        </div>

        {stats.abnormal > 0 && (
          <div className="bg-red-50 border-b border-red-200 px-4 py-3">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-red-800">
                  检测到 {stats.abnormal} 台异常设备
                </p>
                <p className="text-xs text-red-600">
                  可能存在设备克隆、IP地址异常变化等安全风险，请及时核查并处理。
                </p>
              </div>
              <Button
                variant="danger"
                size="sm"
                onClick={() => setStatusFilter(DeviceStatus.ABNORMAL)}
              >
                查看异常
              </Button>
            </div>
          </div>
        )}

        {filteredDevices.length === 0 ? (
          <div className="p-12">
            <Empty
              icon="device"
              title="未找到匹配的设备"
              description="尝试调整搜索条件或筛选器"
            />
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={filteredDevices}
            rowKey="id"
            selectable
            selectedRows={selectedDevices}
            onSelectionChange={setSelectedDevices}
            onRowClick={(row) => setSelectedDevice(row)}
          />
        )}
      </div>

      <Drawer
        isOpen={!!selectedDevice}
        onClose={() => setSelectedDevice(null)}
        title="设备详情"
        size="lg"
        footer={
          selectedDevice?.status === DeviceStatus.ONLINE ? (
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setSelectedDevice(null)}>
                关闭
              </Button>
              <Button
                variant="danger"
                icon={<LogOut className="w-4 h-4" />}
                onClick={() => {
                  if (selectedDevice) {
                    handleForceOffline(selectedDevice);
                    setSelectedDevice(null);
                  }
                }}
              >
                强制下线
              </Button>
            </div>
          ) : (
            <div className="flex justify-end">
              <Button variant="secondary" onClick={() => setSelectedDevice(null)}>
                关闭
              </Button>
            </div>
          )
        }
      >
        {selectedDevice && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center shadow-sm">
                <Monitor className="w-8 h-8 text-blue-500" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-lg">
                  {selectedDevice.deviceName || '未知设备'}
                </h3>
                <p className="text-sm text-gray-500 font-mono">
                  {selectedDevice.deviceId}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant={statusMap[selectedDevice.status].variant}>
                    <div className="flex items-center gap-1">
                      {statusMap[selectedDevice.status].icon}
                      {statusMap[selectedDevice.status].label}
                    </div>
                  </Badge>
                  {selectedDevice.isAbnormal && (
                    <Badge variant="danger" size="sm">
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      异常
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 mb-1">IP地址</p>
                <div className="flex items-center gap-1">
                  <Globe className="w-4 h-4 text-gray-400" />
                  <span className="font-mono font-medium text-gray-900">
                    {selectedDevice.ipAddress || '-'}
                  </span>
                </div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 mb-1">最后心跳</p>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className="font-medium text-gray-900">
                    {selectedDevice.lastHeartbeatAt
                      ? formatRelativeTime(selectedDevice.lastHeartbeatAt)
                      : '无记录'}
                  </span>
                </div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 col-span-2">
                <p className="text-xs text-gray-500 mb-1">设备信息</p>
                <p className="font-medium text-gray-900">
                  {selectedDevice.deviceInfo || '-'}
                </p>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <h3 className="font-medium text-gray-900 mb-4">关联激活码</h3>
              {getLicenseByDevice(selectedDevice) ? (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-blue-600 mb-1">激活码</p>
                      <code className="font-mono text-lg font-bold text-blue-900">
                        {getLicenseByDevice(selectedDevice)?.key}
                      </code>
                    </div>
                    <Badge variant="info">
                      {getLicenseByDevice(selectedDevice)?.plan?.name}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div>
                      <p className="text-xs text-blue-600 mb-1">状态</p>
                      <p className="font-medium text-blue-900">
                        {getLicenseByDevice(selectedDevice)?.status}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-blue-600 mb-1">到期时间</p>
                      <p className="font-medium text-blue-900">
                        {getLicenseByDevice(selectedDevice)?.expiresAt
                          ? formatDate(getLicenseByDevice(selectedDevice)!.expiresAt!)
                          : '-'}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-gray-50 rounded-lg p-4 text-center text-gray-500">
                  未关联激活码
                </div>
              )}
            </div>

            {selectedDevice.isAbnormal && selectedDevice.abnormalReason && (
              <div className="border-t border-gray-200 pt-6">
                <h3 className="font-medium text-red-600 mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  异常原因
                </h3>
                <p className="text-sm text-gray-600 bg-red-50 border border-red-200 rounded-lg p-3">
                  {selectedDevice.abnormalReason}
                </p>
              </div>
            )}

            <div className="border-t border-gray-200 pt-6">
              <h3 className="font-medium text-gray-900 mb-4">时间线</h3>
              <div className="space-y-4">
                {[
                  { label: '绑定时间', value: selectedDevice.boundAt, color: 'text-blue-600' },
                  { label: '最后心跳', value: selectedDevice.lastHeartbeatAt, color: 'text-gray-500' },
                ]
                  .filter((item) => item.value)
                  .map((item, index) => (
                    <div key={index} className="flex items-center gap-4">
                      <div className={`w-2 h-2 rounded-full ${item.color.includes('red') ? 'bg-red-500' : item.color.includes('blue') ? 'bg-blue-500' : 'bg-gray-400'}`}></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{item.label}</p>
                        <p className={`text-sm ${item.color}`}>
                          {formatDate(item.value!)} ({formatRelativeTime(item.value!)})
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      <Drawer
        isOpen={showLogs}
        onClose={() => setShowLogs(false)}
        title="操作日志"
        size="lg"
      >
        <div className="space-y-4">
          {operationLogs.map((log) => (
            <div key={log.id} className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="flex-shrink-0">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  log.action === 'FORCE_OFFLINE' || log.action === 'REVOKE'
                    ? 'bg-red-100'
                    : log.action === 'BIND' || log.action === 'ACTIVATE'
                    ? 'bg-green-100'
                    : 'bg-blue-100'
                }`}>
                  <History className={`w-5 h-5 ${
                    log.action === 'FORCE_OFFLINE' || log.action === 'REVOKE'
                      ? 'text-red-600'
                      : log.action === 'BIND' || log.action === 'ACTIVATE'
                      ? 'text-green-600'
                      : 'text-blue-600'
                  }`} />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-gray-900 text-sm">
                    {log.details}
                  </span>
                  <Badge variant={actionMap[log.action]?.variant || 'default'} size="sm">
                    {actionMap[log.action]?.label || log.action}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span>操作人: {log.operator}</span>
                  {log.ipAddress && <span>IP: {log.ipAddress}</span>}
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  {formatDate(log.createdAt)} ({formatRelativeTime(log.createdAt)})
                </div>
              </div>
            </div>
          ))}
        </div>
      </Drawer>
    </div>
  );
}
