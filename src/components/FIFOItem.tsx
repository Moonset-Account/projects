import type { InventoryBatch } from '../types';
import { getDaysUntilExpiry, formatDate } from '../data/mockData';

interface FIFOItemProps {
  batch: InventoryBatch;
  order: number;
  onQuickWaste: (batch: InventoryBatch) => void;
}

export default function FIFOItem({ batch, order, onQuickWaste }: FIFOItemProps) {
  const daysUntilExpiry = getDaysUntilExpiry(batch.expiryDate);
  const isUrgent = daysUntilExpiry <= 2;
  const isWarning = daysUntilExpiry <= 7 && daysUntilExpiry > 2;

  const categoryLabel = batch.material.category === 'milk' ? '🥛 鲜奶' :
                        batch.material.category === 'coffee_bean' ? '☕ 咖啡豆' : '📦 其他';

  return (
    <div className={`fifo-item ${isUrgent ? 'urgent' : isWarning ? 'warning' : ''}`}>
      <div className="fifo-order">
        {order}
      </div>
      <div className="fifo-content">
        <div className="fifo-name">
          {batch.material.name}
          <span className="tag" style={{ marginLeft: '8px' }}>{categoryLabel}</span>
        </div>
        <div className="fifo-batch">
          批次: {batch.batchNumber} | 
          库存: {batch.remainingQuantity} {batch.material.unit} | 
          过期: {formatDate(batch.expiryDate)}
        </div>
      </div>
      <div className="fifo-expiry">
        <div className={`fifo-days ${isUrgent ? 'text-danger' : isWarning ? 'text-warning' : 'text-success'}`}>
          {daysUntilExpiry} 天
        </div>
        <div className="fifo-days-label">
          {isUrgent ? '⚠️ 请优先使用' : isWarning ? '建议尽快使用' : '库存充足'}
        </div>
        <button 
          className="btn btn-danger btn-sm"
          style={{ marginTop: '8px' }}
          onClick={() => onQuickWaste(batch)}
        >
          🗑️ 报损
        </button>
      </div>
    </div>
  );
}
