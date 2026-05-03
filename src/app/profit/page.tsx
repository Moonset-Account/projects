'use client';

import { useState, useEffect } from 'react';
import { Smartphone as PhoneIcon, BarChart3, Wrench, AlertTriangle } from 'lucide-react';
import { Phone } from '@/types';
import Loading from '@/components/ui/Loading';
import ErrorState from '@/components/ui/ErrorState';
import ProfitSummary from '@/components/profit/ProfitSummary';
import ProfitChart from '@/components/profit/ProfitChart';
import RepairList from '@/components/repair/RepairList';
import WarrantyAlert from '@/components/profit/WarrantyAlert';

interface ProfitData {
  summary: {
    totalPhones: number;
    totalPurchase: number;
    totalRepairCost: number;
    totalSale: number;
    totalProfit: number;
    soldCount: number;
    avgProfitPerSale: number;
  };
  statusStats: Record<string, number>;
  repairCategoryStats: Record<string, number>;
  monthlyProfit: { month: string; profit: number; cost: number; sales: number }[];
  warrantyExpiring: Phone[];
}

export default function ProfitPage() {
  const [phones, setPhones] = useState<Phone[]>([]);
  const [profitData, setProfitData] = useState<ProfitData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'repairs'>('overview');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [phonesRes, profitRes] = await Promise.all([
        fetch('/api/phones'),
        fetch('/api/profit'),
      ]);

      if (!phonesRes.ok || !profitRes.ok) {
        throw new Error('获取数据失败');
      }

      const phonesData = await phonesRes.json();
      const profitData = await profitRes.json();

      setPhones(phonesData);
      setProfitData(profitData);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddRepair = async (phoneId: string, repair: any) => {
    try {
      const response = await fetch('/api/repairs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneId, ...repair }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '添加失败');
      }

      await fetchData();
    } catch (err) {
      alert(err instanceof Error ? err.message : '添加失败');
    }
  };

  const handleUpdateRepair = async (repairId: string, data: any) => {
    try {
      const response = await fetch('/api/repairs', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: repairId, ...data }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '更新失败');
      }

      await fetchData();
    } catch (err) {
      alert(err instanceof Error ? err.message : '更新失败');
    }
  };

  const handleDeleteRepair = async (repairId: string) => {
    if (!confirm('确定要删除这个维修项目吗？')) return;

    try {
      const response = await fetch(`/api/repairs?id=${repairId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '删除失败');
      }

      await fetchData();
    } catch (err) {
      alert(err instanceof Error ? err.message : '删除失败');
    }
  };

  if (loading) {
    return <Loading text="加载数据中..." fullScreen />;
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <ErrorState message={error} onRetry={fetchData} />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">利润看板</h1>
            <p className="text-sm text-gray-500 mt-1">维修翻新进度与利润拆解分析</p>
          </div>

          <div className="flex gap-2 mt-4">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'overview'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                利润概览
              </div>
            </button>
            <button
              onClick={() => setActiveTab('repairs')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'repairs'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4" />
                维修进度
              </div>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'overview' ? (
          <div className="space-y-6">
            {profitData && <ProfitSummary summary={profitData.summary} />}

            <WarrantyAlert phones={phones} />

            {profitData && (
              <ProfitChart
                monthlyData={profitData.monthlyProfit}
                repairCategoryStats={profitData.repairCategoryStats}
              />
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <RepairList
              phones={phones}
              onAddRepair={handleAddRepair}
              onUpdateRepair={handleUpdateRepair}
              onDeleteRepair={handleDeleteRepair}
            />
          </div>
        )}
      </div>
    </div>
  );
}
