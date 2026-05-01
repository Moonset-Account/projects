import type { InventoryBatch } from '../types';
import { getDaysUntilExpiry, formatCurrency, formatDate } from '../data/mockData';

interface BatchCardProps {
  batch: InventoryBatch;
  onQuickWaste: (batch: InventoryBatch) => void;
}

export default function BatchCard({ batch, onQuickWaste }: BatchCardProps) {
  const daysUntilExpiry = getDaysUntilExpiry(batch.expiryDate);
  const statusClass = batch.status === 'critical' ? 'critical' : 
                      batch.status === 'warning' ? 'warning' : 
                      batch.status === 'expired' ? 'critical' : 'fresh';
  
  const categoryLabel = batch.material.category === 'milk' ? '🥛 鲜奶' :
                        batch.material.category === 'coffee_bean' ? '☕ 咖啡豆' : '📦 其他';

  const getDaysColor = () => {
    if (daysUntilExpiry <= 0) return 'text-danger';
    if (daysUntilExpiry <= 2) return 'text-danger';
    if (daysUntilExpiry <= 7) return 'text-warning';
    return 'text-success';
  };

  return (
    <div className={`batch-card ${statusClass}`}>
      <div className="flex justify-between items-start">
        <div style={{ flex: 1 }}>
          <div className="flex items-center gap-2 mb-2">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, margin: 0 }}>
              {batch.material.name}
            </h3>
            <span className="tag">{categoryLabel}</span>
            {batch.status === 'expired' && (
              <span className="badge badge-danger">已过期</span>
            )}
            {batch.status === 'critical' && (
              <span className="badge badge-danger">紧急临期</span>
            )}
            {batch.status === 'warning' && (
              <span className="badge badge-warning">即将过期</span>
            )}
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <div>
              <span className="text-muted" style={{ fontSize: '12px' }}>批次号：</span>
              <span style={{ fontWeight: 500, fontFamily: 'monospace' }}>{batch.batchNumber}</span>
            </div>
            <div>
              <span className="text-muted" style={{ fontSize: '12px' }}>剩余库存：</span>
              <span style={{ fontWeight: 600 }}>
                {batch.remainingQuantity} {batch.material.unit}
              </span>
              <span className="text-muted" style={{ fontSize: '12px' }}>
                {' '}/ {batch.quantity} {batch.material.unit}
              </span>
            </div>
            <div>
              <span className="text-muted" style={{ fontSize: '12px' }}>单价：</span>
              <span style={{ fontWeight: 500 }}>{formatCurrency(batch.unitPrice)}/{batch.material.unit}</span>
            </div>
          </div>
          <div className="flex items-center gap-4 flex-wrap mt-2">
            <div>
              <span className="text-muted" style={{ fontSize: '12px' }}>入库日期：</span>
              <span>{formatDate(batch.purchaseDate)}</span>
            </div>
            <div>
              <span className="text-muted" style={{ fontSize: '12px' }}>过期日期：</span>
              <span style={{ fontWeight: 500 }}>{formatDate(batch.expiryDate)}</span>
            </div>
          </div>
        </div>
        <div style={{ textAlign: 'right', marginLeft: '20px' }}>
          <div className={`batch-expiry-days ${getDaysColor()}`}>
            {daysUntilExpiry <= 0 ? '过期' : daysUntilExpiry}
          </div>
          <div className="batch-expiry-label">
            {daysUntilExpiry <= 0 ? '天' : '天后过期'}
          </div>
          <div className="mt-2">
            <button 
              className="btn btn-danger btn-sm"
              onClick={() => onQuickWaste(batch)}
            >
              🗑️ 快速报损
            </button>
          </div>
        </div>
      </div>
      <div className="mt-2">
        <div className="progress-bar">
          <div 
            className="progress-bar-fill"
            style={{ 
              width: `${(batch.remainingQuantity / batch.quantity) * 100}%`,
              backgroundColor: daysUntilExpiry <= 0 ? '#ef4444' : 
                             daysUntilExpiry <= 2 ? '#ef4444' :
                             daysUntilExpiry <= 7 ? '#f59e0b' : '#10b981'
            }}
          />
        </div>
        <div className="flex justify-between mt-1" style={{ fontSize: '12px', color: '#6b7280' }}>
          <span>库存使用率</span>
          <span>{Math.round((1 - batch.remainingQuantity / batch.quantity) * 100)}%</span>
        </div>
      </div>
    </div>
  );
}
