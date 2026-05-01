import { useState, useMemo } from 'react';
import type { InventoryBatch, ViewMode, SortBy } from '../types';
import { mockInventoryBatches, getDaysUntilExpiry, formatCurrency } from '../data/mockData';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import BatchCard from '../components/BatchCard';
import FIFOItem from '../components/FIFOItem';
import Modal from '../components/Modal';
import StockInForm from '../components/StockInForm';
import QuickWasteForm from '../components/QuickWasteForm';

export default function ExpiryAlertPage() {
  const [loading, setLoading] = useState(true);
  const [batches, setBatches] = useState<InventoryBatch[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [sortBy, setSortBy] = useState<SortBy>('expiry');
  const [showStockInModal, setShowStockInModal] = useState(false);
  const [showWasteModal, setShowWasteModal] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<InventoryBatch | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useMemo(() => {
    setTimeout(() => {
      setBatches(mockInventoryBatches);
      setLoading(false);
    }, 800);
  }, []);

  const sortedBatches = useMemo(() => {
    let filtered = [...batches];
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(b => b.status === filterStatus);
    }
    
    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'expiry':
          return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
        case 'batch':
          return a.batchNumber.localeCompare(b.batchNumber);
        case 'quantity':
          return b.remainingQuantity - a.remainingQuantity;
        default:
          return 0;
      }
    });
  }, [batches, sortBy, filterStatus]);

  const fifoBatches = useMemo(() => {
    return sortedBatches
      .filter(b => b.status !== 'expired' && b.remainingQuantity > 0)
      .sort((a, b) => {
        const daysA = getDaysUntilExpiry(a.expiryDate);
        const daysB = getDaysUntilExpiry(b.expiryDate);
        return daysA - daysB;
      });
  }, [sortedBatches]);

  const stats = useMemo(() => {
    const critical = batches.filter(b => b.status === 'critical').length;
    const warning = batches.filter(b => b.status === 'warning').length;
    const expired = batches.filter(b => b.status === 'expired').length;
    const totalValue = batches.reduce((sum, b) => sum + (b.remainingQuantity * b.unitPrice), 0);
    return { critical, warning, expired, totalValue };
  }, [batches]);

  const handleQuickWaste = (batch: InventoryBatch) => {
    setSelectedBatch(batch);
    setShowWasteModal(true);
  };

  const handleWasteSubmit = (batchId: string, quantity: number, _reason: string, _description?: string) => {
    setBatches(prev => prev.map(b => {
      if (b.id === batchId) {
        return {
          ...b,
          remainingQuantity: b.remainingQuantity - quantity
        };
      }
      return b;
    }));
    setShowWasteModal(false);
    setSelectedBatch(null);
  };

  const handleStockInSubmit = (data: {
    materialId: string;
    batchNumber: string;
    quantity: number;
    unitPrice: number;
    purchaseDate: string;
    expiryDate: string;
  }) => {
    const material = mockInventoryBatches.find(b => b.materialId === data.materialId)?.material;
    if (!material) return;

    const newBatch: InventoryBatch = {
      id: `batch_${Date.now()}`,
      materialId: data.materialId,
      material,
      batchNumber: data.batchNumber,
      quantity: data.quantity,
      remainingQuantity: data.quantity,
      purchaseDate: new Date(data.purchaseDate),
      expiryDate: new Date(data.expiryDate),
      unitPrice: data.unitPrice,
      status: 'fresh',
      createdAt: new Date()
    };

    setBatches(prev => [...prev, newBatch]);
    setShowStockInModal(false);
  };

  if (loading) {
    return <LoadingState text="加载库存数据中..." />;
  }

  return (
    <div>
      <div className="grid grid-cols-4 gap-4 mb-4">
        <div className="stat-card">
          <div className="stat-value text-danger">{stats.critical}</div>
          <div className="stat-label">🔴 紧急临期</div>
        </div>
        <div className="stat-card">
          <div className="stat-value text-warning">{stats.warning}</div>
          <div className="stat-label">🟡 即将过期</div>
        </div>
        <div className="stat-card">
          <div className="stat-value text-danger">{stats.expired}</div>
          <div className="stat-label">⚫ 已过期</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{formatCurrency(stats.totalValue)}</div>
          <div className="stat-label">💰 库存总值</div>
        </div>
      </div>

      <div className="card">
        <div className="view-toggle-container">
          <div className="flex items-center gap-4">
            <div className="toggle-view">
              <button 
                className={viewMode === 'list' ? 'active' : ''}
                onClick={() => setViewMode('list')}
              >
                📋 列表视图
              </button>
              <button 
                className={viewMode === 'fifo' ? 'active' : ''}
                onClick={() => setViewMode('fifo')}
              >
                🔄 FIFO 视图
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="select-wrapper">
              <select 
                className="form-select" 
                style={{ width: 'auto', minWidth: '120px' }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortBy)}
              >
                <option value="expiry">按临期排序</option>
                <option value="batch">按批次排序</option>
                <option value="quantity">按数量排序</option>
              </select>
            </div>
            <div className="select-wrapper">
              <select 
                className="form-select" 
                style={{ width: 'auto', minWidth: '120px' }}
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">全部状态</option>
                <option value="critical">紧急临期</option>
                <option value="warning">即将过期</option>
                <option value="fresh">新鲜库存</option>
                <option value="expired">已过期</option>
              </select>
            </div>
            <button 
              className="btn btn-primary"
              onClick={() => setShowStockInModal(true)}
            >
              ➕ 录入库存
            </button>
          </div>
        </div>

        {sortedBatches.length === 0 ? (
          <EmptyState 
            title="暂无库存数据"
            description="点击上方按钮录入第一批库存"
            icon="📦"
            action={
              <button 
                className="btn btn-primary"
                onClick={() => setShowStockInModal(true)}
              >
                录入库存
              </button>
            }
          />
        ) : viewMode === 'list' ? (
          <div>
            {sortedBatches.map(batch => (
              <BatchCard 
                key={batch.id}
                batch={batch}
                onQuickWaste={handleQuickWaste}
              />
            ))}
          </div>
        ) : (
          <div>
            <div style={{ marginBottom: '16px', padding: '12px', background: '#dbeafe', borderRadius: '8px' }}>
              <strong>📋 FIFO 使用顺序提示：</strong>
              请按照以下顺序优先使用原材料，以减少过期损耗。
            </div>
            {fifoBatches.length === 0 ? (
              <EmptyState 
                title="暂无可用库存"
                description="所有库存已过期或已用完"
                icon="⚠️"
              />
            ) : (
              <div>
                {fifoBatches.map((batch, index) => (
                  <FIFOItem 
                    key={batch.id}
                    batch={batch}
                    order={index + 1}
                    onQuickWaste={handleQuickWaste}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {showStockInModal && (
        <Modal 
          title="📦 录入新库存"
          onClose={() => setShowStockInModal(false)}
        >
          <StockInForm 
            onSubmit={handleStockInSubmit}
            onCancel={() => setShowStockInModal(false)}
          />
        </Modal>
      )}

      {showWasteModal && selectedBatch && (
        <Modal 
          title="🗑️ 快速报损"
          onClose={() => {
            setShowWasteModal(false);
            setSelectedBatch(null);
          }}
        >
          <QuickWasteForm 
            batch={selectedBatch}
            onSubmit={handleWasteSubmit}
            onCancel={() => {
              setShowWasteModal(false);
              setSelectedBatch(null);
            }}
          />
        </Modal>
      )}
    </div>
  );
}
