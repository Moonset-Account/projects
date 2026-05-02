'use client';

import { useState, useEffect, useCallback } from 'react';
import { FlowerMaterialWithSupplier } from '@/lib/types';
import { Loading, ErrorState } from '@/components/ui';
import {
  StockCard,
  PurchaseTimeline,
  PurchaseForm,
  WastageForm,
  PurchaseSuggestion,
} from '@/components/inventory';

interface Supplier {
  id: string;
  name: string;
  contact?: string;
  phone?: string;
  email?: string;
  address?: string;
}

interface PurchaseRecord {
  id: string;
  flowerMaterialId: string;
  supplierId?: string;
  quantity: number;
  unitPrice?: number;
  totalPrice?: number;
  purchaseDate: Date;
  batchNumber?: string;
  note?: string;
  flowerMaterial: {
    id: string;
    name: string;
    category?: string;
    unit: string;
  };
  supplier?: {
    id: string;
    name: string;
  };
}

type ActiveTab = 'stock' | 'purchases' | 'wastages' | 'suggestions';
type ActionMode = 'none' | 'purchase' | 'wastage';

export default function InventoryPage() {
  const [materials, setMaterials] = useState<FlowerMaterialWithSupplier[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [purchaseRecords, setPurchaseRecords] = useState<PurchaseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('stock');
  const [actionMode, setActionMode] = useState<ActionMode>('none');
  const [selectedMaterial, setSelectedMaterial] = useState<FlowerMaterialWithSupplier | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [materialsRes, suppliersRes, purchasesRes] = await Promise.all([
        fetch('/api/inventory'),
        fetch('/api/suppliers'),
        fetch('/api/purchases'),
      ]);

      if (!materialsRes.ok || !suppliersRes.ok || !purchasesRes.ok) {
        throw new Error('获取数据失败');
      }

      const materialsData = await materialsRes.json();
      const suppliersData = await suppliersRes.json();
      const purchasesData = await purchasesRes.json();

      setMaterials(materialsData);
      setSuppliers(suppliersData);
      setPurchaseRecords(purchasesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取数据失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const lowStockMaterials = materials.filter((m) => m.currentStock <= m.minStockLevel);
  const categories = ['ALL', ...new Set(materials.map((m) => m.category).filter(Boolean))];

  const filteredMaterials = materials.filter((material) => {
    const matchesSearch =
      searchQuery === '' ||
      material.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (material.supplier?.name && material.supplier.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory =
      filterCategory === 'ALL' || material.category === filterCategory;

    return matchesSearch && matchesCategory;
  });

  const handleCreatePurchase = async (data: Parameters<typeof fetch>[1]['body']) => {
    try {
      const res = await fetch('/api/purchases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        throw new Error('创建进货记录失败');
      }

      setActionMode('none');
      setSelectedMaterial(null);
      fetchData();
    } catch (err) {
      alert(err instanceof Error ? err.message : '创建进货记录失败');
    }
  };

  const handleCreateWastage = async (data: Parameters<typeof fetch>[1]['body']) => {
    try {
      const res = await fetch('/api/wastages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        throw new Error('创建损耗记录失败');
      }

      setActionMode('none');
      setSelectedMaterial(null);
      fetchData();
    } catch (err) {
      alert(err instanceof Error ? err.message : '创建损耗记录失败');
    }
  };

  const getTotalStockValue = () => {
    return materials.reduce((total, material) => {
      return total + (material.unitPrice || 0) * material.currentStock;
    }, 0);
  };

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <ErrorState message={error} retry={fetchData} />
      </div>
    );
  }

  if (actionMode === 'purchase') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <button
          onClick={() => {
            setActionMode('none');
            setSelectedMaterial(null);
          }}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          返回库存管理
        </button>
        <PurchaseForm
          materials={materials}
          suppliers={suppliers}
          onSubmit={handleCreatePurchase}
          onCancel={() => {
            setActionMode('none');
            setSelectedMaterial(null);
          }}
          initialMaterial={selectedMaterial || undefined}
        />
      </div>
    );
  }

  if (actionMode === 'wastage') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <button
          onClick={() => {
            setActionMode('none');
            setSelectedMaterial(null);
          }}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          返回库存管理
        </button>
        <WastageForm
          materials={materials}
          onSubmit={handleCreateWastage}
          onCancel={() => {
            setActionMode('none');
            setSelectedMaterial(null);
          }}
          initialMaterial={selectedMaterial || undefined}
        />
      </div>
    );
  }

  const tabs = [
    { id: 'stock' as ActiveTab, label: '库存看板', icon: '📦' },
    { id: 'purchases' as ActiveTab, label: '进货记录', icon: '📥' },
    { id: 'suggestions' as ActiveTab, label: '采购建议', icon: '💡' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">库存管理</h1>
            <p className="text-sm text-gray-500 mt-1">管理花材库存，跟踪进货与损耗</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setActionMode('purchase')}
              className="btn-primary flex items-center"
            >
              <svg className="w-5 h-5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              登记进货
            </button>
            <button
              onClick={() => setActionMode('wastage')}
              className="btn-danger flex items-center"
            >
              <svg className="w-5 h-5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              登记损耗
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="card p-4 border-l-4 border-l-primary-500">
          <p className="text-sm text-gray-500">花材种类</p>
          <p className="text-2xl font-bold text-gray-900">{materials.length}</p>
        </div>
        <div className="card p-4 border-l-4 border-l-red-500">
          <p className="text-sm text-gray-500">低库存预警</p>
          <p className={`text-2xl font-bold ${lowStockMaterials.length > 0 ? 'text-red-600' : 'text-gray-900'}`}>
            {lowStockMaterials.length}
          </p>
        </div>
        <div className="card p-4 border-l-4 border-l-accent-500">
          <p className="text-sm text-gray-500">库存总价值</p>
          <p className="text-2xl font-bold text-gray-900">¥{getTotalStockValue().toFixed(2)}</p>
        </div>
        <div className="card p-4 border-l-4 border-l-blue-500">
          <p className="text-sm text-gray-500">本月进货次数</p>
          <p className="text-2xl font-bold text-gray-900">{purchaseRecords.length}</p>
        </div>
      </div>

      {lowStockMaterials.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-red-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div className="flex-1">
              <p className="font-medium text-red-800">
                库存预警：有 <span className="font-bold">{lowStockMaterials.length}</span> 种花材库存不足
              </p>
              <p className="text-sm text-red-600 mt-1">
                {lowStockMaterials.map((m) => m.name).join('、')}
              </p>
            </div>
            <button
              onClick={() => setActiveTab('suggestions')}
              className="text-sm font-medium text-red-700 hover:text-red-800"
            >
              查看采购建议 →
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center px-6 py-4 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'text-primary-600 border-primary-600'
                    : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
                {tab.id === 'suggestions' && lowStockMaterials.length > 0 && (
                  <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    {lowStockMaterials.length}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-4">
          {loading ? (
            <Loading text="加载中..." />
          ) : activeTab === 'stock' ? (
            <div>
              <div className="flex flex-col lg:flex-row lg:items-center gap-4 mb-6">
                <div className="flex-1">
                  <div className="relative">
                    <svg
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="搜索花材名称、供货商..."
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">分类:</span>
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="select-field"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat === 'ALL' ? '全部' : cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {filteredMaterials.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500">
                    {searchQuery || filterCategory !== 'ALL'
                      ? '没有找到匹配的花材'
                      : '暂无花材数据'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredMaterials.map((material) => (
                    <StockCard
                      key={material.id}
                      material={material}
                      onAddStock={(m) => {
                        setSelectedMaterial(m);
                        setActionMode('purchase');
                      }}
                      onRecordWastage={(m) => {
                        setSelectedMaterial(m);
                        setActionMode('wastage');
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : activeTab === 'purchases' ? (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">进货时间线</h3>
              </div>
              <PurchaseTimeline records={purchaseRecords} />
            </div>
          ) : activeTab === 'suggestions' ? (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">采购建议</h3>
              </div>
              <PurchaseSuggestion
                lowStockMaterials={lowStockMaterials}
                onAddStock={(m) => {
                  setSelectedMaterial(m);
                  setActionMode('purchase');
                }}
              />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
