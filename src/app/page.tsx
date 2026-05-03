'use client';

import { useState, useEffect } from 'react';
import { Plus, Search, Filter, Smartphone } from 'lucide-react';
import { Phone, PhoneStatus, PHONE_STATUSES } from '@/types';
import Loading from '@/components/ui/Loading';
import Empty from '@/components/ui/Empty';
import ErrorState from '@/components/ui/ErrorState';
import PhoneCard from '@/components/phone/PhoneCard';
import AddPhoneModal from '@/components/phone/AddPhoneModal';
import InspectionForm from '@/components/inspection/InspectionForm';
import StatusBadge from '@/components/ui/StatusBadge';

export default function InspectionPage() {
  const [phones, setPhones] = useState<Phone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedPhone, setSelectedPhone] = useState<Phone | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchPhones = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/phones');
      if (!response.ok) throw new Error('Failed to fetch phones');
      const data = await response.json();
      setPhones(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPhones();
  }, []);

  const handleAddPhone = async (data: any) => {
    try {
      setIsSubmitting(true);
      const response = await fetch('/api/phones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '添加失败');
      }

      const newPhone = await response.json();
      setPhones(prev => [newPhone, ...prev]);
      setIsAddModalOpen(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : '添加失败');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInspectionSubmit = async (data: any) => {
    try {
      setIsSubmitting(true);
      const response = await fetch('/api/inspections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '保存失败');
      }

      await fetchPhones();
      setSelectedPhone(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : '保存失败');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredPhones = phones.filter(phone => {
    const matchesSearch =
      phone.imei.includes(searchTerm) ||
      phone.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      phone.brand.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || phone.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: phones.length,
    pending: phones.filter(p => p.status === 'PENDING').length,
    inspecting: phones.filter(p => p.status === 'INSPECTION').length,
    repairing: phones.filter(p => p.status === 'REPAIRING').length,
    ready: phones.filter(p => p.status === 'READY').length,
    sold: phones.filter(p => p.status === 'SOLD').length,
  };

  if (selectedPhone) {
    return (
      <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
        <InspectionForm
          phone={selectedPhone}
          onSubmit={handleInspectionSubmit}
          onBack={() => setSelectedPhone(null)}
          isLoading={isSubmitting}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">质检管理</h1>
              <p className="text-sm text-gray-500 mt-1">管理手机质检清单与成色评估</p>
            </div>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="btn-primary"
            >
              <Plus className="w-4 h-4 mr-2" />
              添加新手机
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <div className="stat-card">
            <p className="stat-label">总数</p>
            <p className="stat-value">{stats.total}</p>
          </div>
          <div className="stat-card">
            <p className="stat-label">待处理</p>
            <p className="stat-value text-warning-600">{stats.pending}</p>
          </div>
          <div className="stat-card">
            <p className="stat-label">质检中</p>
            <p className="stat-value text-primary-600">{stats.inspecting}</p>
          </div>
          <div className="stat-card">
            <p className="stat-label">维修中</p>
            <p className="stat-value text-warning-600">{stats.repairing}</p>
          </div>
          <div className="stat-card">
            <p className="stat-label">可销售</p>
            <p className="stat-value text-success-600">{stats.ready}</p>
          </div>
          <div className="stat-card">
            <p className="stat-label">已售出</p>
            <p className="stat-value text-success-600">{stats.sold}</p>
          </div>
        </div>

        <div className="card mb-6">
          <div className="p-4 flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索 IMEI、品牌、型号..."
                className="input pl-10"
              />
            </div>
            <div className="sm:w-48">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="select"
              >
                <option value="all">全部状态</option>
                {PHONE_STATUSES.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <Loading text="加载手机列表中..." />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchPhones} />
        ) : filteredPhones.length === 0 ? (
          <Empty
            title={searchTerm || statusFilter !== 'all' ? '没有找到匹配的手机' : '暂无手机数据'}
            description={searchTerm || statusFilter !== 'all' ? '尝试更换搜索条件' : '点击上方按钮添加第一部手机'}
            action={
              !searchTerm && statusFilter === 'all' ? (
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="btn-primary"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  添加新手机
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPhones.map(phone => (
              <PhoneCard
                key={phone.id}
                phone={phone}
                onClick={() => setSelectedPhone(phone)}
              />
            ))}
          </div>
        )}
      </div>

      <AddPhoneModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddPhone}
        isLoading={isSubmitting}
      />
    </div>
  );
}
