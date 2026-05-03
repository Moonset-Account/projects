'use client';

import { useState, useCallback } from 'react';
import { Shelf, Inventory, SKU, AbnormalTag } from '@prisma/client';
import { ShelfStatus, AbnormalType, TagStatus } from '@/lib/constants';
import ShelfMap from '@/components/ShelfMap';
import SearchInput, { BarcodeScanner } from '@/components/SearchInput';
import StatusBadge from '@/components/StatusBadge';
import Loading, { TableLoading } from '@/components/Loading';
import Empty from '@/components/Empty';
import Error from '@/components/Error';

type ShelfWithInventory = Shelf & {
  inventory?: (Inventory & {
    sku?: SKU | null;
  }) | null;
};

type InventoryWithShelfAndSku = Inventory & {
  shelf: Shelf;
  sku: SKU | null;
  abnormalTags: AbnormalTag[];
};

type AbnormalTagWithInventory = AbnormalTag & {
  inventory: Inventory & {
    shelf: Shelf;
    sku: SKU | null;
  };
};

interface ClientPageProps {
  initialShelves: ShelfWithInventory[];
  initialSkus: SKU[];
  initialLowStockInventories: InventoryWithShelfAndSku[];
  initialAbnormalTags: AbnormalTagWithInventory[];
  initialStats: {
    totalShelves: number;
    activeShelves: number;
    occupiedShelves: number;
    lowStock: number;
    openAbnormal: number;
  };
}

type TabType = 'map' | 'inventory' | 'lowStock' | 'abnormal';

export default function ClientPage({
  initialShelves,
  initialSkus,
  initialLowStockInventories,
  initialAbnormalTags,
  initialStats,
}: ClientPageProps) {
  const [activeTab, setActiveTab] = useState<TabType>('map');
  const [shelves, setShelves] = useState<ShelfWithInventory[]>(initialShelves);
  const [skus, setSkus] = useState<SKU[]>(initialSkus);
  const [lowStockInventories, setLowStockInventories] = useState<InventoryWithShelfAndSku[]>(initialLowStockInventories);
  const [abnormalTags, setAbnormalTags] = useState<AbnormalTagWithInventory[]>(initialAbnormalTags);
  const [stats, setStats] = useState(initialStats);
  
  const [selectedShelf, setSelectedShelf] = useState<ShelfWithInventory | null>(null);
  const [highlightedSkuId, setHighlightedSkuId] = useState<string | undefined>();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedZone, setSelectedZone] = useState('A');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState<string | null>(null);
  
  const [selectedForBatch, setSelectedForBatch] = useState<Set<string>>(new Set());
  const [batchQuantity, setBatchQuantity] = useState('');
  const [batchThreshold, setBatchThreshold] = useState('');

  const tabs: { key: TabType; label: string; icon: React.ReactNode }[] = [
    {
      key: 'map',
      label: '货架地图',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
        </svg>
      ),
    },
    {
      key: 'inventory',
      label: '库存管理',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
    },
    {
      key: 'lowStock',
      label: `补货提醒 (${stats.lowStock})`,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      ),
    },
    {
      key: 'abnormal',
      label: `异常标记 (${stats.openAbnormal})`,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  ];

  const filteredShelves = shelves.filter((s) => {
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return (
        s.code.toLowerCase().includes(term) ||
        s.inventory?.sku?.skuCode.toLowerCase().includes(term) ||
        s.inventory?.sku?.name.toLowerCase().includes(term)
      );
    }
    return true;
  });

  const filteredLowStock = lowStockInventories.filter((inv) => {
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return (
        inv.shelf.code.toLowerCase().includes(term) ||
        inv.sku?.skuCode.toLowerCase().includes(term) ||
        inv.sku?.name.toLowerCase().includes(term) ||
        false
      );
    }
    return true;
  });

  const filteredAbnormalTags = abnormalTags.filter((tag) => {
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return (
        tag.inventory?.shelf?.code.toLowerCase().includes(term) ||
        tag.inventory?.sku?.skuCode.toLowerCase().includes(term) ||
        tag.description?.toLowerCase().includes(term)
      );
    }
    return true;
  });

  const handleScan = useCallback(async (code: string) => {
    setSearchTerm(code);
    const sku = skus.find(s => s.skuCode.toLowerCase() === code.toLowerCase());
    if (sku) {
      setHighlightedSkuId(sku.id);
    }
  }, [skus]);

  const handleShelfClick = useCallback((shelf: Shelf) => {
    const fullShelf = shelves.find(s => s.id === shelf.id);
    if (fullShelf) {
      setSelectedShelf(fullShelf);
      setShowModal('inventory');
    }
  }, [shelves]);

  const toggleBatchSelect = (id: string) => {
    const newSelected = new Set(selectedForBatch);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedForBatch(newSelected);
  };

  const handleBatchUpdate = async () => {
    if (selectedForBatch.size === 0) return;
    
    setLoading(true);
    try {
      const updates = Array.from(selectedForBatch).map((id) => {
        const inv = lowStockInventories.find((i) => i.id === id);
        return {
          id,
          ...(batchQuantity && { quantity: parseInt(batchQuantity) + (inv?.quantity || 0) }),
          ...(batchThreshold && { minThreshold: parseInt(batchThreshold) }),
        };
      });

      const response = await fetch('/api/inventories/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates }),
      });

      if (response.ok) {
        setSelectedForBatch(new Set());
        setBatchQuantity('');
        setBatchThreshold('');
        // 刷新数据
        window.location.reload();
      }
    } catch (err) {
      setError('批量更新失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAbnormalResolve = async (tagId: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/abnormal-tags/${tagId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: TagStatus.RESOLVED }),
      });

      if (response.ok) {
        setAbnormalTags(prev => prev.filter(t => t.id !== tagId));
        setStats(prev => ({ ...prev, openAbnormal: prev.openAbnormal - 1 }));
      }
    } catch (err) {
      setError('处理异常标记失败');
    } finally {
      setLoading(false);
    }
  };

  if (error) {
    return <Error message={error} onRetry={() => setError(null)} />;
  }

  return (
    <div className="space-y-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-5 gap-4">
        <StatCard
          title="总货架数"
          value={stats.totalShelves}
          color="blue"
        />
        <StatCard
          title="在用货架"
          value={stats.activeShelves}
          color="green"
        />
        <StatCard
          title="已占用"
          value={stats.occupiedShelves}
          color="purple"
        />
        <StatCard
          title="低库存"
          value={stats.lowStock}
          color="orange"
          highlight={stats.lowStock > 0}
        />
        <StatCard
          title="异常待处理"
          value={stats.openAbnormal}
          color="red"
          highlight={stats.openAbnormal > 0}
        />
      </div>

      {/* 搜索和扫码 */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <SearchInput
              placeholder="搜索货架编码、SKU编码或商品名称..."
              value={searchTerm}
              onChange={setSearchTerm}
              onSearch={() => {}}
            />
          </div>
          <div className="w-80">
            <BarcodeScanner
              onScan={handleScan}
              placeholder="扫码或输入条码..."
            />
          </div>
        </div>
      </div>

      {/* 标签页 */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex border-b border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'text-primary-600 border-b-2 border-primary-600 bg-primary-50/50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'map' && (
            <ShelfMap
              shelves={filteredShelves}
              selectedZone={selectedZone}
              onShelfClick={handleShelfClick}
              selectedShelfId={selectedShelf?.id}
              highlightedSkuId={highlightedSkuId}
            />
          )}

          {activeTab === 'inventory' && (
            <div>
              <div className="mb-4 flex justify-between items-center">
                <h3 className="text-lg font-semibold">库存列表</h3>
                <div className="text-sm text-gray-500">
                  共 {shelves.filter(s => s.inventory?.skuId).length} 个库存记录
                </div>
              </div>
              {loading ? (
                <TableLoading columns={6} />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full table-dense">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">货架编码</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">SKU</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">商品名称</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">当前库存</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">库存状态</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {shelves
                        .filter(s => s.inventory?.skuId)
                        .filter(s => {
                          if (searchTerm) {
                            const term = searchTerm.toLowerCase();
                            return (
                              s.code.toLowerCase().includes(term) ||
                              s.inventory?.sku?.skuCode.toLowerCase().includes(term) ||
                              s.inventory?.sku?.name.toLowerCase().includes(term)
                            );
                          }
                          return true;
                        })
                        .map((shelf) => {
                          const inv = shelf.inventory!;
                          const sku = inv.sku!;
                          const isLowStock = inv.quantity <= inv.minThreshold;
                          
                          return (
                            <tr key={shelf.id} className="border-b hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm font-medium">{shelf.code}</td>
                              <td className="px-4 py-3 text-sm text-gray-600">{sku.skuCode}</td>
                              <td className="px-4 py-3 text-sm text-gray-900">{sku.name}</td>
                              <td className={`px-4 py-3 text-sm font-medium ${isLowStock ? 'text-red-600' : 'text-gray-900'}`}>
                                {inv.quantity} {sku.unit}
                              </td>
                              <td className="px-4 py-3">
                                {isLowStock ? (
                                  <span className="status-badge bg-red-100 text-red-700">低库存</span>
                                ) : (
                                  <span className="status-badge bg-green-100 text-green-700">正常</span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                <button
                                  onClick={() => {
                                    setSelectedShelf(shelf);
                                    setShowModal('inventory');
                                  }}
                                  className="text-primary-600 hover:text-primary-800 text-sm font-medium"
                                >
                                  编辑
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'lowStock' && (
            <div>
              <div className="mb-4 flex justify-between items-center">
                <h3 className="text-lg font-semibold">低库存预警</h3>
                {selectedForBatch.size > 0 && (
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-600">
                      已选择 {selectedForBatch.size} 项
                    </span>
                    <input
                      type="number"
                      placeholder="补货数量"
                      value={batchQuantity}
                      onChange={(e) => setBatchQuantity(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm w-32"
                    />
                    <input
                      type="number"
                      placeholder="新阈值"
                      value={batchThreshold}
                      onChange={(e) => setBatchThreshold(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm w-28"
                    />
                    <button
                      onClick={handleBatchUpdate}
                      disabled={loading}
                      className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 text-sm font-medium"
                    >
                      批量更新
                    </button>
                  </div>
                )}
              </div>

              {filteredLowStock.length === 0 ? (
                <Empty title="暂无低库存商品" description="所有商品库存充足" />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full table-dense">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="px-4 py-3 text-left">
                          <input
                            type="checkbox"
                            checked={selectedForBatch.size === filteredLowStock.length && filteredLowStock.length > 0}
                            onChange={() => {
                              if (selectedForBatch.size === filteredLowStock.length) {
                                setSelectedForBatch(new Set());
                              } else {
                                setSelectedForBatch(new Set(filteredLowStock.map((inv) => inv.id)));
                              }
                            }}
                            className="rounded"
                          />
                        </th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">货架编码</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">SKU</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">商品名称</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">当前库存</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">库存阈值</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">差量</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">异常状态</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLowStock.map((inv) => (
                        <tr key={inv.id} className="border-b hover:bg-orange-50/50">
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={selectedForBatch.has(inv.id)}
                              onChange={() => toggleBatchSelect(inv.id)}
                              className="rounded"
                            />
                          </td>
                          <td className="px-4 py-3 text-sm font-medium">{inv.shelf.code}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{inv.sku!.skuCode}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{inv.sku!.name}</td>
                          <td className="px-4 py-3 text-sm font-medium text-red-600">
                            {inv.quantity} {inv.sku!.unit}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {inv.minThreshold} {inv.sku!.unit}
                          </td>
                          <td className="px-4 py-3 text-sm text-orange-600 font-medium">
                            -{inv.minThreshold - inv.quantity}
                          </td>
                          <td className="px-4 py-3">
                            {inv.abnormalTags.length > 0 ? (
                              <StatusBadge status={inv.abnormalTags[0].type} type="abnormal" />
                            ) : (
                              <span className="text-gray-400 text-sm">-</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => {
                                setSelectedShelf({
                                  ...inv.shelf,
                                  inventory: inv,
                                } as ShelfWithInventory);
                                setShowModal('inventory');
                              }}
                              className="text-primary-600 hover:text-primary-800 text-sm font-medium mr-3"
                            >
                              编辑
                            </button>
                            {inv.abnormalTags.length === 0 && (
                              <button
                                onClick={() => {
                                  setSelectedShelf({
                                    ...inv.shelf,
                                    inventory: inv,
                                  } as ShelfWithInventory);
                                  setShowModal('abnormal');
                                }}
                                className="text-orange-600 hover:text-orange-800 text-sm font-medium"
                              >
                                标记异常
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'abnormal' && (
            <div>
              <div className="mb-4 flex justify-between items-center">
                <h3 className="text-lg font-semibold">异常标记</h3>
              </div>

              {filteredAbnormalTags.length === 0 ? (
                <Empty title="暂无异常标记" description="所有库存状态正常" />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full table-dense">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">创建时间</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">货架编码</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">SKU</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">异常类型</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">描述</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">状态</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">报告人</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAbnormalTags.map((tag) => (
                        <tr key={tag.id} className="border-b hover:bg-red-50/50">
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {new Date(tag.createdAt).toLocaleString('zh-CN')}
                          </td>
                          <td className="px-4 py-3 text-sm font-medium">
                            {tag.inventory?.shelf?.code}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {tag.inventory?.sku?.skuCode}
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={tag.type} type="abnormal" />
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">
                            {tag.description}
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={tag.status} type="tag" />
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {tag.reportedBy}
                          </td>
                          <td className="px-4 py-3">
                            {tag.status !== TagStatus.RESOLVED && tag.status !== TagStatus.CLOSED && (
                              <button
                                onClick={() => handleAbnormalResolve(tag.id)}
                                disabled={loading}
                                className="text-green-600 hover:text-green-800 text-sm font-medium"
                              >
                                标记解决
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 模态框 */}
      {showModal === 'inventory' && selectedShelf && (
        <InventoryModal
          shelf={selectedShelf}
          skus={skus}
          onClose={() => {
            setShowModal(null);
            setSelectedShelf(null);
          }}
          onSuccess={() => {
            setShowModal(null);
            setSelectedShelf(null);
            window.location.reload();
          }}
        />
      )}

      {showModal === 'abnormal' && selectedShelf && selectedShelf.inventory && (
        <AbnormalModal
          inventoryId={selectedShelf.inventory.id}
          shelfCode={selectedShelf.code}
          skuName={selectedShelf.inventory.sku?.name}
          onClose={() => {
            setShowModal(null);
            setSelectedShelf(null);
          }}
          onSuccess={() => {
            setShowModal(null);
            setSelectedShelf(null);
            window.location.reload();
          }}
        />
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  color,
  highlight = false,
}: {
  title: string;
  value: number;
  color: 'blue' | 'green' | 'purple' | 'orange' | 'red';
  highlight?: boolean;
}) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
    red: 'bg-red-50 text-red-600',
  };

  const ringClasses = highlight ? 'ring-2 ring-red-500' : '';

  return (
    <div className={`bg-white rounded-xl border border-gray-200 p-4 ${ringClasses}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl ${colorClasses[color]} flex items-center justify-center`}>
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm4.28 10.28a.75.75 0 000-1.06l-3-3a.75.75 0 10-1.06 1.06l1.72 1.72H8.25a.75.75 0 000 1.5h5.69l-1.72 1.72a.75.75 0 101.06 1.06l3-3z" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function InventoryModal({
  shelf,
  skus,
  onClose,
  onSuccess,
}: {
  shelf: ShelfWithInventory;
  skus: SKU[];
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [selectedSkuId, setSelectedSkuId] = useState<string | null>(shelf.inventory?.skuId || null);
  const [quantity, setQuantity] = useState(String(shelf.inventory?.quantity || 0));
  const [minThreshold, setMinThreshold] = useState(String(shelf.inventory?.minThreshold || 10));
  const [maxCapacity, setMaxCapacity] = useState(String(shelf.inventory?.maxCapacity || 100));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = {
        id: shelf.inventory?.id,
        shelfId: shelf.id,
        skuId: selectedSkuId || null,
        quantity: parseInt(quantity) || 0,
        minThreshold: parseInt(minThreshold) || 10,
        maxCapacity: parseInt(maxCapacity) || 100,
      };

      const url = shelf.inventory?.id ? '/api/inventories' : '/api/inventories';
      const method = shelf.inventory?.id ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        onSuccess();
      } else {
        const result = await response.json();
        setError(result.message || '操作失败');
      }
    } catch (err) {
      setError('操作失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-screen overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">编辑库存 - {shelf.code}</h3>
          <p className="text-sm text-gray-500 mt-1">{shelf.description}</p>
        </div>

        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">绑定 SKU</label>
            <select
              value={selectedSkuId || ''}
              onChange={(e) => setSelectedSkuId(e.target.value || null)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">-- 未绑定 SKU --</option>
              {skus.map((sku) => (
                <option key={sku.id} value={sku.id}>
                  {sku.skuCode} - {sku.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">当前库存</label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">最低阈值</label>
              <input
                type="number"
                value={minThreshold}
                onChange={(e) => setMinThreshold(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">最大容量</label>
              <input
                type="number"
                value={maxCapacity}
                onChange={(e) => setMaxCapacity(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                min="0"
              />
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
          >
            {loading ? '保存中...' : '保存'}
          </button>
        </div>
      </div>
    </div>
  );
}

function AbnormalModal({
  inventoryId,
  shelfCode,
  skuName,
  onClose,
  onSuccess,
}: {
  inventoryId: string;
  shelfCode: string;
  skuName?: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [abnormalType, setAbnormalType] = useState<string>(AbnormalType.SHORTAGE);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abnormalTypes = [
    { value: AbnormalType.SHORTAGE, label: '缺货' },
    { value: AbnormalType.MISPLACED, label: '错放' },
    { value: AbnormalType.DAMAGED, label: '损坏' },
    { value: AbnormalType.EXPIRED, label: '过期' },
    { value: AbnormalType.OTHER, label: '其他' },
  ];

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/abnormal-tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inventoryId,
          type: abnormalType,
          description,
          reportedBy: '管理员',
        }),
      });

      if (response.ok) {
        onSuccess();
      } else {
        const result = await response.json();
        setError(result.message || '操作失败');
      }
    } catch (err) {
      setError('操作失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">标记异常</h3>
          <p className="text-sm text-gray-500 mt-1">
            {shelfCode} {skuName ? `- ${skuName}` : ''}
          </p>
        </div>

        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">异常类型</label>
            <div className="flex flex-wrap gap-2">
              {abnormalTypes.map((type) => (
                <button
                  key={type.value}
                  onClick={() => setAbnormalType(type.value)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    abnormalType === type.value
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">描述（可选）</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="请输入异常描述..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
            />
          </div>
        </div>

        <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 transition-colors"
          >
            {loading ? '提交中...' : '确认标记'}
          </button>
        </div>
      </div>
    </div>
  );
}
